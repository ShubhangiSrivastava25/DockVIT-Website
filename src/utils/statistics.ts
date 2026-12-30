import { dashboardContent } from '@/config/content';
import type {
  AllocationSummary,
  ProvisionedContainer,
  RequestStatistics,
  RequestStatus,
  ResourceRequest,
} from '@/types';

export function sortRequestsNewestFirst(requests: ResourceRequest[]): ResourceRequest[] {
  return [...requests].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );
}

export function getRecentRequests(
  requests: ResourceRequest[],
  limit: number = dashboardContent.recentRequestsLimit,
): ResourceRequest[] {
  return sortRequestsNewestFirst(requests).slice(0, Math.max(0, limit));
}

export function filterRequests(
  requests: ResourceRequest[],
  searchQuery: string,
  statusFilter: 'All' | RequestStatus,
): ResourceRequest[] {
  const query = searchQuery.trim().toLowerCase();
  return sortRequestsNewestFirst(requests).filter((req) => {
    const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
    const matchesSearch =
      !query ||
      req.id.toLowerCase().includes(query) ||
      req.displayId.toLowerCase().includes(query) ||
      req.purpose.toLowerCase().includes(query) ||
      req.requestedResources.gpuPerformance.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });
}

export function computeRequestStatistics(requests: ResourceRequest[]): RequestStatistics {
  let pending = 0;
  let approved = 0;
  let provisioning = 0;
  let provisioned = 0;
  let rejected = 0;
  let cancelled = 0;
  let failed = 0;

  for (const req of requests) {
    switch (req.status) {
      case 'Pending Review':
        pending += 1;
        break;
      case 'Approved':
        approved += 1;
        break;
      case 'Provisioning':
        provisioning += 1;
        break;
      case 'Provisioned':
        provisioned += 1;
        break;
      case 'Rejected':
        rejected += 1;
        break;
      case 'Cancelled':
        cancelled += 1;
        break;
      case 'Failed':
        failed += 1;
        break;
    }
  }

  return {
    total: requests.length,
    pending,
    approved,
    provisioning,
    provisioned,
    approvedAndActive: approved + provisioning + provisioned,
    rejected,
    cancelled,
    failed,
  };
}

export function computeAllocationSummary(
  containers: ProvisionedContainer[],
): AllocationSummary {
  const active = containers.filter(
    (cnt) => cnt.status === 'Running' || cnt.status === 'Initializing',
  );

  return {
    totalContainers: containers.length,
    activeContainers: active.length,
    totalAllocatedCpuCores: active.reduce((sum, cnt) => sum + cnt.allocatedCpuCores, 0),
    totalAllocatedRamGb:
      Math.round(active.reduce((sum, cnt) => sum + cnt.allocatedRamGb, 0) * 100) / 100,
    totalAllocatedSharedMemoryGb:
      Math.round(active.reduce((sum, cnt) => sum + cnt.allocatedSharedMemoryGb, 0) * 100) / 100,
  };
}
