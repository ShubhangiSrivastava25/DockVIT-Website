import { containerContent, resourcesContent } from '@/config/content';
import { supabase } from '@/config/supabase';
import { formatRequestDisplayId, formatTemplate, parseSizeToGb } from '@/utils/formatters';
import { isValidDepartment, isValidEmployeeId, isValidVitEmail } from '@/utils/validation';
import type {
  ApprovedAllocation,
  ContainerRuntimeStatus,
  EmployeeProfile,
  GpuPerformanceLevel,
  NewRequestDraft,
  ProvisionedContainer,
  RequestStatus,
  ResourceRequest,
} from '@/types';

interface DbProfileRow {
  id: string;
  employee_id: string | null;
  full_name: string;
  institutional_email: string;
  mobile_number: string | null;
  department: string | null;
  created_at: string;
  updated_at: string;
}

interface DbContainerRequestRow {
  id: string;
  requester_user_id: string;
  employee_id: string;
  full_name: string;
  mobile_number: string;
  institutional_email: string;
  purpose_of_usage: string;
  expected_outcome: string;
  storage_required: string;
  ram_required: string;
  gpu_performance_required: string;
  python_packages: string;
  start_date: string;
  end_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface DbAllocationRow {
  id: string;
  request_id: string;
  employee_id: string;
  cpu_cores: number;
  ram_limit: string;
  shm_size: string;
  gpu_id: string;
  allocated_by: string | null;
  allocated_by_label: string;
  allocated_at: string;
  updated_at: string;
}

interface DbContainerRow {
  id: string;
  docker_id: string | null;
  container_name: string;
  request_id: string | null;
  allocation_id: string | null;
  owner_user_id: string | null;
  employee_id: string;
  image: string;
  status: string;
  cpu_cores: number | null;
  ram_limit: string | null;
  shm_size: string | null;
  gpu_id: string | null;
  ssh_port: number;
  volume_mount: string;
  end_date: string | null;
  docker_created_at: string | null;
  last_synced_at: string;
  created_at: string;
  updated_at: string;
}

function isProfileOnboardingComplete(
  profile: DbProfileRow,
  allowStudentEmail = false,
): boolean {
  return Boolean(
    profile.employee_id &&
      isValidEmployeeId(profile.employee_id) &&
      profile.full_name.trim().length >= resourcesContent.validation.minFullNameLength &&
      isValidVitEmail(profile.institutional_email, allowStudentEmail) &&
      profile.mobile_number &&
      profile.mobile_number.trim().length > 0 &&
      profile.department &&
      isValidDepartment(profile.department),
  );
}

function mapProfileRow(row: DbProfileRow, allowStudentEmail = false): EmployeeProfile {
  return {
    id: row.id,
    employeeId: row.employee_id ?? '',
    fullName: row.full_name ?? '',
    email: row.institutional_email ?? '',
    mobileNumber: row.mobile_number ?? '',
    department: row.department ?? '',
    onboardingCompleted: isProfileOnboardingComplete(row, allowStudentEmail),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeGpuTier(value: string): GpuPerformanceLevel {
  const validTier = resourcesContent.gpuTiers.find((tier) => tier.level === value);
  return validTier ? validTier.level : resourcesContent.validation.defaultGpuTier;
}

function mapContainerStatus(status: string): ContainerRuntimeStatus {
  const normalized = status.toLowerCase();
  if (normalized === 'running') return 'Running';
  if (normalized === 'created' || normalized === 'provisioning' || normalized === 'initializing') {
    return 'Initializing';
  }
  if (normalized === 'exited' || normalized === 'stopped' || normalized === 'paused') {
    return 'Stopped';
  }
  return 'Unavailable';
}

function mapRequestStatus(
  row: DbContainerRequestRow,
  hasContainer: boolean,
  hasAllocation: boolean,
): RequestStatus {
  if (row.status === 'pending') return 'Pending Review';
  if (row.status === 'rejected') return 'Rejected';
  if (row.status === 'cancelled') return 'Cancelled';
  if (hasContainer) return 'Provisioned';
  if (hasAllocation) return 'Approved';
  return 'Approved';
}

function formatGpuLabel(gpuId: string | null): string {
  if (gpuId !== null && gpuId !== '') {
    return formatTemplate(containerContent.metadata.gpuAssignedTemplate, { gpuId });
  }
  return containerContent.metadata.gpuAssignedFallback;
}

function mapAllocationRow(
  row: DbAllocationRow,
  requestRow: DbContainerRequestRow,
): ApprovedAllocation {
  return {
    id: row.id,
    cpuCores: row.cpu_cores,
    ramGb: parseSizeToGb(row.ram_limit),
    sharedMemoryGb: parseSizeToGb(row.shm_size),
    storageGb: null,
    gpuLabel: formatGpuLabel(row.gpu_id),
    reviewNotes: requestRow.admin_notes?.trim() || undefined,
    reviewedBy: row.allocated_by_label || containerContent.metadata.gpuAssignedFallback,
    reviewedAt: requestRow.reviewed_at ?? row.allocated_at,
  };
}

function mapContainerRow(row: DbContainerRow): ProvisionedContainer {
  const configuredHost = import.meta.env.VITE_SSH_HOST?.trim();
  const hostPlaceholder = configuredHost || containerContent.ssh.defaultHostPlaceholder;
  const portPlaceholder =
    row.ssh_port > 0 ? String(row.ssh_port) : containerContent.ssh.defaultPortPlaceholder;
  const usernamePlaceholder = containerContent.ssh.defaultUsernamePlaceholder;

  return {
    id: row.id,
    requestId: row.request_id ?? '',
    employeeRecordId: row.owner_user_id ?? '',
    name: row.container_name,
    status: mapContainerStatus(row.status),
    baseImage: row.image || containerContent.metadata.defaultBaseImage,
    volumeMount: row.volume_mount?.trim() || undefined,
    allocatedCpuCores: row.cpu_cores ?? 0,
    allocatedRamGb: parseSizeToGb(row.ram_limit),
    allocatedSharedMemoryGb: parseSizeToGb(row.shm_size),
    allocatedStorageGb: null,
    assignedGpu: formatGpuLabel(row.gpu_id),
    provisionedAt: row.docker_created_at ?? row.created_at,
    expiresAt: row.end_date ?? '',
    ssh: {
      usernamePlaceholder,
      hostPlaceholder,
      portPlaceholder,
      commandPlaceholder: `ssh -p ${portPlaceholder} ${usernamePlaceholder}@${hostPlaceholder}`,
      note: configuredHost
        ? containerContent.ssh.noteConfigured
        : containerContent.ssh.notePlaceholder,
    },
  };
}

function mapFriendlyDbError(error: { code?: string; message: string }, context: string): Error {
  if (error.code === '23505') {
    if (error.message.includes('employee_id')) {
      return new Error(
        `This ${resourcesContent.validation.employeeIdDigits}-digit Employee ID is already registered to another account.`,
      );
    }
    if (error.message.includes('institutional_email')) {
      return new Error('This institutional email is already registered to another account.');
    }
    return new Error(`A duplicate record already exists while ${context}.`);
  }
  if (error.code === '42501') {
    return new Error(
      `Permission denied while ${context}. Ensure you are signed in with an authorized account.`,
    );
  }
  return new Error(error.message || `Unexpected database error while ${context}.`);
}

export const portalService = {
  async fetchProfile(
    userId: string,
    fallbackEmail: string,
    fallbackName = '',
    allowStudentEmail = false,
  ): Promise<EmployeeProfile> {
    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, employee_id, full_name, institutional_email, mobile_number, department, created_at, updated_at',
      )
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw mapFriendlyDbError(error, 'loading your employee profile');
    }

    if (!data) {
      const now = new Date().toISOString();
      return {
        id: userId,
        employeeId: '',
        fullName: fallbackName,
        email: fallbackEmail,
        mobileNumber: '',
        department: '',
        onboardingCompleted: false,
        createdAt: now,
        updatedAt: now,
      };
    }

    return mapProfileRow(data as DbProfileRow, allowStudentEmail);
  },

  async saveEmployeeProfile(
    userId: string,
    updates: Pick<
      EmployeeProfile,
      'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'
    >,
    allowStudentEmail = false,
  ): Promise<EmployeeProfile> {
    const payload = {
      id: userId,
      employee_id: updates.employeeId.trim(),
      full_name: updates.fullName.trim(),
      institutional_email: updates.email.trim().toLowerCase(),
      mobile_number: updates.mobileNumber.trim(),
      department: updates.department.trim(),
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select(
        'id, employee_id, full_name, institutional_email, mobile_number, department, created_at, updated_at',
      )
      .single();

    if (error) {
      throw mapFriendlyDbError(error, 'saving your employee profile');
    }

    return mapProfileRow(data as DbProfileRow, allowStudentEmail);
  },

  async fetchWorkspaceData(
    userId: string,
    employeeDepartment: string,
  ): Promise<{
    requests: ResourceRequest[];
    containers: ProvisionedContainer[];
  }> {
    const [requestsRes, allocationsRes, containersRes] = await Promise.all([
      supabase
        .from('container_requests')
        .select('*')
        .eq('requester_user_id', userId)
        .order('created_at', { ascending: false }),
      supabase.from('resource_allocations').select('*'),
      supabase
        .from('containers')
        .select('*')
        .eq('owner_user_id', userId)
        .order('created_at', { ascending: false }),
    ]);

    if (requestsRes.error) {
      throw mapFriendlyDbError(requestsRes.error, 'loading resource requests');
    }
    if (allocationsRes.error) {
      throw mapFriendlyDbError(allocationsRes.error, 'loading resource allocations');
    }
    if (containersRes.error) {
      throw mapFriendlyDbError(containersRes.error, 'loading container details');
    }

    const requestRows = (requestsRes.data ?? []) as DbContainerRequestRow[];
    const allocationRows = (allocationsRes.data ?? []) as DbAllocationRow[];
    const containerRows = (containersRes.data ?? []) as DbContainerRow[];

    const allocationByRequestId = new Map<string, DbAllocationRow>();
    for (const alloc of allocationRows) {
      allocationByRequestId.set(alloc.request_id, alloc);
    }

    const containerByRequestId = new Map<string, DbContainerRow>();
    for (const cnt of containerRows) {
      if (cnt.request_id) {
        containerByRequestId.set(cnt.request_id, cnt);
      }
    }

    const requests: ResourceRequest[] = requestRows.map((row) => {
      const allocationRow = allocationByRequestId.get(row.id);
      const containerRow = containerByRequestId.get(row.id);
      const packages = row.python_packages
        ? row.python_packages
            .split(/[,\n]+/)
            .map((pkg) => pkg.trim())
            .filter(Boolean)
        : [];

      return {
        id: row.id,
        displayId: formatRequestDisplayId(row.id),
        employeeRecordId: row.requester_user_id,
        employeeSnapshot: {
          employeeId: row.employee_id,
          fullName: row.full_name,
          email: row.institutional_email,
          mobileNumber: row.mobile_number,
          department: employeeDepartment,
        },
        purpose: row.purpose_of_usage,
        expectedOutcome: row.expected_outcome,
        requestedResources: {
          storageGb: parseSizeToGb(row.storage_required),
          ramGb: parseSizeToGb(row.ram_required),
          gpuPerformance: normalizeGpuTier(row.gpu_performance_required),
        },
        pythonPackages: packages,
        startDate: row.start_date,
        endDate: row.end_date,
        status: mapRequestStatus(row, Boolean(containerRow), Boolean(allocationRow)),
        submittedAt: row.created_at,
        updatedAt: row.updated_at,
        approvedAllocation: allocationRow ? mapAllocationRow(allocationRow, row) : undefined,
        rejectionReason:
          row.status === 'rejected' && row.admin_notes?.trim()
            ? row.admin_notes.trim()
            : undefined,
        containerId: containerRow?.id,
      };
    });

    const containers = containerRows.map(mapContainerRow);

    return { requests, containers };
  },

  async createResourceRequest(
    employee: EmployeeProfile,
    draft: NewRequestDraft,
  ): Promise<ResourceRequest> {
    const insertPayload = {
      requester_user_id: employee.id,
      employee_id: employee.employeeId,
      full_name: employee.fullName,
      mobile_number: employee.mobileNumber,
      institutional_email: employee.email,
      purpose_of_usage: draft.purpose.trim(),
      expected_outcome: draft.expectedOutcome.trim(),
      storage_required: `${draft.storageGb.trim()} ${resourcesContent.validation.storageGb.unit}`,
      ram_required: `${draft.ramGb.trim()} ${resourcesContent.validation.ramGb.unit}`,
      gpu_performance_required: draft.gpuPerformance,
      python_packages: draft.pythonPackages.map((pkg) => pkg.trim()).filter(Boolean).join(', '),
      start_date: draft.startDate,
      end_date: draft.endDate,
      status: 'pending' as const,
    };

    const { data, error } = await supabase
      .from('container_requests')
      .insert(insertPayload)
      .select('*')
      .single();

    if (error) {
      throw mapFriendlyDbError(error, 'submitting your resource request');
    }

    const row = data as DbContainerRequestRow;
    return {
      id: row.id,
      displayId: formatRequestDisplayId(row.id),
      employeeRecordId: row.requester_user_id,
      employeeSnapshot: {
        employeeId: row.employee_id,
        fullName: row.full_name,
        email: row.institutional_email,
        mobileNumber: row.mobile_number,
        department: employee.department,
      },
      purpose: row.purpose_of_usage,
      expectedOutcome: row.expected_outcome,
      requestedResources: {
        storageGb: parseSizeToGb(row.storage_required),
        ramGb: parseSizeToGb(row.ram_required),
        gpuPerformance: normalizeGpuTier(row.gpu_performance_required),
      },
      pythonPackages: draft.pythonPackages.map((pkg) => pkg.trim()).filter(Boolean),
      startDate: row.start_date,
      endDate: row.end_date,
      status: 'Pending Review',
      submittedAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },
};
