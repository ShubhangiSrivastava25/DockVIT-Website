import type { GpuPerformanceLevel, RequestStatus } from './domain';

export type IconName =
  | 'layout-dashboard'
  | 'clipboard-list'
  | 'terminal-square'
  | 'user-check'
  | 'file-text'
  | 'clock'
  | 'cpu'
  | 'memory-stick'
  | 'gauge'
  | 'hard-drive';

export interface SiteContent {
  brand: {
    prefix: string;
    accent: string;
    subtitle: string;
    pageTitle: string;
  };
  publicNav: {
    links: Array<{ label: string; hash: string; path: string }>;
    signInLabel: string;
    openPortalLabel: string;
    openMenuAria: string;
    closeMenuAria: string;
  };
  publicFooter: {
    description: string;
    platformHeading: string;
    platformLinks: Array<{ label: string; hash?: string; path?: string; to?: string }>;
    supportHeading: string;
    supportDesk: string;
    supportEmail: string;
    supportHours: string;
    copyrightTemplate: string;
    tagline: string;
  };
  appShell: {
    workspaceLabel: string;
    breadcrumbOrg: string;
    breadcrumbApp: string;
    sidebarItems: Array<{
      label: string;
      to: string;
      icon: IconName;
      end: boolean;
    }>;
    logoutLabel: string;
    profileAriaLabel: string;
    profileTooltip: string;
    openNavAria: string;
    closeNavAria: string;
    footerLeft: string;
    footerRight: string;
    loadingMessage: string;
  };
}

export interface LandingContent {
  hero: {
    badge: string;
    heading: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    scopeHeading: string;
    scopeItems: Array<{ term: string; detail: string }>;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    description: string;
    stagePrefix: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
      icon: IconName;
    }>;
  };
  resources: {
    eyebrow: string;
    heading: string;
    description: string;
    items: Array<{
      name: string;
      icon: IconName;
      role: string;
      description: string;
      policy: string;
    }>;
  };
  notice: {
    heading: string;
    body: string;
    ctaLabel: string;
  };
}

export interface FieldCopy {
  label: string;
  placeholder?: string;
  hint?: string;
}

export interface AuthContent {
  login: {
    panelEyebrow: string;
    panelHeading: string;
    panelDescription: string;
    panelAuthorizedTitle: string;
    panelAuthorizedBody: string;
    panelCopyrightTemplate: string;
    backLinkLabel: string;
    heading: string;
    descriptionPrefix: string;
    descriptionSuffix: string;
    googleButton: string;
    googleSigningIn: string;
    authorizedBoxTitle: string;
    authorizedBoxBodyPrefix: string;
    authorizedBoxBodySuffix: string;
    firebaseErrors: {
      popupClosed: string;
      popupBlocked: string;
      unauthorizedDomain: string;
      operationNotAllowed: string;
      notConfigured: string;
      exchangeFailed: string;
      defaultGoogleError: string;
    };
  };
  onboarding: {
    signOutLabel: string;
    eyebrow: string;
    title: string;
    description: string;
    infoBannerPrefix: string;
    infoBannerSuffix: string;
    requiredNotePrefix: string;
    requiredNoteSuffix: string;
    submitLabel: string;
    saveErrorFallback: string;
    digitsCounterTemplate: string;
    fields: {
      fullName: FieldCopy;
      employeeId: FieldCopy;
      department: FieldCopy;
      email: FieldCopy;
      mobileNumber: FieldCopy;
    };
  };
  profile: {
    eyebrow: string;
    title: string;
    description: string;
    cardTitle: string;
    editingSubtitle: string;
    readOnlySubtitle: string;
    editButtonLabel: string;
    cancelButtonLabel: string;
    saveButtonLabel: string;
    savedSuccessMessage: string;
    saveErrorFallback: string;
    digitsCounterTemplate: string;
    metadataCardTitle: string;
    metadataLabels: {
      department: string;
      provider: string;
      onboardingStatus: string;
      lastUpdated: string;
    };
    providerLabels: {
      google: string;
      email: string;
    };
    onboardingStatusLabels: {
      completed: string;
      pending: string;
    };
    fields: {
      fullName: FieldCopy;
      employeeId: FieldCopy;
      mobileNumber: FieldCopy;
      email: FieldCopy;
      department: FieldCopy;
    };
  };
}

export interface DepartmentsContent {
  placeholder: string;
  departments: Array<{ code: string; name: string }>;
}

export interface NumericRangeRule {
  min: number;
  max: number;
  step: number;
  default: string;
  unit: string;
}

