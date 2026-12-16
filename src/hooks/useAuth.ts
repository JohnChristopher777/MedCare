import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAppStore } from '../store';
import { isUserRole } from '../types/auth';

export const useAuthBootstrap = () => {
  const setUser = useAppStore((state) => state.setUser);
  const setUserRole = useAppStore((state) => state.setUserRole);
  const setUserHospitalId = useAppStore((state) => state.setUserHospitalId);
  const setAuthLoading = useAppStore((state) => state.setAuthLoading);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;
      setAuthLoading(true);

      if (firebaseUser) {
        setUser(firebaseUser);

        unsubscribeProfile = onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (userDoc) => {
            if (userDoc.exists()) {
              const data = userDoc.data();
              setUserRole(isUserRole(data.role) ? data.role : null);
              setUserHospitalId(data.hospitalId || null);
            } else {
              // Accounts without a profile are denied until provisioning completes.
              setUserRole(null);
              setUserHospitalId(null);
            }

            setAuthLoading(false);
          },
          (error) => {
            console.error('Error subscribing to user role:', error);
            setUserRole(null);
            setUserHospitalId(null);
            setAuthLoading(false);
          },
        );
      } else {
        setUser(null);
        setUserRole(null);
        setUserHospitalId(null);
        setAuthLoading(false);
      }
    }, (error) => {
      console.error('Authentication state error:', error);
      setUser(null);
      setUserRole(null);
      setUserHospitalId(null);
      setAuthLoading(false);
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, [setUser, setUserRole, setUserHospitalId, setAuthLoading]);
};

export const useAuth = () => {
  const user = useAppStore((state) => state.user);
  const userRole = useAppStore((state) => state.userRole);
  const userHospitalId = useAppStore((state) => state.userHospitalId);
  const isAuthLoading = useAppStore((state) => state.isAuthLoading);

  return { user, userRole, userHospitalId, isAuthLoading };
};
