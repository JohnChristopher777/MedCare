import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Activity, Brain, Server, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface ClassMetrics { precision: number; recall: number; 'f1-score': number }
interface NlpMetrics {
  total_records: number;
  training_records: number;
  testing_records: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  report: Record<string, ClassMetrics>;
}

const NLP_API_URL = (import.meta.env.VITE_NLP_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export const NLPAnalytics = () => {
  const [metrics, setMetrics] = useState<NlpMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${NLP_API_URL}/api/metrics`);
      if (!response.ok) throw new Error('Failed to fetch metrics from NLP API');
      const data = await response.json();
      setMetrics(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Error connecting to NLP Engine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">NLP Healthcare Record Analysis</h1>
          <p className="text-text-secondary mt-1">Machine Learning model performance and operational metrics.</p>
        </div>
        <Button variant="outline" onClick={fetchMetrics} isLoading={loading}>Refresh Metrics</Button>
      </div>

      {error ? (
        <Card className="bg-danger/5 border-danger/20 p-6 text-center">
          <Server className="w-12 h-12 text-danger mx-auto mb-4" />
          <h3 className="text-lg font-bold text-danger mb-2">Routing classifier unavailable</h3>
          <p className="text-text-secondary mb-4">Could not connect to the configured NLP service at {NLP_API_URL}.</p>
          <div className="bg-white/50 p-4 rounded text-left text-sm font-mono text-text-secondary border border-error/20 inline-block">
            cd nlp_engine<br/>
            pip install -r requirements.txt<br/>
            python app.py
          </div>
        </Card>
      ) : loading ? (
        <div className="flex justify-center items-center h-64">
          <Activity className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : metrics ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="flex flex-col p-6">
              <span className="text-sm font-medium text-text-secondary mb-2">Total Dataset Records</span>
              <div className="flex items-end justify-between mt-auto">
                <span className="text-3xl font-bold text-text-primary">{metrics.total_records}</span>
                <Server className="w-5 h-5 text-primary opacity-50" />
              </div>
            </Card>
            <Card className="flex flex-col p-6">
              <span className="text-sm font-medium text-text-secondary mb-2">Training Records</span>
              <div className="flex items-end justify-between mt-auto">
                <span className="text-3xl font-bold text-text-primary">{metrics.training_records}</span>
                <Brain className="w-5 h-5 text-secondary opacity-50" />
              </div>
            </Card>
            <Card className="flex flex-col p-6">
              <span className="text-sm font-medium text-text-secondary mb-2">Testing Records</span>
              <div className="flex items-end justify-between mt-auto">
                <span className="text-3xl font-bold text-text-primary">{metrics.testing_records}</span>
                <CheckCircle className="w-5 h-5 text-success opacity-50" />
              </div>
            </Card>
            <Card className="flex flex-col p-6">
              <span className="text-sm font-medium text-text-secondary mb-2">Classifier Status</span>
              <div className="flex items-end justify-between mt-auto">
                <span className="text-2xl font-bold text-success">Ready</span>
                <Clock className="w-5 h-5 text-warning opacity-50" />
              </div>
            </Card>
          </div>

          <h2 className="text-xl font-bold text-text-primary mt-8 mb-4">Model Performance (Evaluation)</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-text-primary">Accuracy</span>
                    <span className="font-bold text-primary">{metrics.accuracy}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${metrics.accuracy}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-text-primary">Precision</span>
                    <span className="font-bold text-secondary">{metrics.precision}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-secondary h-2.5 rounded-full" style={{ width: `${metrics.precision}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-text-primary">Recall</span>
                    <span className="font-bold text-warning">{metrics.recall}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-warning h-2.5 rounded-full" style={{ width: `${metrics.recall}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-text-primary">F1 Score</span>
                    <span className="font-bold text-success">{metrics.f1_score}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-success h-2.5 rounded-full" style={{ width: `${metrics.f1_score}%` }}></div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-text-primary mb-4">Classification Report</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-text-secondary uppercase bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-lg">Department</th>
                      <th className="px-4 py-3">Precision</th>
                      <th className="px-4 py-3">Recall</th>
                      <th className="px-4 py-3 rounded-tr-lg">F1-Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.report && Object.keys(metrics.report)
                      .filter(key => !['accuracy', 'macro avg', 'weighted avg'].includes(key))
                      .map((dept) => (
                      <tr key={dept} className="border-b border-border last:border-0 hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-text-primary">{dept}</td>
                        <td className="px-4 py-3">{(metrics.report[dept]?.precision * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3">{(metrics.report[dept]?.recall * 100).toFixed(1)}%</td>
                        <td className="px-4 py-3">{(metrics.report[dept]?.['f1-score'] * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
};
