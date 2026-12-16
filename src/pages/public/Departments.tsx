import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ArrowRight, Activity, Heart, Brain, Bone, Baby, Eye, Stethoscope, Microscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const iconMap: Record<string, any> = {
  Activity,
  Heart,
  Brain,
  Bone,
  Baby,
  Eye,
  Stethoscope,
  Microscope
};

const DEFAULT_DEPARTMENTS = [
  { id: 'cardiology', name: 'Cardiology', icon: 'Heart', description: 'Comprehensive care for heart and cardiovascular disorders, offering advanced diagnostic imaging and interventions.' },
  { id: 'neurology', name: 'Neurology', icon: 'Brain', description: 'Expert diagnosis and treatment for neurological disorders including stroke, epilepsy, and memory issues.' },
  { id: 'orthopedics', name: 'Orthopedics', icon: 'Bone', description: 'Complete musculoskeletal care specializing in joint replacement, sports injury rehab, and spine health.' },
  { id: 'pediatrics', name: 'Pediatrics', icon: 'Baby', description: 'Dedicated pediatric care providing wellness checkups, vaccinations, and specialized child care.' },
  { id: 'dermatology', name: 'Dermatology', icon: 'Eye', description: 'Clinical and cosmetic skin treatments for eczema, acne, psoriasis, and dermatological surgery.' },
  { id: 'oncology', name: 'Oncology', icon: 'Activity', description: 'Multi-disciplinary cancer treatment combining chemotherapy, immunotherapy, and supportive care.' },
  { id: 'emergency', name: 'Emergency Medicine', icon: 'Stethoscope', description: '24/7 rapid response trauma care and critical emergency evaluation.' },
  { id: 'general', name: 'General Medicine', icon: 'Microscope', description: 'Primary healthcare for chronic condition management, routine checkups, and preventive medicine.' }
];

export const Departments = () => {
  const [departments, setDepartments] = useState<any[]>(DEFAULT_DEPARTMENTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'departments'));
        if (!querySnapshot.empty) {
          const fetchedDepartments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setDepartments(fetchedDepartments);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  return (
    <div className="py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold font-heading text-text-primary mb-4">Our Departments</h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Med+ offers specialized care across a wide range of medical fields. Discover our centers of excellence.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-text-secondary">Loading departments...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept) => {
              const Icon = iconMap[dept.icon] || Activity;
              return (
                <Card key={dept.id} hoverable className="flex flex-col h-full">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 bg-primary/10 text-primary`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2">{dept.name}</h3>
                  <p className="text-text-secondary text-sm flex-1 mb-6">{dept.description}</p>
                  
                  <Link to={`/doctors?dept=${dept.id}`} className="mt-auto">
                    <Button variant="ghost" className="w-full justify-between px-0 hover:bg-transparent hover:text-primary">
                      View Doctors <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
