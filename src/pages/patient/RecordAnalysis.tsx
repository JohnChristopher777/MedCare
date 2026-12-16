import { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { BackButton } from '../../components/ui/BackButton';
import { FileText, Sparkles, AlertCircle, CheckCircle, ShieldAlert, Languages, ArrowRight, Activity, Stethoscope } from 'lucide-react';
import { analyzeMedicalRecord } from '../../services/aiService';
import type { MedicalRecordAnalysis } from '../../services/aiService';
import toast from 'react-hot-toast';

export const RecordAnalysis = () => {
  const [recordText, setRecordText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MedicalRecordAnalysis | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('English');

  const sampleRecords = [
    {
      title: "Cardiac Evaluation Report",
      text: "Patient presents with mild exertion dyspnea and episodic chest tightness. ECG shows normal sinus rhythm. Troponin T negative (<0.01 ng/mL). Echocardiogram reveals LVEF 60% with mild left ventricular hypertrophy. Recommended follow-up in Cardiology."
    },
    {
      title: "Neurological & MRI Summary",
      text: "34-year-old female complaining of recurrent migraine with aura and localized tension headaches. Brain MRI without contrast reveals no acute intracranial abnormality or mass effect. Electroencephalogram (EEG) normal."
    },
    {
      title: "Comprehensive Metabolic Panel",
      text: "Fasting Blood Glucose: 112 mg/dL (Elevated). HbA1c: 6.2% (Prediabetes). Total Cholesterol: 215 mg/dL. Triglycerides: 160 mg/dL. Liver enzymes AST/ALT within normal limits. Thyroid TSH: 2.1 mIU/L."
    }
  ];

  const handleAnalyze = async () => {
    if (!recordText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeMedicalRecord(recordText, targetLanguage);
      setAnalysis(result);
      toast.success("Medical record analyzed successfully!");
    } catch (err) {
      console.error("Error analyzing record", err);
      toast.error("Failed to analyze record.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="py-8 space-y-8 max-w-6xl mx-auto">
      <BackButton />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-linear-to-r from-primary/10 via-info/5 to-transparent p-6 rounded-3xl border border-primary/20">
        <div>
          <div className="flex items-center space-x-2 text-primary font-semibold text-sm mb-1">
            <Languages className="w-5 h-5" />
            <span>Clinical and plain-language explanation</span>
          </div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Understand a medical record</h1>
          <p className="text-text-secondary mt-1 max-w-2xl">
            See the original clinical meaning alongside a simpler explanation and optional translation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form Column */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
              <FileText className="w-5 h-5 text-primary mr-2" /> Select or Paste Record
            </h2>

            <div className="space-y-3 mb-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Try Sample Clinical Records:</p>
              {sampleRecords.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => setRecordText(sample.text)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-xs font-medium text-text-primary flex justify-between items-center group"
                >
                  <span>{sample.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-text-secondary group-hover:text-primary transition-transform group-hover:translate-x-1" />
                </button>
              ))}

            </div>

            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 block">Medical Record Text</label>
              <textarea
                rows={7}
                value={recordText}
                onChange={(e) => setRecordText(e.target.value)}
                placeholder="Paste lab reports, doctor discharge summaries, or clinical progress notes here..."
                className="w-full rounded-xl border border-border bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="record-language" className="mb-1.5 block text-sm font-semibold text-text-primary">Explain in</label>
              <select id="record-language" value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)} className="min-h-12 w-full rounded-xl border border-border bg-white px-3 text-sm focus:ring-2 focus:ring-primary">
                {['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Spanish', 'French'].map((language) => <option key={language}>{language}</option>)}
              </select>
            </div>

            <Button
              onClick={handleAnalyze}
              isLoading={isAnalyzing}
              disabled={!recordText.trim()}
              className="w-full mt-4"
            >
              {isAnalyzing ? "Processing Clinical NLP..." : <><Sparkles className="w-4 h-4 mr-2" /> Analyze Medical Record</>}
            </Button>
          </Card>

          {/* AI Medical Disclaimer */}
          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed">
              <strong>Medical Disclaimer:</strong> This NLP analysis provides informational guidance to help organize clinical details before your consultation. It does not provide medical diagnosis or replace evaluation by a qualified doctor.
            </p>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2 space-y-6">
          {analysis ? (
            <>
              {/* Executive Summary */}
              <Card className="p-6 border-l-4 border-l-primary">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-text-primary flex items-center">
                    <Activity className="w-5 h-5 text-primary mr-2" /> Clinical summary
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    analysis.urgency === 'Red' ? 'bg-danger/20 text-danger' :
                    analysis.urgency === 'Orange' ? 'bg-amber-500/20 text-amber-600' :
                    analysis.urgency === 'Yellow' ? 'bg-warning/20 text-amber-700' :
                    'bg-success/20 text-success'
                  }`}>
                    Triage Status: {analysis.urgency}
                  </span>
                </div>
                <p className="text-text-primary text-sm leading-relaxed">{analysis.summary}</p>
              </Card>

              <Card className="p-6 border-l-4 border-l-info bg-info/5">
                <h3 className="text-lg font-bold text-text-primary flex items-center"><Languages className="w-5 h-5 text-info mr-2" /> In everyday language</h3>
                <p className="mt-3 text-sm leading-7 text-text-primary">{analysis.plainLanguageSummary}</p>
                {analysis.translatedSummary && targetLanguage !== 'English' && <div className="mt-4 border-t border-info/15 pt-4"><p className="text-xs font-bold uppercase tracking-wider text-info">{targetLanguage}</p><p className="mt-2 text-sm leading-7 text-text-primary">{analysis.translatedSummary}</p></div>}
              </Card>

              {/* Key Clinical Findings & Recommended Specialties */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h4 className="font-bold text-text-primary mb-3 flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-success mr-2" /> Extracted Clinical Findings
                  </h4>
                  <ul className="space-y-2">
                    {analysis.keyFindings.map((finding, idx) => (
                      <li key={idx} className="text-xs text-text-secondary flex items-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 mr-2 shrink-0"></span>
                        {finding}
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-6">
                  <h4 className="font-bold text-text-primary mb-3 flex items-center text-sm">
                    <Stethoscope className="w-4 h-4 text-info mr-2" /> Recommended Departments
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.recommendedSpecialties.map((spec, idx) => (
                      <span key={idx} className="px-3 py-1.5 bg-info/10 text-info border border-info/20 rounded-xl text-xs font-medium">
                        {spec}
                      </span>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Pre-Appointment Guidance */}
              <Card className="p-6">
                <h4 className="font-bold text-text-primary mb-3 flex items-center text-sm">
                  <AlertCircle className="w-4 h-4 text-amber-500 mr-2" /> Pre-Appointment Action Items
                </h4>
                <div className="space-y-3">
                  {analysis.patientAdvice.map((advice, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-border rounded-xl flex items-start space-x-3">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-text-primary leading-normal">{advice}</p>
                    </div>
                  ))}
                </div>
              </Card>
              <p className="rounded-xl border border-warning/20 bg-warning/5 p-4 text-xs leading-5 text-text-secondary">{analysis.disclaimer}</p>
            </>
          ) : (
            <Card className="p-12 text-center flex flex-col items-center justify-center min-h-100">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">No Analysis Generated Yet</h3>
              <p className="text-text-secondary text-sm max-w-md">
                Select a sample record or paste your medical text on the left, then click "Analyze Medical Record" to generate a clinical NLP breakdown.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
