'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ClipboardList, Search } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { Loading, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalRequest, type MedicalSession } from '@/lib/medical-api';

function titleCase(v?: string) {
	return (v || 'Pending').toLowerCase().replace(/(^|_)(\w)/g, (_, s, l) => `${s ? ' ' : ''}${l.toUpperCase()}`);
}

function Inner({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [cases, setCases] = useState<any[] | null>(null);
	const [query, setQuery] = useState('');
	const [error, setError] = useState('');

	useEffect(() => {
		const endpoint = session.user.role === 'DOCTOR' ? 'consultation/requests/doctor' : 'consultation/requests/patient';
		medicalRequest<any[]>(endpoint, session.token)
			.then((result) => setCases(Array.isArray(result) ? result : []))
			.catch((e) => setError(e instanceof Error ? e.message : 'Could not load cases.'));
	}, [session]);

	const visible = useMemo(() => {
		if (!cases) return [];
		const term = query.trim().toLowerCase();
		if (!term) return cases;
		return cases.filter((item) =>
			[item.reason, item.specialization, item.status, item.id, item.doctor?.name, item.patient?.name]
				.filter(Boolean)
				.join(' ')
				.toLowerCase()
				.includes(term),
		);
	}, [cases, query]);

	if (error) return <Notice tone="error">{error}</Notice>;
	if (!cases) return <Loading />;

	return (
		<div className="max-w-4xl space-y-4">
			<div className="flex flex-wrap items-center gap-3">
				<Link href={session.user.role === 'DOCTOR' ? '/consultation/new' : '/cases/new'} className="admin-btn admin-btn-primary inline-flex">
					<ClipboardList className="h-4 w-4" /> {session.user.role === 'DOCTOR' ? medicalT(locale, 'requestConsultation') : medicalT(locale, 'submitCase')}
				</Link>
				{!!cases.length && (
					<label className="relative ms-auto block min-w-52 flex-1 sm:flex-none">
						<Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
						<input
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search cases, doctors, status…"
							className="admin-input w-full py-2 ps-9 text-sm"
						/>
					</label>
				)}
			</div>
			<div className="border border-gray-200 bg-white">
				{visible.length === 0 ? (
					<p className="px-5 py-10 text-center text-sm text-gray-500">
						{cases.length ? 'No cases match this search.' : 'No cases yet. Submit a medical case or request a consultation to get started.'}
					</p>
				) : (
					<ul className="divide-y divide-gray-100">
						{visible.map((item) => (
							<li key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
								<div className="min-w-0">
									<p className="font-semibold text-gray-900">{item.reason}</p>
									<p className="mt-1 text-xs text-gray-500">
										{item.specialization} · {item.consultationType} · {item.doctor ? `Dr. ${item.doctor.name}` : item.patient?.name || 'Awaiting assignment'} · {new Date(item.createdAt).toLocaleDateString()}
									</p>
								</div>
								<div className="flex items-center gap-3">
									<span className="text-xs font-semibold text-teal-700">{titleCase(item.status)}</span>
									<Link href={`/cases/${item.id}`} className="admin-btn admin-btn-outline">
										{medicalT(locale, 'track')} <ArrowRight className="h-4 w-4" />
									</Link>
								</div>
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	);
}

export function CasesPage() {
	return (
		<AuthGate>
			{(session) => <Inner session={session} />}
		</AuthGate>
	);
}
