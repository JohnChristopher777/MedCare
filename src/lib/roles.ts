import type { UserRole } from '../types/auth';

export const ROLE_LABELS: Record<UserRole, string> = {
  patient: 'Patient',
  doctor: 'Doctor',
  receptionist: 'Reception',
  pharmacist: 'Pharmacy',
  lab_technician: 'Laboratory',
  admin: 'Hospital administrator',
  super_admin: 'Platform administrator',
};

export const getRoleHome = (role: UserRole): string => {
  const roots: Record<UserRole, string> = {
    patient: '/patient',
    doctor: '/doctor',
    receptionist: '/reception',
    pharmacist: '/pharmacy',
    lab_technician: '/lab',
    admin: '/hospital',
    super_admin: '/platform',
  };

  return `${roots[role]}/dashboard`;
};
