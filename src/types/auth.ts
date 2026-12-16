export const USER_ROLES = [
  'patient',
  'doctor',
  'receptionist',
  'pharmacist',
  'lab_technician',
  'admin',
  'super_admin',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  hospitalId?: string;
  phone?: string;
  preferredLanguage?: string;
  createdAt: string;
  updatedAt?: string;
}

export const isUserRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && USER_ROLES.includes(value as UserRole);
