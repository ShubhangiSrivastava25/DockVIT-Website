import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { authService, mapSupabaseSession } from '@/services/auth.service';
import { portalService } from '@/services/portal.service';
import { VIT_EMAIL_ERROR } from '@/utils/validation';
import type {
  AuthSession,
  EmployeeProfile,
  NewRequestDraft,
  ProvisionedContainer,
  ResourceRequest,
} from '@/types';

const DEFAULT_SESSION: AuthSession = {
  isAuthenticated: false,
  userId: null,
  userEmail: null,
  provider: null,
  signedInAt: null,
};

const EMPTY_EMPLOYEE: EmployeeProfile = {
  id: '',
  fullName: '',
  employeeId: '',
  email: '',
  mobileNumber: '',
  department: '',
  onboardingCompleted: false,
  createdAt: '',
  updatedAt: '',
};

interface PortalContextValue {
  session: AuthSession;
  employee: EmployeeProfile;
  requests: ResourceRequest[];
  containers: ProvisionedContainer[];
  container: ProvisionedContainer | null;
  isAuthLoading: boolean;
  isDataLoading: boolean;
  allowStudentEmail: boolean;
  dataError: string | null;
  signInWithGoogle: () => Promise<{ needsOnboarding: boolean }>;
  signOut: () => Promise<void>;
  completeOnboarding: (
    data: Pick<
      EmployeeProfile,
      'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'
    >,
  ) => Promise<void>;
  updateProfile: (
    data: Pick<
      EmployeeProfile,
      'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'
    > & {
      designation?: string;
    },
  ) => Promise<void>;
  submitRequest: (draft: NewRequestDraft) => Promise<ResourceRequest>;
  getRequestById: (id: string) => ResourceRequest | undefined;
  refreshData: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession>(DEFAULT_SESSION);
  const [employee, setEmployee] = useState<EmployeeProfile>(EMPTY_EMPLOYEE);
  const [requests, setRequests] = useState<ResourceRequest[]>([]);
  const [containers, setContainers] = useState<ProvisionedContainer[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [allowStudentEmail, setAllowStudentEmail] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadedUserIdRef = useRef<string | null>(null);

  const loadForSession = useCallback(async (supaSession: Session | null) => {
    const mapped = mapSupabaseSession(supaSession);
    setSession(mapped);

    if (!mapped.isAuthenticated || !mapped.userId) {
      loadedUserIdRef.current = null;
      setEmployee(EMPTY_EMPLOYEE);
      setRequests([]);
      setContainers([]);
      setDataError(null);
      setIsDataLoading(false);
      return null;
    }

    setIsDataLoading(true);
    setDataError(null);
    try {
      const allowStudent = await authService.fetchAllowStudentEmail();
      setAllowStudentEmail(allowStudent);

      const fallbackName =
        typeof supaSession?.user?.user_metadata?.full_name === 'string'
          ? supaSession.user.user_metadata.full_name
          : '';
      const profile = await portalService.fetchProfile(
        mapped.userId,
        mapped.userEmail ?? '',
        fallbackName,
        allowStudent,
      );
      setEmployee(profile);

      const { requests: fetchedRequests, containers: fetchedContainers } =
        await portalService.fetchWorkspaceData(mapped.userId, profile.department);

      setRequests(fetchedRequests);
      setContainers(fetchedContainers);
      loadedUserIdRef.current = mapped.userId;
      return profile;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load workspace data from Supabase.';
      setDataError(message);
      return null;
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void authService.fetchAllowStudentEmail().then((allowed) => {
      if (active) setAllowStudentEmail(allowed);
    });

    authService
      .getSession()
      .then(async (initialSession) => {
        if (!active) return;
        await loadForSession(initialSession);
      })
      .catch((err) => {
        if (!active) return;
        setDataError(err instanceof Error ? err.message : 'Unable to restore session.');
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });

    const unsubscribe = authService.onAuthStateChange((nextSession) => {
      if (!active) return;
      const nextUserId = nextSession?.user?.id ?? null;
      if (nextUserId && nextUserId === loadedUserIdRef.current) {
        setSession(mapSupabaseSession(nextSession));
        return;
      }
      void loadForSession(nextSession);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadForSession]);

  const signInWithGoogle = useCallback(async () => {
    const supaSession = await authService.signInWithGoogle();
    const profile = await loadForSession(supaSession);
    return { needsOnboarding: !profile?.onboardingCompleted };
  }, [loadForSession]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    loadedUserIdRef.current = null;
    setSession(DEFAULT_SESSION);
    setEmployee(EMPTY_EMPLOYEE);
    setRequests([]);
    setContainers([]);
    setDataError(null);
  }, []);

  const completeOnboarding = useCallback(
    async (
      data: Pick<
        EmployeeProfile,
        'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'
      >,
    ) => {
      if (!session.userId) {
        throw new Error('You must be signed in to complete onboarding.');
      }
      const allowed = await authService.isAllowedEmail(data.email);
      if (!allowed) {
        throw new Error(VIT_EMAIL_ERROR);
      }
      const allowStudent = await authService.fetchAllowStudentEmail();
      setAllowStudentEmail(allowStudent);

      const saved = await portalService.saveEmployeeProfile(
        session.userId,
        data,
        allowStudent,
      );
      setEmployee(saved);

      const workspace = await portalService.fetchWorkspaceData(session.userId, saved.department);
      setRequests(workspace.requests);
      setContainers(workspace.containers);
    },
    [session.userId],
  );

  const updateProfile = useCallback(
    async (
      data: Pick<
        EmployeeProfile,
        'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'
      > & {
        designation?: string;
      },
    ) => {
      if (!session.userId) {
        throw new Error('You must be signed in to update your profile.');
      }
      const allowed = await authService.isAllowedEmail(data.email);
      if (!allowed) {
        throw new Error(VIT_EMAIL_ERROR);
      }
      const allowStudent = await authService.fetchAllowStudentEmail();
      setAllowStudentEmail(allowStudent);

      const saved = await portalService.saveEmployeeProfile(
        session.userId,
        data,
        allowStudent,
      );
      setEmployee({ ...saved, designation: data.designation?.trim() || employee.designation });
      setRequests((prev) =>
        prev.map((req) => ({
          ...req,
          employeeSnapshot: {
            ...req.employeeSnapshot,
            department: saved.department,
          },
        })),
      );
    },
    [employee.designation, session.userId],
  );

  const submitRequest = useCallback(
    async (draft: NewRequestDraft): Promise<ResourceRequest> => {
      if (!session.userId || !employee.onboardingCompleted) {
        throw new Error('Complete your employee profile before submitting a request.');
      }
      const created = await portalService.createResourceRequest(employee, draft);
      setRequests((prev) => [created, ...prev]);
      return created;
    },
    [employee, session.userId],
  );

  const getRequestById = useCallback(
    (id: string) => requests.find((req) => req.id === id),
    [requests],
  );

  const refreshData = useCallback(async () => {
    if (!session.userId) return;
    setIsDataLoading(true);
    setDataError(null);
    try {
      const allowStudent = await authService.fetchAllowStudentEmail();
      setAllowStudentEmail(allowStudent);
      const profile = await portalService.fetchProfile(
        session.userId,
        session.userEmail ?? '',
        '',
        allowStudent,
      );
      setEmployee(profile);
      const workspace = await portalService.fetchWorkspaceData(
        session.userId,
        profile.department,
      );
      setRequests(workspace.requests);
      setContainers(workspace.containers);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to refresh data.');
    } finally {
      setIsDataLoading(false);
    }
  }, [session.userEmail, session.userId]);

  const container = containers[0] ?? null;

  const value = useMemo<PortalContextValue>(
    () => ({
      session,
      employee,
      requests,
      containers,
      container,
      isAuthLoading,
      isDataLoading,
      allowStudentEmail,
      dataError,
      signInWithGoogle,
      signOut,
      completeOnboarding,
      updateProfile,
      submitRequest,
      getRequestById,
      refreshData,
    }),
    [
      session,
      employee,
      requests,
      containers,
      container,
      isAuthLoading,
      isDataLoading,
      allowStudentEmail,
      dataError,
      signInWithGoogle,
      signOut,
      completeOnboarding,
      updateProfile,
      submitRequest,
      getRequestById,
      refreshData,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
