'use client';

import { Link } from '@/i18n/routing';

const categoryKeys = ['urgentCare', 'therapy', 'primaryCare', 'diagnostics'] as const;

type CategoryKey = (typeof categoryKeys)[number];

const categoryItems: Record<CategoryKey, string[]> = {
  urgentCare: [
    'Cold & flu',
    'COVID',
    'Sinus infections',
    'Ear infections',
    'UTIs',
    'Yeast infections',
    'STD treatment',
    'Strep throat',
    'Pink eye',
  ],
  therapy: [
    'Anxiety',
    'Depression',
    'Stress',
    'Grief & loss',
    'Postpartum',
    'PTSD',
    'Couples therapy',
    'Youth mental health',
  ],
  primaryCare: [
    'Chronic disease management',
    'Mental Health',
    'Annual checkups',
    'High blood pressure',
    'Cold, flu, and infections',
    'Prescription refills',
    'Preventive care',
  ],
  diagnostics: [
    'Remote Diagnostics',
    'Lab Results',
    'Medical Imaging',
    'Health Monitoring',
    'Vital Signs Analysis',
    'Disease Screening',
    'Follow-up Consultations',
  ],
};

const categoryHrefs: Record<CategoryKey, string> = {
  urgentCare: '/doctors?specialty=urgent',
  therapy: '/doctors?specialty=therapy',
  primaryCare: '/doctors?specialty=primary',
  diagnostics: '/consultation/new',
};

const categoryTitles: Record<CategoryKey, string> = {
  urgentCare: 'Urgent care',
  therapy: 'Therapy',
  primaryCare: 'Primary care',
  diagnostics: 'Remote Diagnostics',
};

const categoryLinks: Record<CategoryKey, string> = {
  urgentCare: 'See urgent care services',
  therapy: 'See therapy services',
  primaryCare: 'See primary care services',
  diagnostics: 'See diagnostic services',
};

export function CareServicesSection() {
  return (
    <section className="py-10 md:py-14 bg-white">
      <div className="container px-4 mx-auto max-w-7xl">
        <p className="text-center text-sm md:text-base text-gray-800 font-light leading-relaxed mb-8 md:mb-10 max-w-2xl mx-auto">
          Quality healthcare services available 24/7. Connect with verified doctors for comprehensive medical care.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5">
          {categoryKeys.map((key) => {
            const showAndMore = key === 'urgentCare' || key === 'diagnostics';

            return (
              <article
                key={key}
                className="flex flex-col rounded-xl bg-[#f2f2f2] p-5 md:p-6 min-h-[420px]"
              >
                <h3 className="text-xl md:text-2xl font-bold mb-4 leading-tight" style={{ color: '#066d8a' }}>
                  {categoryTitles[key]}
                </h3>

                <ul className="flex-1 space-y-2 text-sm text-gray-900 leading-snug">
                  {categoryItems[key].map((item) => (
                    <li key={item}>
                      <Link
                        href={`/doctors?search=${encodeURIComponent(item)}`}
                        className="underline underline-offset-2 decoration-gray-900 hover:decoration-current transition-colors"
                        style={{ color: 'inherit' }}
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                  {showAndMore && (
                    <li className="text-gray-900 pt-1">and more</li>
                  )}
                </ul>

                <Link
                  href={categoryHrefs[key]}
                  className="mt-5 text-sm font-bold text-gray-900 underline underline-offset-2 transition-colors"
                  style={{ 
                    textDecoration: 'underline',
                  }}
                >
                  {categoryLinks[key]}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
