import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';

const FIREBASE_PROJECT_ID = Deno.env.get('FIREBASE_PROJECT_ID') ?? 'dockvit';
const ALLOWED_DOMAIN = 'vit.ac.in';
const VIT_EMAIL_ERROR =
  'Please enter a valid VIT institutional email address ending with @vit.ac.in.';

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

const EMAIL_SYNTAX_REGEX = /^([a-z0-9._%+-]+)@([a-z0-9.-]+\.[a-z]{2,})$/i;

function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || /\s/.test(trimmed)) return false;

  const match = EMAIL_SYNTAX_REGEX.exec(trimmed);
  if (!match) return false;

  const localPart = match[1];
  if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return false;
  }
  return true;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  let idToken = '';
  try {
    const body = (await req.json()) as { idToken?: unknown };
    if (typeof body?.idToken !== 'string' || !body.idToken.trim()) {
      return jsonResponse({ error: 'Missing Firebase ID token.' }, 400);
    }
    idToken = body.idToken.trim();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  let firebaseUid = '';
  let email = '';
  let fullName = '';

  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
      algorithms: ['RS256'],
    });

    firebaseUid = typeof payload.sub === 'string' ? payload.sub.trim() : '';
    email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const emailVerified = payload.email_verified === true;
    fullName = typeof payload.name === 'string' ? payload.name.trim() : '';

    if (!firebaseUid) {
      return jsonResponse({ error: 'Invalid Firebase user identifier.' }, 401);
    }

    if (!emailVerified) {
      return jsonResponse(
        { error: 'Your Google account email must be verified before signing in.' },
        403,
      );
    }

    if (!isValidEmailFormat(email)) {
      return jsonResponse(
        { error: VIT_EMAIL_ERROR, allowedDomain: ALLOWED_DOMAIN },
        403,
      );
    }
  } catch {
    return jsonResponse({ error: 'Invalid or expired Firebase authentication token.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Supabase server credentials are not configured.' }, 500);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: emailAllowed, error: emailPolicyError } = await admin.rpc(
    'is_allowed_email',
    { p_email: email },
  );

  if (emailPolicyError) {
    return jsonResponse(
      { error: 'Unable to verify institutional email policy. Please try again.' },
      500,
    );
  }

  if (emailAllowed !== true) {
    return jsonResponse(
      { error: VIT_EMAIL_ERROR, allowedDomain: ALLOWED_DOMAIN },
      403,
    );
  }

  // Ensure an email-confirmed auth.users account exists for this VIT institutional address
  const createRes = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: {
      firebase_uid: firebaseUid,
      auth_source: 'firebase_google',
    },
    user_metadata: fullName ? { full_name: fullName } : {},
  });

  if (createRes.error) {
    const errMsg = createRes.error.message.toLowerCase();
    const errCode = (createRes.error as { code?: string }).code ?? '';
    const alreadyExists =
      errCode === 'email_exists' ||
      errMsg.includes('already been registered') ||
      errMsg.includes('already exists');

    if (!alreadyExists) {
      return jsonResponse(
        { error: `Unable to initialize institutional account: ${createRes.error.message}` },
        500,
      );
    }
  }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });

  if (linkError || !linkData?.properties?.hashed_token || !linkData.user) {
    return jsonResponse(
      { error: linkError?.message || 'Unable to generate Supabase session token.' },
      500,
    );
  }

  // Keep app_metadata synced without overwriting existing keys
  await admin.auth.admin.updateUserById(linkData.user.id, {
    app_metadata: {
      ...(linkData.user.app_metadata ?? {}),
      firebase_uid: firebaseUid,
      auth_source: 'firebase_google',
    },
    ...(fullName && !linkData.user.user_metadata?.full_name
      ? { user_metadata: { ...(linkData.user.user_metadata ?? {}), full_name: fullName } }
      : {}),
  });

  return jsonResponse({
    tokenHash: linkData.properties.hashed_token,
    verificationType: linkData.properties.verification_type,
    email,
    fullName,
  });
});
