export type GpuPerformanceLevel = 'Low' | 'Medium' | 'High' | 'Very High';

export type RequestStatus =
  | 'Pending Review'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'Provisioning'
  | 'Provisioned'
  | 'Failed';

export interface EmployeeProfile {
  id: string;
  fullName: string;
  employeeId: string;
  email: string;
  mobileNumber: string;
  department: string;
  designation?: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RequestedResources {
  storageGb: number;
  ramGb: number;
  gpuPerformance: GpuPerformanceLevel;
}

export interface ApprovedAllocation {
  id?: string;
  cpuCores: number;
  ramGb: number;
  sharedMemoryGb: number;
  storageGb: number | null;
  gpuLabel: string;
  reviewNotes?: string;
  reviewedBy: string;
  reviewedAt: string;
}

export interface ResourceRequest {
  id: string;
  displayId: string;
  employeeRecordId: string;
  employeeSnapshot: {
    employeeId: string;
    fullName: string;
    email: string;
    mobileNumber: string;
    department: string;
  };
  purpose: string;
  expectedOutcome: string;
  requestedResources: RequestedResources;
  pythonPackages: string[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: RequestStatus;
  submittedAt: string; // ISO string
  updatedAt: string; // ISO string
  approvedAllocation?: ApprovedAllocation;
  rejectionReason?: string;
  failureReason?: string;
  containerId?: string;
}

export type ContainerRuntimeStatus = 'Running' | 'Initializing' | 'Stopped' | 'Unavailable';

export interface ProvisionedContainer {
  id: string;
  requestId: string;
  employeeRecordId: string;
  name: string;
  status: ContainerRuntimeStatus;
  baseImage: string;
  volumeMount?: string;
  allocatedCpuCores: number;
  allocatedRamGb: number;
  allocatedSharedMemoryGb: number;
  allocatedStorageGb: number | null;
  assignedGpu: string;
  provisionedAt: string;
  expiresAt: string;
  ssh: {
    usernamePlaceholder: string;
    hostPlaceholder: string;
    portPlaceholder: string;
    commandPlaceholder: string;
    note: string;
  };
}

export interface NewRequestDraft {
  purpose: string;
  expectedOutcome: string;
  storageGb: string;
  ramGb: string;
  gpuPerformance: GpuPerformanceLevel;
  pythonPackages: string[];
  startDate: string;
  endDate: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  userId: string | null;
  userEmail: string | null;
  provider: 'google' | 'email' | null;
  signedInAt: string | null;
}

export interface ValidationErrors {
  [field: string]: string | undefined;
}

export interface RequestStatistics {
  total: number;
  pending: number;
  approved: number;
  provisioning: number;
  provisioned: number;
  approvedAndActive: number;
  rejected: number;
  cancelled: number;
  failed: number;
}

export interface AllocationSummary {
  totalContainers: number;
  activeContainers: number;
  totalAllocatedCpuCores: number;
  totalAllocatedRamGb: number;
  totalAllocatedSharedMemoryGb: number;
}
