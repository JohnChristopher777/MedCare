import { create } from 'zustand';
import type { User } from 'firebase/auth';
import type { UserRole } from '../types/auth';

interface AppState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  user: User | null;
  setUser: (user: User | null) => void;
  userRole: UserRole | null;
  setUserRole: (role: AppState['userRole']) => void;
  userHospitalId: string | null;
  setUserHospitalId: (id: string | null) => void;
  isAuthLoading: boolean;
  setAuthLoading: (loading: boolean) => void;
  // Accessibility
  fontSize: 'normal' | 'large' | 'xlarge';
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  highContrast: boolean;
  setHighContrast: (contrast: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  user: null,
  setUser: (user) => set({ user }),
  userRole: null, // Default to unauthenticated/no role
  setUserRole: (role) => set({ userRole: role }),
  userHospitalId: null,
  setUserHospitalId: (userHospitalId) => set({ userHospitalId }),
  isAuthLoading: true,
  setAuthLoading: (loading) => set({ isAuthLoading: loading }),
  fontSize: 'normal',
  setFontSize: (fontSize) => set({ fontSize }),
  highContrast: false,
  setHighContrast: (highContrast) => set({ highContrast }),
}));
