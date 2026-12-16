# Med+ Care

Med+ Care is a responsive healthcare operations app for patients, doctors, reception, pharmacy, laboratory staff, hospital administrators, and platform administrators. It uses React, TypeScript, Firebase Authentication, Firestore real-time listeners, Firebase Storage, callable Cloud Functions, and an optional local NLP routing classifier.

## What is implemented

- Role-protected patient and staff workspaces with mobile navigation
- Real-time appointments, queues, prescriptions, lab requests, reports, inventory, bills, and patient directory
- Tenant-aware Firestore rules and immutable self-service roles
- Secure PDF lab uploads with authenticated Storage rules
- Server-side AI triage, record explanation, translation, and conservative prescription transcription
- Plain-language medical explanations in English, Hindi, Bengali, Tamil, Telugu, Marathi, Spanish, and French
- Metadata-only AI audit records (input hash and length, never the report text)
- Keyboard focus, skip links, responsive tables, larger touch targets, text sizing, high contrast, and reduced-motion support
- Route-level code splitting

AI output is informational. It does not diagnose, prescribe, or replace a clinician. Prescription transcription deliberately reports uncertainty instead of guessing.

## Local setup

1. Install frontend dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and enter the Firebase web configuration. Do not add an AI key to a `VITE_` variable.

3. Install function dependencies:

   ```bash
   cd functions
   npm install
   cd ..
   ```

4. Store the Gemini key as a Functions secret:

   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   ```

5. Start the frontend:

   ```bash
   npm run dev
   ```

The optional classic NLP service is used only for routing-model metrics:

```bash
cd nlp_engine
pip install -r requirements.txt
python app.py
```

Set `VITE_NLP_API_URL` if it runs anywhere other than `http://localhost:5000`.

## Firebase deployment

Enable Email/Password and Google providers in Firebase Authentication, create Firestore and Storage, then deploy all protected resources together:

```bash
npm run build
npm --prefix functions run build
firebase deploy --only hosting,functions,firestore,storage
```

New self-registered accounts are always patients. Staff roles must be provisioned by an authorised administrator. Only a platform administrator can grant `super_admin`.

To bootstrap the first platform administrator, set `MEDPLUS_ADMIN_EMAIL`, `MEDPLUS_ADMIN_PASSWORD` (14+ characters), and optionally `MEDPLUS_SERVICE_ACCOUNT_PATH`, then run `npm run create-admin`. The script never contains or prints the password.

## Role boundaries

| Role | Access |
| --- | --- |
| Patient | Own appointments, prescriptions, lab reports, bills, profile, and record requests |
| Doctor | Hospital patient directory, assigned schedule, consultations, prescriptions, and lab orders |
| Reception | Hospital appointment queue and scheduling operations |
| Pharmacy | Hospital prescriptions and medicine inventory |
| Laboratory | Hospital lab requests and report uploads |
| Hospital admin | Users and operations within one hospital tenant |
| Platform admin | Cross-hospital administration and provisioning |

The frontend route guard improves navigation, but Firestore and Storage rules are the actual security boundary.

## Production readiness checklist

Before using real patient data, the deploying organisation must complete its own security and clinical governance review, including:

- identity lifecycle, MFA, admin provisioning, and session policies;
- consent, retention, deletion, breach response, and jurisdiction-specific health-data compliance;
- vendor agreements and regional processing controls for Firebase and the chosen AI provider;
- Firebase App Check, rate limits, monitoring, backups, audit retention, and alerting;
- clinician validation, model evaluation by language and demographic group, and a human escalation process;
- a verified payment provider before enabling online payment;
- replacement of sample hospital contact/location content with verified organisational data;
- emulator tests for Firestore and Storage rules plus end-to-end tests for every role.

Never commit `.env` or `functions/.env`. If either was previously staged or committed, untrack it and rotate any exposed credentials.
