'use client';

import { useEffect, useState } from 'react';
import { FileHeart, FlaskConical, Pill, Printer, Search } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { Loading, Notice, useLocale } from './HealthShell';
import { medicalT, type MedicalKey } from '@/i18n/medical';
import { openPrintPdf, type PdfSection } from '@/lib/pdf';
import { medicalRequest, type MedicalSession } from '@/lib/medical-api';

const TABS: { key: string; icon: typeof FileHeart; label: MedicalKey; endpoint: string }[] = [
	{ key: 'records', icon: FileHeart, label: 'healthRecords', endpoint: 'records/medical' },
	{ key: 'prescriptions', icon: Pill, label: 'prescriptions', endpoint: 'records/prescriptions' },
	{ key: 'labs', icon: FlaskConical, label: 'labResults', endpoint: 'records/lab-results' },
];

function formatDate(value?: string) {
	if (!value) return '—';
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString();
}

function recordSearchText(item: any): string {
	return JSON.stringify(item).toLowerCase();
}

function recordSections(item: any, tab: string): PdfSection[] {
	if (tab === 'prescriptions') {
		const meds = Array.isArray(item.medications) ? item.medications : [];
		return [
			{
				heading: 'Medications',
				html: true,
				body: meds.length
					? `<table><tr><th>Medication</th><th>Dose</th><th>Frequency</th><th>Duration</th></tr>${meds
							.map((m: any) => `<tr><td>${m.name || m.medication || ''}</td><td>${m.dose || m.dosage || ''}</td><td>${m.frequency || ''}</td><td>${m.duration || ''}</td></tr>`)
							.join('')}</table>`
					: '<p>—</p>',
			},
			{ heading: 'Instructions', body: item.instructions || '—' },
			{ heading: 'Valid until', body: formatDate(item.validUntil) },
		];
	}
	if (tab === 'labs') {
		return [
			{ heading: 'Test', body: `${item.testName || ''} (${item.testType || ''})` },
			{ heading: 'Laboratory', body: item.labName || '—' },
			{ heading: 'Results', body: item.results || item.result || '—' },
			{ heading: 'Performed', body: formatDate(item.performedAt) },
		];
	}
	return [
		{ heading: 'Diagnosis', body: item.diagnosis || '—' },
		{ heading: 'Treatment', body: item.treatment || '—' },
		{ heading: 'Symptoms', body: Array.isArray(item.symptoms) ? item.symptoms.join(', ') : item.symptoms || '—' },
		{ heading: 'Notes', body: item.notes || item.doctorNotes || '—' },
		{ heading: 'Recorded', body: formatDate(item.createdAt) },
	];
}

function RecordRow({ item, tab }: { item: any; tab: string }) {
	const exportItem = () =>
		openPrintPdf({
			title: tab === 'prescriptions' ? 'Prescription' : tab === 'labs' ? 'Lab result' : 'Medical record',
			subtitle: `Record ${item.id?.slice?.(0, 8) || ''}`,
			sections: recordSections(item, tab),
		});

	const printBtn = (
		<button type="button" onClick={exportItem} title="Export as PDF" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline">
			<Printer className="h-3.5 w-3.5" /> PDF
		</button>
	);

	if (tab === 'prescriptions') {
		const meds = Array.isArray(item.medications) ? item.medications : [];
		return (
			<li className="px-5 py-4">
				<div className="flex items-center justify-between gap-4">
					<p className="font-semibold text-gray-900">
						{meds.map((m: any) => m.name || m.medication).filter(Boolean).join(', ') || 'Prescription'}
					</p>
					<span className="flex items-center gap-3">
						<span className="text-xs font-semibold text-teal-700">{item.status || 'PENDING'}</span>
						{printBtn}
					</span>
				</div>
				<p className="mt-1 text-xs text-gray-500">{item.instructions} · Valid until {formatDate(item.validUntil)}</p>
			</li>
		);
	}
	if (tab === 'labs') {
		return (
			<li className="px-5 py-4">
				<div className="flex items-center justify-between gap-4">
					<p className="font-semibold text-gray-900">{item.testName}</p>
					{printBtn}
				</div>
				<p className="mt-1 text-xs text-gray-500">{item.testType} · {item.labName} · {formatDate(item.performedAt)}</p>
			</li>
		);
	}
	return (
		<li className="px-5 py-4">
			<div className="flex items-center justify-between gap-4">
				<p className="font-semibold text-gray-900">{item.diagnosis}</p>
				{printBtn}
			</div>
			<p className="mt-1 text-xs text-gray-500">
				{item.treatment} · {formatDate(item.createdAt)}
			</p>
			{!!item.symptoms?.length && <p className="mt-1 text-xs text-gray-500">Symptoms: {item.symptoms.join(', ')}</p>}
		</li>
	);
}

function Inner({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [tab, setTab] = useState('records');
	const [items, setItems] = useState<any[]>([]);
	const [query, setQuery] = useState('');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		const active = TABS.find((t) => t.key === tab)!;
		setLoading(true);
		setError('');
		medicalRequest<any>(active.endpoint, session.token)
			.then((result) => setItems(Array.isArray(result) ? result : result.records || result.items || result.prescriptions || result.labResults || []))
			.catch((e) => setError(e instanceof Error ? e.message : 'Could not load records.'))
			.finally(() => setLoading(false));
	}, [tab, session.token]);

	const visible = query.trim()
		? items.filter((item) => recordSearchText(item).includes(query.trim().toLowerCase()))
		: items;

	function exportAll() {
		const active = TABS.find((t) => t.key === tab)!;
		openPrintPdf({
			title: `${medicalT(locale, active.label)} — Scriband Health`,
			subtitle: `${visible.length} record${visible.length === 1 ? '' : 's'}`,
			sections: visible.flatMap((item) =>
				recordSections(item, tab).map((section, index) => ({
					...section,
					heading: index === 0 ? `Record ${item.id?.slice?.(0, 8) || ''} — ${section.heading}` : section.heading,
				})),
			),
		});
	}

	return (
		<div className="max-w-4xl">
			<div className="flex flex-wrap items-center gap-2">
				{TABS.map(({ key, icon: Icon, label }) => (
					<button
						key={key}
						type="button"
						onClick={() => setTab(key)}
						className={`inline-flex items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors ${tab === key ? 'border-teal-700 bg-teal-700 text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'}`}
					>
						<Icon className="h-4 w-4" /> {medicalT(locale, label)}
					</button>
				))}
				<label className="relative ml-auto block">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Search records…"
						className="admin-input py-2 pl-9 text-sm"
					/>
				</label>
				{!!visible.length && (
					<button type="button" onClick={exportAll} className="admin-btn admin-btn-outline">
						<Printer className="h-4 w-4" /> Export PDF
					</button>
				)}
			</div>

			<div className="mt-5 border border-gray-200 bg-white">
				{loading ? (
					<Loading />
				) : error ? (
					<div className="p-5"><Notice tone="error">{error}</Notice></div>
				) : visible.length === 0 ? (
					<p className="px-5 py-10 text-center text-sm text-gray-500">
						{items.length ? 'No records match this search.' : 'Nothing here yet. Records shared by your care team will appear here.'}
					</p>
				) : (
					<ul className="divide-y divide-gray-100">
						{visible.map((item: any) => <RecordRow key={item.id} item={item} tab={tab} />)}
					</ul>
				)}
			</div>
		</div>
	);
}

export function RecordsPage() {
	return (
		<AuthGate role="PATIENT">
			{(session) => <Inner session={session} />}
		</AuthGate>
	);
}