export interface ResourcesContent {
  validation: {
    employeeIdDigits: number;
    allowedEmailDomains: string[];
    vitEmailError: string;
    minFullNameLength: number;
    minMobileDigits: number;
    maxMobileDigits: number;
    minPasswordLength: number;
    purposeMaxWords: number;
    purposeWarningWords: number;
    minExpectedOutcomeLength: number;
    storageGb: NumericRangeRule;
    ramGb: NumericRangeRule;
    defaultGpuTier: GpuPerformanceLevel;
    defaultDurationDays: number;
    messages: {
      fullNameRequired: string;
      fullNameTooShort: string;
      employeeIdRequired: string;
      employeeIdNonNumeric: string;
      employeeIdWrongLength: string;
      mobileRequired: string;
      mobileInvalid: string;
      departmentRequired: string;
      departmentInvalid: string;
      purposeRequired: string;
      purposeExceedsMax: string;
      expectedOutcomeRequired: string;
      expectedOutcomeTooShort: string;
      storageRequired: string;
      storageOutOfRange: string;
      ramRequired: string;
      ramOutOfRange: string;
      gpuPerformanceRequired: string;
      startDateRequired: string;
      endDateRequired: string;
      endDateBeforeStart: string;
    };
  };
  gpuTiers: Array<{
    level: GpuPerformanceLevel;
    summary: string;
    guidance: string;
  }>;
  pythonPackages: {
    label: string;
    countSingular: string;
    countPlural: string;
    countSuffix: string;
    placeholder: string;
    addButtonLabel: string;
    helperText: string;
    emptyStateText: string;
    emptyError: string;
    duplicateErrorTemplate: string;
    removeAriaTemplate: string;
    chipsAriaLabel: string;
  };
}

export type StatTone = 'default' | 'amber' | 'blue' | 'emerald' | 'rose';

export interface DashboardContent {
  eyebrow: string;
  title: string;
  description: string;
  newRequestButtonLabel: string;
  retryLabel: string;
  recentRequestsLimit: number;
  requestOverview: {
    heading: string;
    ariaLabel: string;
    metrics: Array<{
      key: 'total' | 'pending' | 'approvedAndActive' | 'rejected';
      label: string;
      description: string;
      tone: StatTone;
    }>;
  };
  allocationOverview: {
    heading: string;
    ariaLabel: string;
    subtitle: string;
    metrics: Array<{
      key:
        | 'activeContainers'
        | 'totalAllocatedCpuCores'
        | 'totalAllocatedRamGb'
        | 'totalAllocatedSharedMemoryGb';
      label: string;
      unit: string;
    }>;
  };
  recentRequests: {
    heading: string;
    subtitleAll: string;
    subtitleCappedTemplate: string;
    viewAllLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    columns: {
      id: string;
      purpose: string;
      submitted: string;
      status: string;
      action: string;
    };
    viewDetailsLabel: string;
  };
  activeContainer: {
    heading: string;
    allocatedCpuLabel: string;
    allocatedRamLabel: string;
    linkedRequestLabel: string;
    allocationEndsLabel: string;
    cpuUnit: string;
    memoryUnit: string;
    openDetailsLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    viewStatusLabel: string;
    additionalContainersTemplate: string;
  };
}

