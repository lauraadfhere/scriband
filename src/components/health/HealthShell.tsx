'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Link, localizeHref } from '@/i18n/routing';
import { Home2LanguageSwitcher } from '@/components/layout/Home2LanguageSwitcher';
import { medicalT, type MedicalKey } from '@/i18n/medical';
import {
	clearMedicalSession,
	dashboardPath,
	readMedicalSession,
	type MedicalSession,
} from '@/lib/medical-api';

const NAV: { href: string; label: MedicalKey }[] = [
	{ href: '/doctors', label: 'findDoctors' },
	{ href: '/cases/new', label: 'submitCase' },
	{ href: '/consultation/new', label: 'requestConsultation' },
	{ href: '/records', label: 'healthRecords' },
	{ href: '/appointments', label: 'appointments' },
	{ href: '/assistant', label: 'assistant' },
	{ href: '/global-care', label: 'globalCare' },
];

export function useMedicalSession() {
	const [session, setSession] = useState<MedicalSession | null>(null);
	const [ready, setReady] = useState(false);
	useEffect(() => {
		setSession(readMedicalSession());
		setReady(true);
		const onStorage = () => setSession(readMedicalSession());
		window.addEventListener('storage', onStorage);
		return () => window.removeEventListener('storage', onStorage);
	}, []);
	return { session, ready, setSession };
}

export function useLocale(): string {
	if (typeof window === 'undefined') return 'en';
	return window.location.pathname.split('/').filter(Boolean)[0] || 'en';
}

export function HealthShell({
	title,
	eyebrow,
	children,
}: {
	title: string;
	eyebrow?: string;
	children: React.ReactNode;
}) {
	const { session, ready } = useMedicalSession();
	const locale = useLocale();

	function logout() {
		clearMedicalSession();
		window.location.reload();
	}

	return (
		<div className="admin-shell min-h-screen bg-gray-50">
			<header className="sticky top-0 z-40 w-full bg-black text-white">
				<div className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
					<BrandLogo href="/" variant="dark" text="Scriband" fontSize={30} fontWeight={700} priority />
					<nav
						className="admin-header-nav order-3 flex w-full items-center gap-2 overflow-x-auto sm:order-none sm:w-auto"
						aria-label="Health"
					>
						{NAV.map((item) => (
							<Link key={item.href} href={item.href} className="admin-nav-link whitespace-nowrap text-sm">
								{medicalT(locale, item.label)}
							</Link>
						))}
					</nav>
					<div className="ml-auto flex items-center gap-3">
						<Home2LanguageSwitcher />
						{ready && session ? (
							<>
								<Link href={dashboardPath(session.user.role)} className="admin-view-blog text-sm">
									{medicalT(locale, 'patientPortal')}
								</Link>
								<button type="button" onClick={logout} className="text-sm text-white/70 hover:text-white">
									{medicalT(locale, 'signOut')}
								</button>
							</>
						) : (
							<>
								<Link href="/login" className="text-sm text-white/80 hover:text-white">
									{medicalT(locale, 'signIn')}
								</Link>
								<Link
									href="/join"
									className="rounded-full border border-white px-3 py-1 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-gray-900 sm:px-4 sm:py-1.5 sm:text-sm"
								>
									{medicalT(locale, 'join')}
								</Link>
							</>
						)}
					</div>
				</div>
			</header>

			<main className="admin-main space-y-5">
				<div>
					{eyebrow && (
						<p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">{eyebrow}</p>
					)}
					<h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">{title}</h1>
				</div>
				{children}
			</main>

			<footer className="mt-10 border-t border-gray-200 bg-black py-6 text-center text-sm text-white/70">
				<p>Scriband Health — {medicalT(locale, 'healthSite')}</p>
			</footer>
		</div>
	);
}

export function Loading() {
	return (
		<div className="grid min-h-64 place-items-center">
			<Loader2 className="h-7 w-7 animate-spin text-teal-700" />
		</div>
	);
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'error'; children: React.ReactNode }) {
	const styles =
		tone === 'error'
			? 'border-red-200 bg-red-50 text-red-800'
			: tone === 'warn'
				? 'border-amber-200 bg-amber-50 text-amber-900'
				: 'border-teal-200 bg-teal-50 text-teal-900';
	return <div className={`border px-4 py-3 text-sm ${styles}`}>{children}</div>;
}

export function EmergencyNotice({ locale }: { locale: string }) {
	return (
		<p className="border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
			{medicalT(locale, 'emergencyNotice')}
		</p>
	);
}
