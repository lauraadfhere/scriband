'use client';

import { useState } from 'react';
import { ClipboardList, Loader2, Send } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { RichTextEditor } from './RichTextEditor';
import { EmergencyNotice, Notice, useLocale } from './HealthShell';
import { localizeHref } from '@/i18n/routing';
import { medicalRequest, type MedicalSession } from '@/lib/medical-api';

const CATEGORIES: { key: string; label: string; services: string[] }[] = [
	{ key: 'urgent_care', label: 'Urgent care', services: ['Cold & flu', 'COVID', 'Sinus infections'] },
	{ key: 'therapy', label: 'Therapy', services: ['Anxiety', 'Depression', 'Stress'] },
	{ key: 'primary_care', label: 'Primary care', services: ['Chronic disease management', 'Mental health', 'Annual checkups', 'High blood pressure'] },
	{ key: 'remote_diagnostics', label: 'Remote diagnostics', services: ['Remote diagnostics', 'Lab results', 'Medical imaging'] },
];

const CATEGORY_SPECIALTY: Record<string, string> = {
	urgent_care: 'Emergency Medicine',
	therapy: 'Psychiatry',
	primary_care: 'General Medicine',
	remote_diagnostics: 'Internal Medicine',
};

function Form({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [category, setCategory] = useState('');
	const [service, setService] = useState('');
	const [symptoms, setSymptoms] = useState('');
	const [startedOn, setStartedOn] = useState('');
	const [details, setDetails] = useState('');
	const [consents, setConsents] = useState({ data: false, privacy: false, files: false });
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState('');

	const selected = CATEGORIES.find((c) => c.key === category);

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		setSubmitting(true);
		setError('');
		try {
			const result = await medicalRequest<{ id: string }>('consultation/requests', session.token, {
				method: 'POST',
				body: JSON.stringify({
					requestType: 'MANUAL_REVIEW',
					specialization: CATEGORY_SPECIALTY[category] || 'General Medicine',
					consultationType: 'CHAT',
					reason: `${selected?.label || 'Medical case'} — ${service || 'General'}`,
					descriptionHtml: `<p><strong>Symptoms:</strong> ${symptoms}</p>${startedOn ? `<p><strong>Started:</strong> ${startedOn}</p>` : ''}${details || ''}`,
					consentAccepted: consents.data,
					privacyPolicyAccepted: consents.privacy,
					fileSharingConsent: consents.files,
				}),
			});
			window.location.assign(localizeHref(`/cases/${result.id}`));
		} catch (requestError) {
			setError(requestError instanceof Error ? requestError.message : 'Could not submit the case.');
			setSubmitting(false);
		}
	}

	return (
		<form onSubmit={submit} className="max-w-3xl space-y-5">
			<EmergencyNotice locale={locale} />

			<fieldset className="border border-gray-200 bg-white p-5">
				<legend className="px-2 text-sm font-semibold text-gray-800">
					<ClipboardList className="mr-1 inline h-4 w-4" /> Category
				</legend>
				<div className="grid gap-3 sm:grid-cols-2">
					{CATEGORIES.map((item) => (
						<label
							key={item.key}
							className={`cursor-pointer border-2 px-4 py-3 text-sm font-medium transition-colors ${category === item.key ? 'border-teal-700 bg-teal-50 text-teal-900' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
						>
							<input type="radio" name="category" value={item.key} required checked={category === item.key} onChange={() => { setCategory(item.key); setService(''); }} className="sr-only" />
							{item.label}
							<span className="mt-1 block text-xs font-normal text-gray-500">{item.services.join(' · ')}</span>
						</label>
					))}
				</div>
			</fieldset>

			{selected && (
				<label className="block text-sm font-semibold text-gray-800">
					Service
					<select className="admin-input mt-1.5" required value={service} onChange={(e) => setService(e.target.value)}>
						<option value="">Select a service…</option>
						{selected.services.map((s) => <option key={s} value={s}>{s}</option>)}
					</select>
				</label>
			)}

			<label className="block text-sm font-semibold text-gray-800">
				Describe your symptoms
				<textarea
					className="admin-input mt-1.5 min-h-28"
					required
					placeholder="What are you experiencing? How severe is it?"
					value={symptoms}
					onChange={(e) => setSymptoms(e.target.value)}
				/>
			</label>

			<div className="grid gap-5 sm:grid-cols-2">
				<label className="block text-sm font-semibold text-gray-800">
					Started on <span className="font-normal text-gray-500">(optional)</span>
					<input className="admin-input mt-1.5" type="date" max={new Date().toISOString().slice(0, 10)} value={startedOn} onChange={(e) => setStartedOn(e.target.value)} />
				</label>
			</div>

			<div className="block text-sm font-semibold text-gray-800">
				Additional details <span className="font-normal text-gray-500">(optional)</span>
				<div className="mt-1.5">
					<RichTextEditor value={details} onChange={setDetails} placeholder="Current medications, allergies, relevant history…" minHeight="6rem" />
				</div>
			</div>

			<p className="text-xs text-gray-500">
				You will be able to attach documents (PDF, JPG, PNG) after a doctor accepts your case.
			</p>

			<fieldset className="border border-gray-200 bg-white p-5">
				<legend className="px-2 text-sm font-semibold text-gray-800">Consents</legend>
				<div className="space-y-3 text-sm text-gray-700">
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.data} onChange={(e) => setConsents({ ...consents, data: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I consent to the processing of my health data for this case.</span>
					</label>
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.privacy} onChange={(e) => setConsents({ ...consents, privacy: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I accept the privacy policy.</span>
					</label>
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.files} onChange={(e) => setConsents({ ...consents, files: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I consent to securely sharing my documents with the assigned doctor.</span>
					</label>
				</div>
			</fieldset>

			{error && <Notice tone="error">{error}</Notice>}

			<button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
				{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
				Submit medical case
			</button>
		</form>
	);
}

export function CaseNewPage() {
	return (
		<AuthGate role="PATIENT">
			{(session) => <Form session={session} />}
		</AuthGate>
	);
}
