import { resourcesContent, VIT_DEPARTMENT_NAMES } from '@/config/content';
import { formatTemplate } from '@/utils/formatters';
import type { EmployeeProfile, NewRequestDraft, ValidationErrors } from '@/types';

const rules = resourcesContent.validation;
const msg = rules.messages;

export const PURPOSE_MAX_WORDS = rules.purposeMaxWords;
export const VIT_EMAIL_ERROR = rules.vitEmailError;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const EMPLOYEE_ID_REGEX = new RegExp(`^\\d{${rules.employeeIdDigits}}$`);
const EMAIL_SYNTAX_REGEX = /^([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})$/;
const VIT_EMAIL_REGEX = new RegExp(
  `^([A-Za-z0-9._%+-]+)@${escapeRegex(rules.emailDomain)}$`,
  'i',
);
const VIT_STUDENT_EMAIL_REGEX = /^([A-Za-z0-9._%+-]+)@vitstudent\.ac\.in$/i;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function sanitizeEmployeeId(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, rules.employeeIdDigits);
}

export function isValidEmployeeId(employeeId: string): boolean {
  return EMPLOYEE_ID_REGEX.test(employeeId);
}

export function isValidEmailSyntax(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;

  const match = EMAIL_SYNTAX_REGEX.exec(trimmed);
  if (!match) return false;

  const localPart = match[1];
  if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return false;
  }

  return true;
}

export function isValidVitEmail(email: string, allowStudentEmail = false): boolean {
  const trimmed = email.trim();
  if (!isValidEmailSyntax(trimmed)) return false;

  if (VIT_EMAIL_REGEX.test(trimmed)) return true;
  if (allowStudentEmail && VIT_STUDENT_EMAIL_REGEX.test(trimmed)) return true;

  return false;
}

export function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length >= rules.minMobileDigits && digits.length <= rules.maxMobileDigits;
}

export function isValidDepartment(department: string): boolean {
  return VIT_DEPARTMENT_NAMES.includes(department);
}

export function normalizePackageName(raw: string): string {
  return raw.trim();
}

export function hasDuplicatePackage(packages: string[], candidate: string): boolean {
  const target = candidate.trim().toLowerCase();
  return packages.some((pkg) => pkg.trim().toLowerCase() === target);
}

export function validateEmployeeProfile(
  data: Pick<EmployeeProfile, 'fullName' | 'employeeId' | 'email' | 'mobileNumber' | 'department'>,
  options?: { allowStudentEmail?: boolean },
): ValidationErrors {
  const errors: ValidationErrors = {};
  const allowStudentEmail = options?.allowStudentEmail ?? false;

  if (!data.fullName.trim()) {
    errors.fullName = msg.fullNameRequired;
  } else if (data.fullName.trim().length < rules.minFullNameLength) {
    errors.fullName = msg.fullNameTooShort;
  }

  if (!data.employeeId) {
    errors.employeeId = formatTemplate(msg.employeeIdRequired, {
      digits: rules.employeeIdDigits,
    });
  } else if (!/^\d+$/.test(data.employeeId)) {
    errors.employeeId = msg.employeeIdNonNumeric;
  } else if (data.employeeId.length !== rules.employeeIdDigits) {
    errors.employeeId = formatTemplate(msg.employeeIdWrongLength, {
      digits: rules.employeeIdDigits,
      length: data.employeeId.length,
    });
  }

  if (!data.email.trim() || !isValidVitEmail(data.email, allowStudentEmail)) {
    errors.email = VIT_EMAIL_ERROR;
  }

  if (!data.mobileNumber.trim()) {
    errors.mobileNumber = msg.mobileRequired;
  } else if (!isValidMobile(data.mobileNumber)) {
    errors.mobileNumber = formatTemplate(msg.mobileInvalid, {
      min: rules.minMobileDigits,
      max: rules.maxMobileDigits,
    });
  }

  if (!data.department) {
    errors.department = msg.departmentRequired;
  } else if (!isValidDepartment(data.department)) {
    errors.department = msg.departmentInvalid;
  }

  return errors;
}

export function validateResourceRequest(draft: NewRequestDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  const wordCount = countWords(draft.purpose);
  if (wordCount === 0) {
    errors.purpose = msg.purposeRequired;
  } else if (wordCount > rules.purposeMaxWords) {
    errors.purpose = formatTemplate(msg.purposeExceedsMax, {
      max: rules.purposeMaxWords,
      count: wordCount,
    });
  }

  if (!draft.expectedOutcome.trim()) {
    errors.expectedOutcome = msg.expectedOutcomeRequired;
  } else if (draft.expectedOutcome.trim().length < rules.minExpectedOutcomeLength) {
    errors.expectedOutcome = msg.expectedOutcomeTooShort;
  }

  const storage = Number(draft.storageGb);
  if (!draft.storageGb.trim() || Number.isNaN(storage)) {
    errors.storageGb = formatTemplate(msg.storageRequired, { unit: rules.storageGb.unit });
  } else if (storage < rules.storageGb.min || storage > rules.storageGb.max) {
    errors.storageGb = formatTemplate(msg.storageOutOfRange, {
      min: rules.storageGb.min.toLocaleString('en-US'),
      max: rules.storageGb.max.toLocaleString('en-US'),
      unit: rules.storageGb.unit,
    });
  }

  const ram = Number(draft.ramGb);
  if (!draft.ramGb.trim() || Number.isNaN(ram)) {
    errors.ramGb = formatTemplate(msg.ramRequired, { unit: rules.ramGb.unit });
  } else if (ram < rules.ramGb.min || ram > rules.ramGb.max) {
    errors.ramGb = formatTemplate(msg.ramOutOfRange, {
      min: rules.ramGb.min.toLocaleString('en-US'),
      max: rules.ramGb.max.toLocaleString('en-US'),
      unit: rules.ramGb.unit,
    });
  }

  if (!draft.gpuPerformance) {
    errors.gpuPerformance = msg.gpuPerformanceRequired;
  }

  if (!draft.startDate) {
    errors.startDate = msg.startDateRequired;
  }
  if (!draft.endDate) {
    errors.endDate = msg.endDateRequired;
  }
  if (draft.startDate && draft.endDate && draft.endDate < draft.startDate) {
    errors.endDate = msg.endDateBeforeStart;
  }

  return errors;
}
