import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase';

export type Urgency = 'Green' | 'Yellow' | 'Orange' | 'Red';

export interface TriageResult {
  department: string;
  urgency: Urgency;
  confidence: number;
  advice: string[];
  extracted_terms?: string[];
  disclaimer?: string;
}

export interface MedicalRecordAnalysis {
  summary: string;
  plainLanguageSummary: string;
  keyFindings: string[];
  recommendedSpecialties: string[];
  urgency: Urgency;
  patientAdvice: string[];
  translatedSummary?: string;
  targetLanguage?: string;
  disclaimer: string;
}

export interface MedicalExplanation {
  clinicalSummary: string;
  plainLanguageSummary: string;
  translatedSummary?: string;
  targetLanguage: string;
  terms: Array<{ term: string; meaning: string }>;
  questionsForClinician: string[];
  disclaimer: string;
}

export interface PrescriptionAnalysis {
  doctorName: string | null;
  date: string | null;
  medicines: Array<{ name: string; dose: string; frequency: string; warnings: string }>;
  confidenceNotes: string[];
  disclaimer: string;
}

const DEPARTMENTS = ['General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'Pediatrics'];

const localTriage = (symptoms: string): TriageResult => {
  const text = symptoms.toLowerCase();
  let department = 'General Medicine';
  if (/chest|heart|palpitation/.test(text)) department = 'Cardiology';
  else if (/headache|numb|seizure|brain/.test(text)) department = 'Neurology';
  else if (/bone|joint|fracture|sprain/.test(text)) department = 'Orthopedics';
  else if (/rash|skin|itch/.test(text)) department = 'Dermatology';
  else if (/child|baby|infant|pediatric/.test(text)) department = 'Pediatrics';

  const emergency = /can't breathe|cannot breathe|unconscious|severe chest|stroke|heavy bleeding/.test(text);
  return {
    department,
    urgency: emergency ? 'Red' : 'Yellow',
    confidence: 0.45,
    advice: emergency
      ? ['Call local emergency services now.', 'Do not drive yourself.', 'Keep the person safe and follow emergency-dispatch instructions.']
      : [`Arrange an assessment with ${DEPARTMENTS.includes(department) ? department : 'General Medicine'}.`, 'If symptoms become severe or breathing is difficult, seek emergency help.', 'Keep a note of symptom timing and current medicines.'],
    extracted_terms: [],
    disclaimer: 'Automated guidance only. It is not a diagnosis and does not replace a qualified clinician.',
  };
};

const call = async <Request, Response>(name: string, data: Request): Promise<Response> => {
  const fn = httpsCallable<Request, Response>(functions, name);
  const result = await fn(data);
  return result.data;
};

export const analyzeSymptoms = async (symptoms: string): Promise<TriageResult> => {
  const clean = symptoms.trim().slice(0, 2000);
  if (!clean) throw new Error('Describe at least one symptom.');
  try {
    return await call<{ symptoms: string }, TriageResult>('analyzeSymptoms', { symptoms: clean });
  } catch (error) {
    console.warn('Secure AI triage unavailable; using conservative local guidance.', error);
    return localTriage(clean);
  }
};

export const analyzeMedicalRecord = async (recordText: string, targetLanguage = 'English'): Promise<MedicalRecordAnalysis> => {
  const text = recordText.trim();
  if (text.length < 20) throw new Error('Add more of the report before analyzing it.');
  return call('analyzeMedicalRecord', { text: text.slice(0, 12000), targetLanguage });
};

export const explainMedicalText = async (text: string, targetLanguage = 'English'): Promise<MedicalExplanation> => {
  const clean = text.trim();
  if (clean.length < 10) throw new Error('Enter a medical term or report text to explain.');
  return call('explainMedicalText', { text: clean.slice(0, 8000), targetLanguage });
};

const fileToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
  reader.onerror = () => reject(new Error('The selected file could not be read.'));
  reader.readAsDataURL(file);
});

export const analyzePrescription = async (imageFile: File): Promise<PrescriptionAnalysis> => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageFile.type)) throw new Error('Use a JPG, PNG, or WebP image.');
  if (imageFile.size > 6 * 1024 * 1024) throw new Error('The image must be smaller than 6 MB.');
  const base64Data = await fileToBase64(imageFile);
  return call('analyzePrescription', { base64Data, mimeType: imageFile.type });
};
