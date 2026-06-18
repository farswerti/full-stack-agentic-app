import type { User, Organization, OrganizationMember, Role } from "@prisma/client";

// Extended user type with organization context
export type UserWithMemberships = User & {
  memberships: (OrganizationMember & {
    organization: Organization;
  })[];
};

// Session user type
export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

// API response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// RBAC helper types
export type PermissionCheck = {
  userId: string;
  organizationId: string;
  requiredRole: Role;
};

export { Role };
