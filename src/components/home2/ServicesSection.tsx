'use client';

import { Link } from '@/i18n/routing';

export function ServicesSection() {
  const services = [
    { href: '/consultation/new', label: 'Remote Diagnostics' },
    { href: '/doctors', label: 'Find Doctors' },
    { href: '/consultation/new', label: 'Consultations' },
    { href: '/records', label: 'Medical Records' },
    { href: '/assistant', label: 'Mental Health' },
  ];

  return (
    <section
      className="relative py-16 md:py-20 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #066d8a 0%, #055577 50%, #043c5a 100%)'
      }}
    >
      {/* Decorative background shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-br from-white/20 to-blue-300/15 blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-blue-500/20 to-white/15 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl"></div>
      </div>

      <div className="container px-4 mx-auto max-w-6xl relative z-10">
        {/* Service Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5 max-w-5xl mx-auto px-2 mb-10">
          {services.map((service) => (
            <Link key={service.label} href={service.href} className="group">
              <div className="relative bg-white rounded-lg p-6 sm:p-7 text-center shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col items-center justify-center min-h-[130px] sm:min-h-[145px]">
                <h3 className="font-black text-gray-900 text-sm sm:text-base">
                  {service.label}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Link */}
        <div className="text-center">
          <Link href="/services" className="text-white font-bold text-sm hover:text-gray-200 transition-colors flex items-center justify-center gap-1">
            View All Services <span className="text-lg">+</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
