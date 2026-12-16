import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { BackButton } from '../../components/ui/BackButton';
import { MapPin, Phone, Clock, Globe2 } from 'lucide-react';
import hospitalData from '../../data/hospitalDetails.json';

export const Contact = () => {
  return (
    <div className="py-12 bg-slate-50 min-h-screen relative overflow-hidden">
      {/* Background Globe Fade */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-info/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute -bottom-20 -left-20 text-info/5 pointer-events-none">
        <Globe2 className="w-125 h-125" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <BackButton />

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold font-heading text-text-primary mb-4">Contact Us</h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Med+ connects patients with a comprehensive network of hospitals. Reach out to our platform support, partner hospitals, or emergency services.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 flex items-start">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0 mr-4">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-text-primary mb-1">Our Location</h3>
                <p className="text-sm text-text-secondary mb-2">
                  {hospitalData.address.street}<br/>
                  {hospitalData.address.city}, {hospitalData.address.state} {hospitalData.address.zip}
                </p>
                <a href={hospitalData.address.gmapsLink} target="_blank" rel="noreferrer" className="text-sm text-primary font-medium hover:underline">
                  Get Directions &rarr;
                </a>
              </div>
            </Card>

            <Card className="p-6 flex items-start">
              <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center text-success shrink-0 mr-4">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-text-primary mb-1">Phone Numbers</h3>
                <p className="text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">General:</span> {hospitalData.contact.phone}<br/>
                  <span className="font-medium text-danger">Emergency:</span> {hospitalData.contact.emergencyPhone}
                </p>
              </div>
            </Card>

            <Card className="p-6 flex items-start">
              <div className="w-12 h-12 bg-info/10 rounded-xl flex items-center justify-center text-info shrink-0 mr-4">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-text-primary mb-1">Working Hours</h3>
                <p className="text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">OPD:</span> {hospitalData.workingHours.opd}<br/>
                  <span className="font-medium text-danger">Emergency:</span> {hospitalData.workingHours.emergency}
                </p>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="p-8">
              <h2 className="text-2xl font-bold font-heading mb-6">Send us a message</h2>
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert('Message sent!'); }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="First Name" placeholder="John" required />
                  <Input label="Last Name" placeholder="Doe" required />
                </div>
                <Input label="Email Address" type="email" placeholder="john@example.com" required />
                <Input label="Phone Number" type="tel" placeholder="(555) 555-5555" />
                
                <div>
                  <label className="text-sm font-medium text-text-primary mb-1.5 block">Your Message</label>
                  <textarea 
                    rows={5}
                    className="w-full rounded-input border border-border bg-white p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    placeholder="How can we help you?"
                    required
                  ></textarea>
                </div>

                <Button type="submit" size="lg" className="w-full md:w-auto">
                  Send Message
                </Button>
              </form>
            </Card>
          </div>

        </div>

      </div>
    </div>
  );
};
