'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Loader2, Video } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { Loading, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalRequest, type MedicalSession } from '@/lib/medical-api';

type Appointment = {
	id: string;
	startsAt?: string;
	duration: number;
	mode: string;
	status: string;
	specialization: string;
	reason: string;
	meetingUrl?: string;
	doctor?: { id: string; name: string } | null;
	patient?: { id: string; name: string } | null;
};

function titleCase(v?: string) {
	return (v || '—').toLowerCase().replace(/(^|_)(\w)/g, (_, s, l) => `${s ? ' ' : ''}${l.toUpperCase()}`);
}

function formatDate(v?: string) {
	if (!v) return 'Not scheduled';
	const d = new Date(v);
	return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
}

function List({
	items,
	empty,
	session,
	reload,
}: {
	items: Appointment[];
	empty: string;
	session: MedicalSession;
	reload: () => void;
}) {
	const [busy, setBusy] = useState('');
	const [error, setError] = useState('');
	const [rescheduling, setRescheduling] = useState('');
	const [newDate, setNewDate] = useState('');
	const locale = useLocale();

	async function cancel(id: string) {
		setBusy(`cancel-${id}`);
		setError('');
		try {
			await medicalRequest(`appointments/${id}/cancel`, session.token, { method: 'PATCH', body: JSON.stringify({}) });
			reload();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not cancel.');
		} finally {
			setBusy('');
		}
	}

	async function reschedule(id: string) {
		if (!newDate) return;
		setBusy(`reschedule-${id}`);
		setError('');
		try {
			await medicalRequest(`appointments/${id}/reschedule`, session.token, {
				method: 'PATCH',
				body: JSON.stringify({ preferredDate: newDate }),
			});
			setRescheduling('');
			setNewDate('');
			reload();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not reschedule.');
		} finally {
			setBusy('');
		}
	}

	if (!items.length) return <p className="px-5 py-10 text-center text-sm text-gray-500">{empty}</p>;

	return (
		<>
			{error && <div className="px-5 pt-4"><Notice tone="error">{error}</Notice></div>}
			<ul className="divide-y divide-gray-100">
				{items.map((a) => {
					const mutable = !['COMPLETED', 'REPORT_READY', 'CANCELLED', 'REJECTED'].includes(a.status);
					return (
						<li key={a.id} className="px-5 py-4">
							<div className="flex flex-wrap items-center justify-between gap-4">
								<div className="min-w-0">
									<p className="font-semibold text-gray-900">
										{a.doctor ? `Dr. ${a.doctor.name}` : a.patient?.name || 'Unassigned'}
									</p>
									<p className="mt-1 text-xs text-gray-500">
										{a.specialization} · {titleCase(a.mode)} · {formatDate(a.startsAt)}
									</p>
								</div>
								<div className="flex items-center gap-2">
									<span className="text-xs font-semibold text-teal-700">{titleCase(a.status)}</span>
									{a.meetingUrl && (
										<a href={a.meetingUrl} target="_blank" rel="noreferrer" className="admin-btn admin-btn-outline">
											<Video className="h-4 w-4" /> Join
										</a>
									)}
									<Link href={`/cases/${a.id}`} className="admin-btn admin-btn-outline">
										{medicalT(locale, 'track')}
									</Link>
									{mutable && (
										<>
											<button
												type="button"
												className="admin-btn admin-btn-outline"
												onClick={() => { setRescheduling(rescheduling === a.id ? '' : a.id); setNewDate(''); }}
											>
												{medicalT(locale, 'reschedule')}
											</button>
											<button
												type="button"
												className="admin-btn admin-btn-outline text-red-700"
												disabled={busy === `cancel-${a.id}`}
												onClick={() => void cancel(a.id)}
											>
												{busy === `cancel-${a.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : medicalT(locale, 'cancelAppointment')}
											</button>
										</>
									)}
								</div>
							</div>
							{rescheduling === a.id && (
								<div className="mt-3 flex flex-wrap items-end gap-3 border-t border-gray-100 pt-3">
									<label className="block text-xs font-semibold text-gray-600">
										{medicalT(locale, 'preferredDate')}
										<input
											type="datetime-local"
											className="admin-input mt-1"
											value={newDate}
											min={new Date(Date.now() + 3600_000).toISOString().slice(0, 16)}
											onChange={(e) => setNewDate(e.target.value)}
										/>
									</label>
									<button
										type="button"
										className="admin-btn admin-btn-primary"
										disabled={!newDate || busy === `reschedule-${a.id}`}
										onClick={() => void reschedule(a.id)}
									>
										{busy === `reschedule-${a.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : medicalT(locale, 'reschedule')}
									</button>
								</div>
							)}
						</li>
					);
				})}
			</ul>
		</>
	);
}

function Inner({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [data, setData] = useState<{ upcoming: Appointment[]; past: Appointment[] } | null>(null);
	const [error, setError] = useState('');
	const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

	const load = useCallback(async () => {
		try {
			setData(await medicalRequest('appointments', session.token));
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not load appointments.');
		}
	}, [session.token]);

	useEffect(() => { void load(); }, [load]);

	if (error) return <Notice tone="error">{error}</Notice>;
	if (!data) return <Loading />;

	return (
		<div className="max-w-4xl">
			<div className="flex gap-2">
				{(['upcoming', 'past'] as const).map((key) => (
					<button
						key={key}
						type="button"
						onClick={() => setTab(key)}
						className={`inline-flex items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors ${tab === key ? 'border-teal-700 bg-teal-700 text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'}`}
					>
						<CalendarDays className="h-4 w-4" /> {medicalT(locale, key)}
					</button>
				))}
			</div>
			<div className="mt-5 border border-gray-200 bg-white">
				<List
					items={tab === 'upcoming' ? data.upcoming : data.past}
					empty={tab === 'upcoming' ? 'No upcoming appointments. Request a consultation to schedule one.' : 'No previous consultations yet.'}
					session={session}
					reload={load}
				/>
			</div>
		</div>
	);
}

export function AppointmentsPage() {
	return (
		<AuthGate>
			{(session) => <Inner session={session} />}
		</AuthGate>
	);
}
