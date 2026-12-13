'use client';

import { useEffect, useState } from 'react';
import { Download, Eye, FileKey2, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { Loading, Notice, useLocale, useMedicalSession } from './HealthShell';
import { medicalT } from '@/i18n/medical';
import { MEDICAL_API_URL, medicalRequest } from '@/lib/medical-api';

const SECTIONS = [
	{
		icon: Lock,
		title: 'What we store',
		body: 'Your account details, medical case descriptions, uploaded documents, consultation history, and clinical reports written by your doctors. Files are encrypted before they reach private storage and are only reachable through signed, time-limited downloads.',
	},
	{
		icon: Eye,
		title: 'Who can see your data',
		body: 'Only you and doctors assigned to — or explicitly shared on — your cases can read your records. Platform administrators manage accounts and cannot access clinical content. Every record view is written to an audit log you can review below.',
	},
	{
		icon: FileKey2,
		title: 'How it is protected',
		body: 'TLS in transit, AES-256-GCM encryption for stored documents, hashed passwords, role-based access checks on every API request, and a complete audit trail of sensitive actions.',
	},
	{
		icon: ShieldCheck,
		title: 'Your controls',
		body: 'Review who accessed your data, export a full copy of your data as JSON, request account deletion, and revoke file-sharing consent per case. Consent is explicit and revocable at any time.',
	},
];

function AccessLog({ token }: { token: string }) {
	const locale = useLocale();
	const [entries, setEntries] = useState<any[] | null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		medicalRequest<{ entries: any[] }>('privacy/access-log', token)
			.then((result) => setEntries(result.entries || []))
			.catch((e) => setError(e instanceof Error ? e.message : 'Could not load the access log.'));
	}, [token]);

	if (error) return <Notice tone="error">{error}</Notice>;
	if (!entries) return <Loading />;
	if (!entries.length) return <p className="px-5 py-8 text-center text-sm text-gray-500">No access events recorded yet.</p>;

	return (
		<ul className="divide-y divide-gray-100 text-sm">
			{entries.map((entry) => (
				<li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
					<div>
						<p className="font-medium text-gray-900">{entry.action?.replace(/_/g, ' ')}</p>
						<p className="text-xs text-gray-500">{entry.actor} · {entry.actorRole} · {entry.resourceType}</p>
					</div>
					<span className="text-xs text-gray-500">{new Date(entry.at).toLocaleString()}</span>
				</li>
			))}
		</ul>
	);
}

export function PrivacyPage() {
	const locale = useLocale();
	const { session } = useMedicalSession();
	const [busy, setBusy] = useState('');
	const [notice, setNotice] = useState('');

	async function exportData() {
		if (!session) return;
		setBusy('export');
		try {
			const response = await fetch(`${MEDICAL_API_URL}/privacy/export`, {
				headers: { Authorization: `Bearer ${session.token}` },
			});
			if (!response.ok) throw new Error(`Export failed (${response.status})`);
			const blob = await response.blob();
			const anchor = document.createElement('a');
			anchor.href = URL.createObjectURL(blob);
			anchor.download = 'scriband-data-export.json';
			anchor.click();
			URL.revokeObjectURL(anchor.href);
		} catch (e) {
			setNotice(e instanceof Error ? e.message : 'Export failed.');
		} finally {
			setBusy('');
		}
	}

	async function deleteAccount() {
		if (!session || !window.confirm('Request permanent deletion of your account and data?')) return;
		setBusy('delete');
		try {
			const result = await medicalRequest<{ message: string }>('privacy/deletion-request', session.token, { method: 'POST', body: '{}' });
			setNotice(result.message || 'Deletion request recorded.');
		} catch (e) {
			setNotice(e instanceof Error ? e.message : 'Could not submit the request.');
		} finally {
			setBusy('');
		}
	}

	return (
		<div className="max-w-4xl space-y-5">
			<div className="grid gap-px border border-gray-200 bg-gray-200 sm:grid-cols-2">
				{SECTIONS.map(({ icon: Icon, title, body }) => (
					<div key={title} className="bg-white p-6">
						<Icon className="h-6 w-6 text-teal-700" />
						<h2 className="mt-3 font-bold text-gray-950">{title}</h2>
						<p className="mt-2 text-sm leading-6 text-gray-600">{body}</p>
					</div>
				))}
			</div>

			{session ? (
				<>
					<div className="flex flex-wrap gap-3">
						<button type="button" className="admin-btn admin-btn-outline" onClick={exportData} disabled={busy === 'export'}>
							<Download className="h-4 w-4" /> {busy === 'export' ? 'Exporting…' : medicalT(locale, 'exportData')}
						</button>
						<button type="button" className="admin-btn admin-btn-outline text-red-700" onClick={deleteAccount} disabled={busy === 'delete'}>
							<Trash2 className="h-4 w-4" /> {busy === 'delete' ? 'Sending…' : medicalT(locale, 'deleteAccount')}
						</button>
					</div>
					{notice && <Notice tone="info">{notice}</Notice>}
					<div className="border border-gray-200 bg-white">
						<div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
							<h2 className="font-bold text-gray-950">{medicalT(locale, 'accessLog')}</h2>
						</div>
						<AccessLog token={session.token} />
					</div>
				</>
			) : (
				<Notice tone="info">{medicalT(locale, 'signInRequired')} — export your data, review access history, or request deletion.</Notice>
			)}
		</div>
	);
}
