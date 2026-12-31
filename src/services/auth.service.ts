import {
  deleteUser,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import type { EmailOtpType, Session, User } from '@supabase/supabase-js';
import { authContent, resourcesContent } from '@/config/content';
import { firebaseAuth, isFirebaseConfigured } from '@/config/firebase';
import { supabase } from '@/config/supabase';
import { isValidEmailSyntax, VIT_EMAIL_ERROR } from '@/utils/validation';
import type { AuthSession } from '@/types';

const fbErrors = authContent.login.firebaseErrors;
let cachedAllowStudentEmail: boolean | null = null;

function mapProvider(user: User): 'google' | 'email' {
  if (
    user.app_metadata?.auth_source === 'firebase_google' ||
    user.app_metadata?.provider === 'google'
  ) {
    return 'google';
  }
  return 'email';
}

export function mapSupabaseSession(session: Session | null): AuthSession {
  if (!session?.user) {
    return {
      isAuthenticated: false,
      userId: null,
      userEmail: null,
      provider: null,
      signedInAt: null,
    };
  }

  return {
    isAuthenticated: true,
    userId: session.user.id,
    userEmail: session.user.email ?? null,
    provider: mapProvider(session.user),
    signedInAt: session.user.last_sign_in_at ?? new Date().toISOString(),
  };
}

function mapFirebaseError(err: unknown): Error {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return new Error(fbErrors.popupClosed);
  }
  if (code === 'auth/popup-blocked') {
    return new Error(fbErrors.popupBlocked);
  }
  if (code === 'auth/unauthorized-domain') {
    return new Error(fbErrors.unauthorizedDomain);
  }
  if (code === 'auth/operation-not-allowed') {
    return new Error(fbErrors.operationNotAllowed);
  }

  if (err instanceof Error && err.message) {
    return err;
  }
  return new Error(fbErrors.defaultGoogleError);
}

async function extractFunctionErrorMessage(error: unknown): Promise<string> {
  if (typeof error === 'object' && error !== null && 'context' in error) {
    const ctx = (error as { context?: unknown }).context;
    if (ctx instanceof Response) {
      try {
        const body = (await ctx.clone().json()) as { error?: string };
        if (body?.error) return body.error;
      } catch {
        // Ignore JSON parse errors and fall through to default message
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fbErrors.exchangeFailed;
}

interface ExchangeResponse {
  tokenHash: string;
  verificationType: EmailOtpType;
  email: string;
  fullName?: string;
}

export const authService = {
  async getSession(): Promise<Session | null> {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      throw new Error(error.message);
    }
    return data.session;
  },

  onAuthStateChange(callback: (session: Session | null) => void): () => void {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    return () => subscription.unsubscribe();
  },

  async fetchAllowStudentEmail(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('allow_student_email')
        .eq('id', true)
        .maybeSingle();

      if (error) {
        cachedAllowStudentEmail = false;
        return false;
      }

      const allowed = data?.allow_student_email === true;
      cachedAllowStudentEmail = allowed;
      return allowed;
    } catch {
      cachedAllowStudentEmail = false;
      return false;
    }
  },

  async isAllowedEmail(email: string): Promise<boolean> {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !isValidEmailSyntax(normalized)) {
      return false;
    }

    const { data, error } = await supabase.rpc('is_allowed_email', {
      p_email: normalized,
    });

    if (error) {
      throw new Error('Unable to verify institutional email policy. Please try again.');
    }

    return data === true;
  },

  async signInWithGoogle(): Promise<Session> {
    if (!isFirebaseConfigured || !firebaseAuth) {
      throw new Error(fbErrors.notConfigured);
    }

    const provider = new GoogleAuthProvider();
    const customParameters: Record<string, string> = {
      prompt: 'select_account',
    };
    if (cachedAllowStudentEmail === false) {
      customParameters.hd = resourcesContent.validation.emailDomain;
    }
    provider.setCustomParameters(customParameters);

    let firebaseUser;
    try {
      const result = await signInWithPopup(firebaseAuth, provider);
      firebaseUser = result.user;
    } catch (err) {
      throw mapFirebaseError(err);
    }

    const email = (firebaseUser.email ?? '').trim().toLowerCase();
    let allowed = false;
    try {
      allowed = Boolean(email) && (await authService.isAllowedEmail(email));
    } catch (policyErr) {
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
      throw policyErr instanceof Error ? policyErr : new Error(fbErrors.exchangeFailed);
    }

    if (!allowed) {
      try {
        await deleteUser(firebaseUser);
      } catch {
        // If deletion fails (e.g. requires recent login or existing user), sign out cleanly below
      }
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
      throw new Error(VIT_EMAIL_ERROR);
    }

    let idToken = '';
    try {
      idToken = await firebaseUser.getIdToken(true);
    } catch {
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
      throw new Error(fbErrors.exchangeFailed);
    }

    const { data: exchangeData, error: exchangeError } =
      await supabase.functions.invoke<ExchangeResponse>('firebase-auth-exchange', {
        body: { idToken },
      });

    if (exchangeError || !exchangeData?.tokenHash) {
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
      const message = exchangeError
        ? await extractFunctionErrorMessage(exchangeError)
        : fbErrors.exchangeFailed;
      throw new Error(message);
    }

    const { data: otpData, error: otpError } = await supabase.auth.verifyOtp({
      token_hash: exchangeData.tokenHash,
      type: exchangeData.verificationType || 'magiclink',
    });

    if (otpError || !otpData.session) {
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
      throw new Error(otpError?.message || fbErrors.exchangeFailed);
    }

    return otpData.session;
  },

  async signOut(): Promise<void> {
    if (firebaseAuth) {
      await firebaseSignOut(firebaseAuth).catch(() => undefined);
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  },
};
