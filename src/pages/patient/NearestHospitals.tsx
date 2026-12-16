import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { MapPin, Navigation, Phone, Clock } from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface Hospital {
  id: string;
  name: string;
  address: string;
  distance: string;
  time?: string;
  hasEmergency?: boolean;
  rating?: number;
  coords: { lat: number, lng: number };
}

export const NearestHospitals = () => {
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'hospitals'));
        if (!querySnapshot.empty) {
          const fetchedHospitals = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Hospital));
          setHospitals(fetchedHospitals);
        }
      } catch (error) {
        console.error("Error fetching hospitals:", error);
      }
    };
    fetchHospitals();
  }, []);

  const requestLocation = () => {
    setLoading(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log(position);
          setLocationEnabled(true);
          setLoading(false);
          // In a real app, calculate actual distances to BRANCHES here using Haversine formula
          // For now, we simulate sorting by closest
          setHospitals((prev) => [...prev].sort(() => Math.random() - 0.5));
        },
        (error) => {
          console.error(error);
          alert('Location access denied. Displaying default branches.');
          setLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col md:flex-row justify-between md:items-center">
        <div>
          <h1 className="text-3xl font-bold font-heading text-text-primary">Nearest Hospitals</h1>
          <p className="text-text-secondary mt-1">Find Med+ branches and clinics closest to you.</p>
        </div>
        {!locationEnabled && (
          <Button onClick={requestLocation} isLoading={loading} className="mt-4 md:mt-0">
            <Navigation className="w-4 h-4 mr-2" /> Share Location
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Map Placeholder */}
        <Card className="p-0 overflow-hidden min-h-100 bg-slate-100 flex flex-col items-center justify-center relative">
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3308.90125488042!2d2.1171745329910094!3d41.381082287349486!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12a498f576297baf%3A0x44f65330fe1b04b9!2sSpotify%20Camp%20Nou!5e1!3m2!1sen!2sin!4v1784183351455!5m2!1sen!2sin" 
            width="100%" 
            height="100%" 
            style={{border: 0, position: 'absolute', top: 0, left: 0}} 
            allowFullScreen={false} 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </Card>

        <div className="space-y-4 max-h-100 overflow-y-auto pr-2">
          {hospitals.map((hospital, index) => (
            <Card key={hospital.id} hoverable className={`p-4 ${index === 0 && locationEnabled ? 'border-primary ring-1 ring-primary/20' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-xl font-bold text-text-primary">{hospital.name}</h3>
                  <p className="text-sm text-text-secondary">{hospital.hasEmergency ? 'Emergency Services Available' : 'General Practice'}</p>
                </div>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold">
                  {hospital.distance}
                </span>
              </div>
              <p className="text-sm text-text-secondary flex items-start mb-3">
                <MapPin className="w-4 h-4 mr-1 mt-0.5 shrink-0" />
                {hospital.address}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-slate-100 text-text-secondary text-xs font-medium px-2 py-1 rounded flex items-center">
                  <Navigation className="w-3 h-3 mr-1" /> {locationEnabled ? hospital.distance : '--- km'}
                </span>
                <span className="bg-slate-100 text-text-secondary text-xs font-medium px-2 py-1 rounded flex items-center">
                  <Clock className="w-3 h-3 mr-1" /> {locationEnabled ? hospital.time : '-- mins'}
                </span>
                <span className="bg-info/10 text-info text-xs font-medium px-2 py-1 rounded">
                  {hospital.hasEmergency ? 'Trauma Center' : 'General'}
                </span>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 text-sm py-1.5 h-auto">
                  <Navigation className="w-4 h-4 mr-1" /> Directions
                </Button>
                <Button className="flex-1 text-sm py-1.5 h-auto">
                  <Phone className="w-4 h-4 mr-1" /> Call
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
