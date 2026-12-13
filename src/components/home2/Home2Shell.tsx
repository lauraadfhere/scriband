'use client';

import { useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Link, useRouter } from '@/i18n/routing';
import { AccountControl } from '@/components/auth/AccountControl';
import { Home2LanguageSwitcher } from '@/components/layout/Home2LanguageSwitcher';
import { medicalT } from '@/i18n/medical';
import { t as uiT, type UiKey } from '@/i18n/ui';

const TRANSLATIONS = {
  en: {
    nav: { home: 'Home', requestConsultation: 'Request Consultation', findDoctors: 'Find Doctors', medicalRecords: 'Medical Records', about: 'About', contact: 'Contact' },
    hero: { 
      titlePrefix: 'Healthcare Expertise, ',
      titleHighlight: 'Anywhere. Anytime.',
      subtitle: 'Submit your medical documents, connect with verified doctors, and receive professional medical guidance remotely without the need for physical visits.' 
    },
    cta: { submitCase: 'Submit Case', requestConsultation: 'Request Consultation' },
    header: { join: 'Join' },
    menu: [
      { title: 'Find a Doctor', desc: 'Search doctors by specialty, language, country' },
      { title: 'Submit Medical Case', desc: 'Upload documents and describe the medical problem' },
      { title: 'Request Consultation', desc: 'Start a remote consultation request' },
      { title: 'Medical Records', desc: 'Access uploaded reports, prescriptions, and case history' },
      { title: 'Appointments', desc: 'View upcoming and previous consultations' },
      { title: 'AI Health Assistant', desc: 'Initial guidance and help navigating the platform' },
      { title: 'Privacy & Security', desc: 'Explain document protection and privacy' },
      { title: 'Global Care', desc: 'Access healthcare professionals internationally' },
    ],
    footer: {
      tagline: 'Remote patient diagnosis and healthcare at your fingertips.',
      copyright: 'Copyright. All rights reserved 2026',
      platform: 'Platform', company: 'Company', legal: 'Legal',
      services: 'Services', policies: 'Policies', privacy: 'Privacy & Security',
      terms: 'Terms of Service', cookies: 'Cookie Policy', dataProtection: 'Data Protection',
      blog: 'Blog', signIn: 'Sign In', myCases: 'My Cases',
      emergency: 'Not for emergencies — call your local emergency number immediately.',
    }
  },
  ar: {
    nav: { home: 'الرئيسية', requestConsultation: 'طلب استشارة', findDoctors: 'البحث عن أطباء', medicalRecords: 'السجلات الطبية', about: 'حول', contact: 'اتصل بنا' },
    hero: { 
      titlePrefix: 'خبرة طبية، ',
      titleHighlight: 'في أي مكان. في أي وقت.',
      subtitle: 'قم بتحميل مستنداتك الطبية، واتصل بأطباء محققين، واحصل على إرشادات طبية احترافية عن بعد بدون الحاجة للزيارات الشخصية.' 
    },
    cta: { submitCase: 'تقديم الحالة', requestConsultation: 'طلب استشارة' },
    header: { join: 'انضم' },
    menu: [
      { title: 'البحث عن طبيب', desc: 'ابحث عن أطباء حسب التخصص واللغة والبلد' },
      { title: 'تقديم حالة طبية', desc: 'حمّل المستندات وصف المشكلة الطبية' },
      { title: 'طلب استشارة', desc: 'ابدأ طلب استشارة عن بعد' },
      { title: 'السجلات الطبية', desc: 'اطلع على التقارير والوصفات وسجل الحالات' },
      { title: 'المواعيد', desc: 'عرض الاستشارات القادمة والسابقة' },
      { title: 'المساعد الصحي الذكي', desc: 'إرشادات أولية ومساعدة في التنقل' },
      { title: 'الخصوصية والأمان', desc: 'حماية المستندات والخصوصية' },
      { title: 'الرعاية العالمية', desc: 'الوصول إلى متخصصين دوليًا' },
    ],
    footer: {
      tagline: 'التشخيص الطبي عن بعد والرعاية الصحية في متناول يديك.',
      copyright: 'حقوق النشر. جميع الحقوق محفوظة 2026',
      platform: 'المنصة', company: 'الشركة', legal: 'قانوني',
      services: 'الخدمات', policies: 'السياسات', privacy: 'الخصوصية والأمان',
      terms: 'شروط الخدمة', cookies: 'سياسة ملفات تعريف الارتباط', dataProtection: 'حماية البيانات',
      blog: 'المدونة', signIn: 'تسجيل الدخول', myCases: 'حالاتي',
      emergency: 'ليس لحالات الطوارئ — اتصل برقم الطوارئ المحلي فورًا.',
    }
  },
  fr: {
    nav: { home: 'Accueil', requestConsultation: 'Demander une Consultation', findDoctors: 'Trouver des Médecins', medicalRecords: 'Dossiers Médicaux', about: 'À Propos', contact: 'Contact' },
    hero: { 
      titlePrefix: 'Expertise Médicale, ',
      titleHighlight: 'N\'importe Où. N\'importe Quand.',
      subtitle: 'Soumettez vos documents médicaux, connectez-vous avec des médecins vérifiés et recevez des conseils médicaux professionnels à distance sans besoin de visites en personne.' 
    },
    cta: { submitCase: 'Soumettre un Cas', requestConsultation: 'Demander une Consultation' },
    header: { join: 'Rejoindre' },
    menu: [
      { title: 'Trouver un médecin', desc: 'Rechercher par spécialité, langue, pays' },
      { title: 'Soumettre un cas médical', desc: 'Téléversez des documents et décrivez le problème' },
      { title: 'Demander une consultation', desc: 'Démarrez une demande de consultation à distance' },
      { title: 'Dossiers médicaux', desc: 'Accédez aux rapports, ordonnances et historique' },
      { title: 'Rendez-vous', desc: 'Consultations à venir et passées' },
      { title: 'Assistant santé IA', desc: 'Orientation initiale et aide à la navigation' },
      { title: 'Confidentialité et sécurité', desc: 'Protection des documents et de la vie privée' },
      { title: 'Soins internationaux', desc: 'Accédez à des professionnels à l\'étranger' },
    ],
    footer: {
      tagline: 'Diagnostic de patients à distance et soins de santé à votre portée.',
      copyright: 'Droits d\'auteur. Tous droits réservés 2026',
      platform: 'Plateforme', company: 'Société', legal: 'Mentions légales',
      services: 'Services', policies: 'Politiques', privacy: 'Confidentialité et sécurité',
      terms: 'Conditions d\'utilisation', cookies: 'Politique de cookies', dataProtection: 'Protection des données',
      blog: 'Blog', signIn: 'Se connecter', myCases: 'Mes cas',
      emergency: 'Pas pour les urgences — appelez immédiatement votre numéro d\'urgence local.',
    }
  }
};

