import { useAppStore } from '../../store';
import { Settings2, Moon, Sun, Type } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Button } from './Button';

export const AccessibilityWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { fontSize, setFontSize, highContrast, setHighContrast } = useAppStore();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const savedSize = localStorage.getItem('medplus-font-size');
    const savedContrast = localStorage.getItem('medplus-high-contrast');
    if (savedSize === 'normal' || savedSize === 'large' || savedSize === 'xlarge') setFontSize(savedSize);
    if (savedContrast === 'true') setHighContrast(true);
  }, [setFontSize, setHighContrast]);

  useEffect(() => {
    const root = document.documentElement;
    if (fontSize === 'xlarge') {
      root.style.fontSize = '120%';
    } else if (fontSize === 'large') {
      root.style.fontSize = '110%';
    } else {
      root.style.fontSize = '100%';
    }

    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
    localStorage.setItem('medplus-font-size', fontSize);
    localStorage.setItem('medplus-high-contrast', String(highContrast));
  }, [fontSize, highContrast]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-text-secondary hover:text-primary transition-colors flex items-center justify-center rounded-full hover:bg-slate-100"
        aria-label="Accessibility Settings"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Accessibility Settings"
      >
        <Settings2 className="w-5 h-5" />
      </button>

        {isOpen && (
          <div
            className="absolute right-0 top-full mt-2 bg-white p-4 rounded-xl shadow-xl border border-border w-64 z-50"
            role="dialog"
            aria-label="Accessibility preferences"
          >
            <div className="flex items-center mb-4">
              <Type className="w-5 h-5 mr-2 text-primary" />
              <h3 className="font-bold text-text-primary">Accessibility</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">Text Size</p>
                <div className="flex gap-2">
                  <Button 
                    variant={fontSize === 'normal' ? 'primary' : 'outline'} 
                    size="sm" 
                    className="flex-1"
                    onClick={() => setFontSize('normal')}
                  >
                    A
                  </Button>
                  <Button 
                    variant={fontSize === 'large' ? 'primary' : 'outline'} 
                    size="sm" 
                    className="flex-1 text-lg"
                    onClick={() => setFontSize('large')}
                  >
                    A
                  </Button>
                  <Button 
                    variant={fontSize === 'xlarge' ? 'primary' : 'outline'} 
                    size="sm" 
                    className="flex-1 text-xl"
                    onClick={() => setFontSize('xlarge')}
                  >
                    A
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">Contrast</p>
                <Button 
                  variant={highContrast ? 'primary' : 'outline'} 
                  className="w-full flex justify-between items-center"
                  onClick={() => setHighContrast(!highContrast)}
                >
                  High Contrast
                  {highContrast ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};
