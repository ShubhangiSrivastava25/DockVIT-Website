import siteJson from '@/content/site.json';
import landingJson from '@/content/landing.json';
import authJson from '@/content/auth.json';
import departmentsJson from '@/content/departments.json';
import resourcesJson from '@/content/resources.json';
import dashboardJson from '@/content/dashboard.json';
import requestsJson from '@/content/requests.json';
import containerJson from '@/content/container.json';
import type {
  AuthContent,
  ContainerContent,
  DashboardContent,
  DepartmentsContent,
  LandingContent,
  RequestsContent,
  ResourcesContent,
  SiteContent,
} from '@/types';

export const siteContent = siteJson as SiteContent;
export const landingContent = landingJson as LandingContent;
export const authContent = authJson as AuthContent;
export const departmentsContent = departmentsJson as DepartmentsContent;
export const resourcesContent = resourcesJson as ResourcesContent;
export const dashboardContent = dashboardJson as DashboardContent;
export const requestsContent = requestsJson as RequestsContent;
export const containerContent = containerJson as ContainerContent;

export const VIT_DEPARTMENT_NAMES: readonly string[] = departmentsContent.departments.map(
  (department) => department.name,
);