const NAV = [
  { href: '/', label: 'nav.home' },
  { href: '/consultation/new', label: 'nav.requestConsultation' },
  { href: '/doctors', label: 'nav.findDoctors' },
  { href: '/records', label: 'nav.medicalRecords' },
  { href: '/about', label: 'nav.about' },
  { href: '/contact', label: 'nav.contact' },
] as const;

/** Healthcare hero header with healthcare branding */
export function Home2Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dotsMenuOpen, setDotsMenuOpen] = useState(false);

  // Detect current locale from pathname
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/en/';
  const localeMatch = pathname.match(/^\/(en|fr|es|de|ru|zh|ja|ar|hi|pt)(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : 'en';
  const t = TRANSLATIONS[locale as keyof typeof TRANSLATIONS] ?? TRANSLATIONS.en;
  const navLabel = (label: string) => {
    const key = label.split('.')[1];
    if (key === 'requestConsultation') return medicalT(locale, 'requestDiagnosis');
    if (key === 'findDoctors') return medicalT(locale, 'findDoctors');
    if (key === 'medicalRecords') return medicalT(locale, 'healthRecords');
    return uiT(locale, `nav.${key}` as UiKey);
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const menuItems = [
    { 
      title: 'Find a Doctor', 
      desc: 'Search doctors by specialty, language, country', 
      href: '/doctors',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    { 
      title: 'Submit Medical Case', 
      desc: 'Upload documents and describe the medical problem', 
      href: '/cases/new',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      title: 'Request Consultation', 
      desc: 'Start a remote consultation request', 
      href: '/consultation/new',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      )
    },
    { 
      title: 'Medical Records', 
      desc: 'Access uploaded reports, prescriptions, and case history', 
      href: '/records',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      title: 'Appointments', 
      desc: 'View upcoming and previous consultations', 
      href: '/appointments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    { 
      title: 'AI Health Assistant', 
      desc: 'Initial guidance and help navigating the platform', 
      href: '/assistant',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    { 
      title: 'Privacy & Security', 
      desc: 'Explain document protection and privacy', 
      href: '/privacy',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
    { 
      title: 'Global Care', 
      desc: 'Access healthcare professionals internationally', 
      href: '/global-care',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
  ];

  return (
    <div
      className="admin-shell home2-shell min-h-screen bg-gray-50"
      style={{ fontFamily: 'var(--font-walby), system-ui, sans-serif' }}
    >
      <style>{`
        @font-face {
          font-family: 'AlphaLyrae';
          src: url('/fonts/AlphaLyrae-Medium.ttf') format('truetype');
          font-weight: 500;
          font-style: normal;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        @keyframes letterCycle {
          0%, 100% { opacity: 0; transform: translateY(10px); }
          10%, 90% { opacity: 1; transform: translateY(0); }
        }

        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes ecgSweep {
          from { stroke-dashoffset: 1000; }
          to { stroke-dashoffset: -140; }
        }

        @keyframes hubPulse {
          0% { transform: scale(1); opacity: 0.55; }
          70% { transform: scale(1.7); opacity: 0; }
          100% { transform: scale(1.7); opacity: 0; }
        }

        @keyframes floatY {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes nodeGlow {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }

        .hero-grid {
          display: grid;
          gap: 2rem;
        }

        .hero-art {
          display: none;
          position: relative;
        }

        @media (min-width: 1024px) {
          .hero-grid {
            grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
            align-items: center;
            gap: 1.5rem;
          }

          .hero-art {
            display: block;
          }
        }

        .hero-art svg {
          display: block;
          width: 100%;
          max-width: 480px;
          height: auto;
          margin-inline-start: auto;
        }

        .hero-art .orbit-rotate {
          transform-origin: 240px 230px;
          animation: orbitSpin 46s linear infinite;
        }

        .hero-art .orbit-rotate-rev {
          transform-origin: 240px 230px;
          animation: orbitSpin 64s linear infinite reverse;
        }

        .hero-art .ecg-sweep {
          stroke-dasharray: 140 860;
          animation: ecgSweep 4.8s linear infinite;
        }

        .hero-art .hub-pulse {
          transform-origin: 240px 230px;
          animation: hubPulse 3.2s ease-out infinite;
        }

        .hero-art .float-dot {
          animation: floatY 5.5s ease-in-out infinite;
        }

        .hero-art .float-dot-slow {
          animation: floatY 7.5s ease-in-out infinite;
        }

        .hero-art .node-breathe {
          animation: nodeGlow 4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-heading,
          .hero-subtitle,
          .hero-highlight,
          .hero-highlight .letter,
          .hero-art .orbit-rotate,
          .hero-art .orbit-rotate-rev,
          .hero-art .ecg-sweep,
          .hero-art .hub-pulse,
          .hero-art .float-dot,
          .hero-art .float-dot-slow,
          .hero-art .node-breathe {
            animation: none !important;
          }
        }

        .hero-heading {
          animation: fadeInUp 0.8s ease-out;
        }

        .hero-subtitle {
          animation: slideInRight 0.8s ease-out 0.2s both;
        }

        .hero-highlight {
          animation: pulse-glow 3s ease-in-out infinite;
          transition: color 0.3s ease;
          display: inline-block;
          position: relative;
        }

        .hero-highlight:hover {
          color: #b8ecf4;
        }

        .hero-highlight .letter {
          display: inline-block;
          animation: letterCycle 3s ease-in-out infinite;
        }

        .hero-highlight .letter:nth-child(1) { animation-delay: 0s; }
        .hero-highlight .letter:nth-child(2) { animation-delay: 0.05s; }
        .hero-highlight .letter:nth-child(3) { animation-delay: 0.1s; }
        .hero-highlight .letter:nth-child(4) { animation-delay: 0.15s; }
        .hero-highlight .letter:nth-child(5) { animation-delay: 0.2s; }
        .hero-highlight .letter:nth-child(6) { animation-delay: 0.25s; }
        .hero-highlight .letter:nth-child(7) { animation-delay: 0.3s; }
        .hero-highlight .letter:nth-child(8) { animation-delay: 0.35s; }
        .hero-highlight .letter:nth-child(9) { animation-delay: 0.4s; }
        .hero-highlight .letter:nth-child(10) { animation-delay: 0.45s; }
        .hero-highlight .letter:nth-child(11) { animation-delay: 0.5s; }
        .hero-highlight .letter:nth-child(12) { animation-delay: 0.55s; }
        .hero-highlight .letter:nth-child(13) { animation-delay: 0.6s; }
        .hero-highlight .letter:nth-child(14) { animation-delay: 0.65s; }
        .hero-highlight .letter:nth-child(15) { animation-delay: 0.7s; }
        .hero-highlight .letter:nth-child(16) { animation-delay: 0.75s; }
        .hero-highlight .letter:nth-child(17) { animation-delay: 0.8s; }
        .hero-highlight .letter:nth-child(18) { animation-delay: 0.85s; }

        .dots-dropdown {
          position: relative;
        }

        .dots-button {
          background: none;
          border: none;
          padding: 0.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.3s ease;
        }

        .dots-button:hover {
          opacity: 0.7;
        }

        .dots-button img {
          width: 24px;
          height: 24px;
          filter: brightness(0) invert(1);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 0.5rem);
          inset-inline-end: 0;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          min-width: 280px;
          z-index: 100;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all 0.3s ease;
        }

        .dropdown-menu.show {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .dropdown-item {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #f0f0f0;
          transition: background 0.2s ease;
        }

        .dropdown-item:last-child {
          border-bottom: none;
        }

        .dropdown-item:hover {
          background: #f8f8f8;
        }

        .dropdown-item a {
          display: block;
          color: #333;
          text-decoration: none;
        }

        .dropdown-item-title {
          font-weight: 600;
          font-size: 0.9rem;
          color: #066d8a;
          margin-bottom: 0.15rem;
        }

        .dropdown-item-desc {
          font-size: 0.8rem;
          color: #666;
          line-height: 1.3;
        }

        [dir="rtl"] .dropdown-menu {
          text-align: right;
        }

        [dir="rtl"] .dropdown-item > a > div {
          flex-direction: row-reverse;
        }

        .home2-nav-link {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          font-weight: 600;
          font-size: 0.95rem;
          letter-spacing: 0.3px;
          text-transform: capitalize;
        }

        .home2-nav-link:hover {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
      `}</style>

      <header className="relative z-40 w-full bg-black text-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          {/* Navigation Bar */}
          <div className="flex h-16 items-center gap-4 sm:gap-6">
            <BrandLogo
              href="/"
              variant="dark"
              text="Scriband"
              fontSize={36}
              fontWeight={700}
              priority
            />

            <nav
              className="admin-header-nav hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto md:flex"
              aria-label="Main"
            >
              {NAV.map((item) => {
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className="home2-nav-link text-sm font-medium text-white hover:text-gray-200 transition-colors px-3 py-2"
                  >
                    {navLabel(item.label)}
                  </Link>
                );
              })}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Dots Dropdown Menu */}
              <div className="dots-dropdown">
                <button
                  type="button"
                  onClick={() => setDotsMenuOpen(!dotsMenuOpen)}
                  className="dots-button"
                  aria-label="Menu"
                >
                  <img src="/dots.png" alt="Menu" />
                </button>
                <div className={`dropdown-menu ${dotsMenuOpen ? 'show' : ''}`}>
                  {menuItems.map((item, idx) => {
                    const label = t.menu[idx] ?? TRANSLATIONS.en.menu[idx] ?? item;
                    return (
                    <div key={item.title} className="dropdown-item">
                      <Link href={item.href} onClick={() => setDotsMenuOpen(false)}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                          <div style={{ color: '#066d8a', marginTop: '0.15rem' }}>
                            {item.icon}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="dropdown-item-title">{label.title}</div>
                            <div className="dropdown-item-desc">{label.desc}</div>
                          </div>
                        </div>
                      </Link>
                    </div>
                    );
                  })}
                </div>
              </div>

              <a
                href="https://x.com/scriband"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex p-2 text-white transition-opacity hover:opacity-80"
                aria-label="Follow Scriband on X"
                title="X"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16" fill="currentColor">
                  <path d="M12.163 1.5h2.205l-4.818 5.507L15.5 14.5h-4.938l-3.868-5.054L2.3 14.5H.094l5.152-5.891L.5 1.5h5.063l3.495 4.633L12.163 1.5zm-.774 11.668h1.222L4.764 2.76H3.452l7.937 10.408z" />
                </svg>
              </a>

              <div className="header-search home2-header-search hidden sm:block">
                {searchOpen ? (
                  <>
                    <form onSubmit={handleSearch} className="search-form search-form-inline hidden sm:flex">
                      <input
                        type="search"
                        name="q"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search…"
                        autoComplete="off"
                        className="search-input"
                        autoFocus
                      />
                      <button
                        type="button"
                        className="search-close"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        aria-label="Close search"
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </form>
                    <button
                      type="button"
                      className="search-toggle sm:hidden"
                      onClick={() => setSearchOpen(false)}
                      aria-label="Close search"
                      aria-expanded="true"
                    >
                      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20L16.65 16.65" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="search-toggle"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search"
                    aria-expanded="false"
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <circle cx="11" cy="11" r="7" />
                      <path d="M20 20L16.65 16.65" />
                    </svg>
                  </button>
                )}
              </div>

              <Link
                href="/join"
                className="hidden sm:inline-block home2-subscribe rounded-full border border-white px-3 py-1 text-[13px] font-medium tracking-wide text-white transition-colors hover:bg-white hover:text-gray-900 sm:px-4 sm:py-1.5 sm:text-sm"
              >
                {t.header.join}
              </Link>

              <div className="hidden sm:block">
                <Home2LanguageSwitcher />
              </div>

              <div className="hidden sm:block">
                <AccountControl compact />
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-white hover:text-gray-200 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-black border-t border-gray-800">
            <nav className="px-4 py-4 space-y-2">
              {NAV.map((item) => {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-4 py-3 text-white hover:bg-gray-900 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {navLabel(item.label)}
                  </Link>
                );
              })}
              <div className="border-t border-gray-800 pt-2">
                {menuItems.map((item, idx) => {
                  const label = t.menu[idx] ?? TRANSLATIONS.en.menu[idx] ?? item;
                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="block px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-900 hover:text-white rounded-lg transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {label.title}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </div>
        )}

        {/* Hero Section */}
        <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10">
          <div className="hero-grid">
          <div className="max-w-3xl">
            <h1 
              className="hero-heading mb-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl"
              style={{
                fontFamily: 'AlphaLyrae, serif',
                color: '#4fbad9',
                fontWeight: 500,
              }}
            >
              {t.hero.titlePrefix}
              <span className="hero-highlight" style={{ color: '#7dd3d8' }}>
                {locale === 'ar'
                  ? t.hero.titleHighlight
                  : t.hero.titleHighlight.split('').map((char, i) => (
                      <span key={i} className="letter" style={{ display: 'inline-block' }}>
                        {char}
                      </span>
                    ))}
              </span>
            </h1>
            <p 
              className="hero-subtitle text-lg leading-relaxed text-gray-100 sm:text-xl mb-8"
              style={{
                fontFamily: 'AlphaLyrae, serif',
                fontSize: '1.1rem',
                fontWeight: 500,
              }}
            >
              {t.hero.subtitle}
            </p>

            {/* CTA Links */}
            <div className="hero-subtitle flex flex-col sm:flex-row gap-6 items-start">
              <Link href="/cases/new">
                <span 
                  className="inline-flex items-center text-lg font-bold transition-all duration-300 hover:opacity-80 group"
                  style={{
                    color: '#7dd3d8',
                    textDecoration: 'underline',
                  }}
                >
                  {t.cta.submitCase}
                  <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" 
                    style={{ color: '#7dd3d8', transform: 'rotate(-45deg)' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>

              <Link href="/consultation/new">
                <span 
                  className="inline-flex items-center text-lg font-bold transition-all duration-300 hover:opacity-80 group"
                  style={{
                    color: '#7dd3d8',
                    textDecoration: 'underline',
                  }}
                >
                  {t.cta.requestConsultation}
                  <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" 
                    style={{ color: '#7dd3d8', transform: 'rotate(-45deg)' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>

          {/* Hero art — care network diagram */}
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="0 0 480 460" fill="none" xmlns="http://www.w3.org/2000/svg" role="img">
              <defs>
                <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.32" />
                  <stop offset="55%" stopColor="#0e7490" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#0e7490" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ecgGrad" x1="0" y1="0" x2="480" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#155e75" />
                  <stop offset="0.5" stopColor="#5eead4" />
                  <stop offset="1" stopColor="#155e75" />
                </linearGradient>
                <linearGradient id="crossGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#99f0e6" />
                  <stop offset="1" stopColor="#38b6cf" />
                </linearGradient>
              </defs>

              {/* ambient glow */}
              <circle cx="240" cy="230" r="150" fill="url(#hubGlow)" />

              {/* orbit rings */}
              <circle cx="240" cy="230" r="205" stroke="#0c4a5c" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="2 10" />
              <g className="orbit-rotate">
                <circle cx="240" cy="230" r="186" stroke="#155e75" strokeWidth="1" strokeOpacity="0.55" strokeDasharray="4 14" />
              </g>
              <g className="orbit-rotate-rev">
                <circle cx="240" cy="230" r="96" stroke="#155e75" strokeWidth="1" strokeOpacity="0.6" strokeDasharray="3 9" />
              </g>
              <circle cx="240" cy="230" r="152" stroke="#164e63" strokeWidth="1.2" strokeOpacity="0.7" />

              {/* spokes */}
              <g stroke="#155e75" strokeWidth="1.2" strokeOpacity="0.5">
                <line x1="240" y1="230" x2="240" y2="75" />
                <line x1="240" y1="230" x2="387" y2="182" />
                <line x1="240" y1="230" x2="331" y2="355" />
                <line x1="240" y1="230" x2="149" y2="355" />
                <line x1="240" y1="230" x2="93" y2="182" />
              </g>

              {/* ECG trace — faint base + sweeping pulse */}
              <path d="M0 230 H140 L158 230 L172 178 L186 282 L200 230 H280 L293 213 L306 230 H480" stroke="#155e75" strokeWidth="2" strokeOpacity="0.35" strokeLinecap="round" strokeLinejoin="round" />
              <path className="ecg-sweep" d="M0 230 H140 L158 230 L172 178 L186 282 L200 230 H280 L293 213 L306 230 H480" stroke="url(#ecgGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1000" />

              {/* satellites */}
              {/* heart */}
              <g className="node-breathe">
                <circle cx="240" cy="75" r="34" fill="#03161b" stroke="#1e6d84" strokeWidth="1.5" />
                <path d="M240 88 C229.5 79.5 224.5 74.5 224.5 68.5 C224.5 62.5 228.5 58.5 233.5 58.5 C236.6 58.5 239 60.2 240 62.5 C241 60.2 243.4 58.5 246.5 58.5 C251.5 58.5 255.5 62.5 255.5 68.5 C255.5 74.5 250.5 79.5 240 88 Z" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="2" strokeLinejoin="round" />
              </g>
              {/* globe */}
              <g className="node-breathe" style={{ animationDelay: '0.8s' }}>
                <circle cx="387" cy="182" r="34" fill="#03161b" stroke="#1e6d84" strokeWidth="1.5" />
                <circle cx="387" cy="182" r="13" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="2" />
                <ellipse cx="387" cy="182" rx="5.5" ry="13" stroke="#7dd3d8" strokeWidth="1.6" />
                <line x1="374" y1="182" x2="400" y2="182" stroke="#7dd3d8" strokeWidth="1.6" />
              </g>
              {/* records file */}
              <g className="node-breathe" style={{ animationDelay: '1.6s' }}>
                <circle cx="331" cy="355" r="34" fill="#03161b" stroke="#1e6d84" strokeWidth="1.5" />
                <rect x="322" y="344" width="18" height="23" rx="2.5" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="2" />
                <path d="M336 344 L340 348.5 V344" stroke="#7dd3d8" strokeWidth="1.6" fill="none" />
                <line x1="326" y1="353" x2="336" y2="353" stroke="#7dd3d8" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="326" y1="358" x2="336" y2="358" stroke="#7dd3d8" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="326" y1="363" x2="332" y2="363" stroke="#7dd3d8" strokeWidth="1.6" strokeLinecap="round" />
              </g>
              {/* messages */}
              <g className="node-breathe" style={{ animationDelay: '2.4s' }}>
                <circle cx="149" cy="355" r="34" fill="#03161b" stroke="#1e6d84" strokeWidth="1.5" />
                <rect x="138" y="347" width="22" height="16" rx="6" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="2" />
                <path d="M144 363 L141 369 L151 363" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="1.6" strokeLinejoin="round" />
                <line x1="143" y1="353" x2="155" y2="353" stroke="#7dd3d8" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="143" y1="357" x2="151" y2="357" stroke="#7dd3d8" strokeWidth="1.4" strokeLinecap="round" />
              </g>
              {/* shield */}
              <g className="node-breathe" style={{ animationDelay: '3.2s' }}>
                <circle cx="93" cy="182" r="34" fill="#03161b" stroke="#1e6d84" strokeWidth="1.5" />
                <path d="M93 169 L103 173 V182 C103 189 98.5 194 93 197 C87.5 194 83 189 83 182 V173 Z" fill="#0d3f4c" stroke="#7dd3d8" strokeWidth="2" strokeLinejoin="round" />
                <path d="M88.5 181.5 L92 185 L98.5 178" stroke="#7dd3d8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </g>

              {/* central hub */}
              <circle className="hub-pulse" cx="240" cy="230" r="52" stroke="#2dd4bf" strokeWidth="1.5" fill="none" />
              <circle cx="240" cy="230" r="52" fill="#04191f" stroke="#2dd4bf" strokeWidth="2" strokeOpacity="0.9" />
              <circle cx="240" cy="230" r="44" stroke="#164e63" strokeWidth="1" strokeDasharray="3 6" />
              <rect x="232" y="206" width="16" height="48" rx="5" fill="url(#crossGrad)" />
              <rect x="216" y="222" width="48" height="16" rx="5" fill="url(#crossGrad)" />

              {/* floating accents */}
              <g stroke="#2dd4bf" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55">
                <path className="float-dot" d="M120 108 v10 M115 113 h10" />
                <path className="float-dot-slow" d="M372 288 v9 M367.5 292.5 h9" />
              </g>
              <g fill="#7dd3d8">
                <circle className="float-dot" cx="98" cy="262" r="3" fillOpacity="0.6" />
                <circle className="float-dot-slow" cx="352" cy="98" r="3.5" fillOpacity="0.55" />
                <circle className="float-dot" cx="420" cy="252" r="2.5" fillOpacity="0.5" style={{ animationDelay: '1.2s' }} />
                <circle className="float-dot-slow" cx="180" cy="410" r="3" fillOpacity="0.45" style={{ animationDelay: '0.7s' }} />
                <circle className="float-dot" cx="300" cy="44" r="2.5" fillOpacity="0.5" style={{ animationDelay: '2s' }} />
              </g>
            </svg>
          </div>
          </div>
        </div>

        {searchOpen ? (
          <div className="search-mobile-panel sm:hidden">
            <form onSubmit={handleSearch} className="search-form search-form-mobile">
              <input
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search…"
                autoComplete="off"
                className="search-input"
                autoFocus
              />
              <button
                type="button"
                className="search-close"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                aria-label="Close search"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </form>
          </div>
        ) : null}
      </header>

      <div className="admin-main-wrap flex-1">{children}</div>

      <footer className="home2-footer" style={{ backgroundColor: '#000', padding: '3rem 1.25rem 2rem' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2.5rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div>
            <div style={{ filter: 'brightness(0) invert(1)' }}>
              <BrandLogo href="/" variant="dark" text="Scriband" fontSize={32} fontWeight={700} />
            </div>
            <p className="home2-footer__tagline" style={{ color: '#cccccc', maxWidth: '260px', lineHeight: 1.6 }}>
              {t.footer.tagline}
            </p>
          </div>

          <nav aria-label={t.footer.platform}>
            <h3 style={{ color: '#7dd3d8', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 1rem' }}>
              {t.footer.platform}
            </h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {menuItems.map((item, idx) => (
                <li key={item.href}>
                  <Link href={item.href} style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>
                    {(t.menu[idx] ?? TRANSLATIONS.en.menu[idx] ?? item).title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.footer.company}>
            <h3 style={{ color: '#7dd3d8', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 1rem' }}>
              {t.footer.company}
            </h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <li><Link href="/about" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.nav.about}</Link></li>
              <li><Link href="/services" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.services}</Link></li>
              <li><Link href="/blog" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.blog}</Link></li>
              <li><Link href="/contact" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.nav.contact}</Link></li>
              <li><Link href="/join" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.header.join}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t.footer.legal}>
            <h3 style={{ color: '#7dd3d8', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 1rem' }}>
              {t.footer.legal}
            </h3>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <li><Link href="/policies" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.policies}</Link></li>
              <li><Link href="/privacy" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.privacy}</Link></li>
              <li><Link href="/terms" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.terms}</Link></li>
              <li><Link href="/cookies" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.cookies}</Link></li>
              <li><Link href="/data-protection" style={{ color: '#d1d5db', textDecoration: 'none', fontSize: '0.875rem' }}>{t.footer.dataProtection}</Link></li>
            </ul>
          </nav>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <p className="home2-footer__copy" style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.85rem' }}>
            {t.footer.copyright}
          </p>
          <p style={{ color: '#fca5a5', margin: 0, fontSize: '0.8rem' }}>{t.footer.emergency}</p>
        </div>
      </footer>
    </div>
  );
}
