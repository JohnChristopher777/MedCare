import { useState, useRef } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { analyzePrescription } from '../../services/aiService';
import type { PrescriptionAnalysis } from '../../services/aiService';
import { Camera, Upload, Activity, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export const ScanPrescription = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<PrescriptionAnalysis | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    
    setIsAnalyzing(true);
    try {
      const data = await analyzePrescription(imageFile);
      setResults(data);
      toast.success("Prescription scanned successfully!");
    } catch (err) {
      console.error("Prescription analysis failed", err);
      setResults(null);
      toast.error(err instanceof Error ? err.message : 'The prescription could not be read. Please try a clearer image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">AI Prescription Scanner</h1>
          <p className="text-text-secondary mt-1">Upload a photo of your prescription to extract medicines instantly.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center"><Camera className="mr-2" /> Upload Prescription</h2>
          
          <div 
            className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 transition-colors h-64"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="Prescription preview" className="h-full object-contain" />
            ) : (
              <>
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8" />
                </div>
                <p className="font-medium text-text-primary mb-1">Click to upload image</p>
                <p className="text-sm text-text-secondary">PNG, JPG up to 10MB</p>
              </>
            )}
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          
          <div className="mt-6 flex justify-end">
            <Button 
              onClick={handleAnalyze} 
              disabled={!imageFile || isAnalyzing}
              isLoading={isAnalyzing}
              className="w-full"
            >
              <Activity className="w-4 h-4 mr-2" />
              Analyze with Med+ AI
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center"><FileText className="mr-2" /> Extraction Results</h2>
          
          {!results && !isAnalyzing && (
            <div className="h-64 flex items-center justify-center text-text-secondary text-center bg-slate-50 rounded-xl">
              Upload and analyze a prescription to see the extracted medicines and details here.
            </div>
          )}

          {isAnalyzing && (
            <div className="h-64 flex flex-col items-center justify-center text-primary text-center">
              <Activity className="w-12 h-12 animate-pulse mb-4" />
              <p className="font-medium">AI is reading your prescription...</p>
            </div>
          )}

          {results && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-info/10 p-4 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">Prescribed By</p>
                <p className="font-bold text-lg">{results.doctorName || 'Not clearly readable'}</p>
                <p className="text-sm text-text-secondary mt-1">Date: {results.date || 'Not clearly readable'}</p>
              </div>
              {results.confidenceNotes?.length > 0 && <div className="rounded-xl border border-warning/20 bg-warning/5 p-4"><p className="text-sm font-bold text-warning">Please verify</p><ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-text-secondary">{results.confidenceNotes.map((note: string) => <li key={note}>{note}</li>)}</ul></div>}
              <p className="text-xs leading-5 text-text-secondary">{results.disclaimer}</p>

              <div>
                <h3 className="font-bold mb-3 border-b border-border pb-2">Medicines Found</h3>
                <div className="space-y-3">
                  {results.medicines?.map((med, idx) => (
                    <div key={idx} className="bg-white border border-border p-3 rounded-lg shadow-sm">
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-bold text-primary">{med.name}</p>
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded">{med.dose}</span>
                      </div>
                      <p className="text-sm text-text-secondary mb-2">{med.frequency}</p>
                      {med.warnings && (
                        <p className="text-xs text-warning bg-warning/10 p-2 rounded">
                          <strong>Note:</strong> {med.warnings}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
