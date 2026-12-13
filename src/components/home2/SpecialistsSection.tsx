'use client';

import { Link } from '@/i18n/routing';
import { ArrowRight } from 'lucide-react';

interface Specialist {
  name: string;
  specialty: string;
  href: string;
}

export function SpecialistsSection() {
  const specialists: Specialist[] = [
    { name: 'Dr. M. Khalid', specialty: 'Cardiology', href: '/doctors' },
    { name: 'Dr. F. Hassan', specialty: 'Pediatrics', href: '/doctors' },
    { name: 'Dr. O. Abdullah', specialty: 'Orthopedics', href: '/doctors' },
    { name: 'Dr. L. Salem', specialty: 'Dermatology', href: '/doctors' },
  ];

  return (
    <section className="py-12 md:py-16" style={{ backgroundColor: '#e6e6e6' }}>
      <div className="container px-4 mx-auto max-w-7xl">
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2 md:mb-3 text-gray-900">
            Featured Specialists
          </h2>
          <p className="text-sm md:text-base text-gray-700 max-w-2xl mx-auto px-4">
            Connect with verified medical professionals across various specialties
          </p>
        </div>

        {/* Doctor Avatar List */}
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 max-w-4xl mx-auto mb-8 md:mb-10">
          {specialists.map((specialist) => (
            <Link key={specialist.name} href={specialist.href} className="group text-center">
              <div className="w-28 h-28 md:w-32 md:h-32 mx-auto mb-3 md:mb-4 rounded-full overflow-hidden border-4 border-white shadow-lg group-hover:shadow-2xl transition-all duration-300 group-hover:scale-110" 
                style={{ 
                  background: 'linear-gradient(135deg, #066d8a 0%, #055577 100%)',
                  boxShadow: '0 4px 12px rgba(6, 109, 138, 0.3)'
                }}>
                <div className="w-full h-full flex items-center justify-center text-white">
                  <div className="text-center">
                    <div className="text-3xl md:text-4xl font-bold mb-1">
                      {specialist.name.charAt(4)}
                    </div>
                    <div className="text-xs opacity-90">{specialist.specialty.slice(0,3)}</div>
                  </div>
                </div>
              </div>
              <h3 className="text-sm md:text-base font-bold text-gray-900 mb-1">{specialist.name}</h3>
              <p className="text-xs md:text-sm text-gray-600">{specialist.specialty}</p>
            </Link>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="text-center px-4 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link href="/consultation/new">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base rounded-full font-semibold transition-colors flex items-center gap-2"
              style={{ backgroundColor: '#066d8a' }}
            >
              Request Consultation
              <ArrowRight className="h-4 md:h-5 w-4 md:w-5" />
            </button>
          </Link>
          <Link href="/doctors">
            <button className="border border-gray-400 text-gray-900 hover:bg-white px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base rounded-full font-semibold transition-colors">
              View All Doctors
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
