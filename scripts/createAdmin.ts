import { cert, initializeApp } from 'firebase-admin/app';
import type { ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const createAdmin = async () => {
  const serviceAccountPath = resolve(process.env.MEDPLUS_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json');
  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8')) as ServiceAccount;
  const adminEmail = required('MEDPLUS_ADMIN_EMAIL');
  const adminPassword = required('MEDPLUS_ADMIN_PASSWORD');
  const hospitalId = process.env.MEDPLUS_ADMIN_HOSPITAL_ID?.trim() || 'medplus-platform';
  if (adminPassword.length < 14) throw new Error('MEDPLUS_ADMIN_PASSWORD must contain at least 14 characters.');

  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();
  const auth = getAuth();
  let account;

  try {
    account = await auth.getUserByEmail(adminEmail);
  } catch (error) {
    if ((error as { code?: string }).code !== 'auth/user-not-found') throw error;
    account = await auth.createUser({ email: adminEmail, password: adminPassword, displayName: 'Platform Administrator' });
  }

  await auth.setCustomUserClaims(account.uid, { role: 'super_admin', hospitalId });
  await db.collection('hospitals').doc(hospitalId).set({
    name: 'Med+ Care Platform', hospitalId, updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  await db.collection('users').doc(account.uid).set({
    uid: account.uid, name: account.displayName || 'Platform Administrator', email: adminEmail,
    role: 'super_admin', hospitalId, updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  console.log(`Platform administrator provisioned for ${adminEmail}.`);
  console.log('Revoke the service-account key after provisioning if it was created only for this task.');
};

createAdmin().catch((error) => {
  console.error('Administrator provisioning failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