export interface RequestsContent {
  statuses: {
    allValue: 'All';
    allLabel: string;
    filterOrder: Array<'All' | RequestStatus>;
    descriptions: Record<RequestStatus, string>;
  };
  myRequests: {
    eyebrow: string;
    title: string;
    description: string;
    newRequestButtonLabel: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    statusFilterLabel: string;
    clearFiltersLabel: string;
    countTemplate: string;
    unitSingular: string;
    unitPlural: string;
    rowHint: string;
    summaryPills: Array<{
      key: 'total' | 'pending' | 'approved' | 'provisioned' | 'rejected';
      label: string;
      status: 'All' | RequestStatus;
    }>;
    emptyNoRequests: { title: string; description: string };
    emptyNoMatches: { title: string; description: string; resetLabel: string };
    columns: {
      id: string;
      purpose: string;
      submitted: string;
      ram: string;
      storage: string;
      gpu: string;
      status: string;
      details: string;
    };
    viewLabel: string;
  };
  newRequest: {
    steps: Array<{ number: number; label: string }>;
    formHeader: { eyebrow: string; title: string; description: string };
    bannerErrorSingularTemplate: string;
    bannerErrorPluralTemplate: string;
    submitErrorFallback: string;
    sections: {
      research: {
        eyebrow: string;
        title: string;
        subtitle: string;
        purposeLabel: string;
        purposePlaceholder: string;
        purposeHintTemplate: string;
        expectedOutcomeLabel: string;
        expectedOutcomePlaceholder: string;
        expectedOutcomeHint: string;
      };
      computing: {
        eyebrow: string;
        title: string;
        subtitle: string;
        storageLabel: string;
        storageHintTemplate: string;
        ramLabel: string;
        ramHintTemplate: string;
        gpuLabel: string;
        gpuDescription: string;
        gpuNotice: string;
      };
      software: {
        eyebrow: string;
        title: string;
        subtitle: string;
      };
      duration: {
        eyebrow: string;
        title: string;
        subtitle: string;
        startDateLabel: string;
        endDateLabel: string;
      };
    };
    wordsCounterTemplate: string;
    durationPrefix: string;
    durationDaySingular: string;
    durationDayPlural: string;
    actions: {
      cancelLabel: string;
      reviewLabel: string;
      backToEditLabel: string;
      submitLabel: string;
    };
    reviewHeader: { eyebrow: string; title: string; description: string };
    reviewSections: {
      researchTitle: string;
      purposeLabelTemplate: string;
      expectedOutcomeLabel: string;
      computingTitle: string;
      storageLabel: string;
      ramLabel: string;
      gpuLabel: string;
      startDateLabel: string;
      endDateLabel: string;
      durationLabel: string;
      packagesTitle: string;
      packagesEmpty: string;
      employeeTitle: string;
      employeeBadge: string;
      employeeFields: {
        employeeId: string;
        fullName: string;
        email: string;
        mobileNumber: string;
        department: string;
      };
    };
    confirmation: {
      title: string;
      descriptionPrefix: string;
      pendingStatusText: string;
      descriptionSuffix: string;
      requestIdLabel: string;
      windowLabel: string;
      computeLabel: string;
      computeSummaryTemplate: string;
      nextStepLabel: string;
      nextStepValue: string;
      viewDetailsLabel: string;
      goToRequestsLabel: string;
      backToDashboardLabel: string;
    };
  };
  details: {
    backLinkLabel: string;
    notFoundTitle: string;
    notFoundDescriptionTemplate: string;
    returnLinkLabel: string;
    viewContainerLabel: string;
    rejectionBannerTitle: string;
    failureBannerTitle: string;
    sections: {
      requestInfo: {
        title: string;
        requestId: string;
        submittedOn: string;
        lastUpdated: string;
        usageDuration: string;
      };
      requestedResources: {
        eyebrow: string;
        title: string;
        ram: string;
        storage: string;
        gpu: string;
        cpu: string;
        cpuPendingValue: string;
      };
      approvedAllocation: {
        eyebrow: string;
        title: string;
        cpu: string;
        cpuUnit: string;
        ram: string;
        sharedMemory: string;
        storage: string;
        gpu: string;
        memoryUnit: string;
        adjustedBadge: string;
        matchedBadge: string;
        storageNotSpecified: string;
        reviewNotePrefix: string;
        reviewedByTemplate: string;
        emptyMessage: string;
      };
      researchDetails: {
        title: string;
        purpose: string;
        expectedOutcome: string;
        packages: string;
        packagesEmpty: string;
      };
      employeeInfo: {
        title: string;
        employeeId: string;
        fullName: string;
        email: string;
        mobileNumber: string;
        department: string;
      };
    };
  };
}

export interface ContainerContent {
  eyebrow: string;
  title: string;
  description: string;
  selectorLabel: string;
  emptyState: {
    title: string;
    description: string;
    actionLabel: string;
  };
  pendingHostNotice: {
    title: string;
    body: string;
  };
  identity: {
    nameEyebrow: string;
    linkedRequestTemplate: string;
  };
  metrics: {
    cpuLabel: string;
    cpuUnit: string;
    ramLabel: string;
    sharedMemoryLabel: string;
    storageLabel: string;
    memoryUnit: string;
    expiresLabel: string;
  };
  metadata: {
    assignedGpuLabel: string;
    baseImageLabel: string;
    volumeMountLabel: string;
    provisionedOnLabel: string;
    defaultBaseImage: string;
    gpuAssignedTemplate: string;
    gpuAssignedFallback: string;
  };
  ssh: {
    title: string;
    subtitle: string;
    commandLabel: string;
    copyButtonLabel: string;
    copiedButtonLabel: string;
    copiedAnnouncement: string;
    hostLabel: string;
    portLabel: string;
    usernameLabel: string;
    defaultHostPlaceholder: string;
    defaultPortPlaceholder: string;
    defaultUsernamePlaceholder: string;
    noteConfigured: string;
    notePlaceholder: string;
  };
  lifecyclePolicy: {
    title: string;
    body: string;
  };
}
