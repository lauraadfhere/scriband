'use client';

import { useEffect, useState } from 'react';
import { Loader2, Video, Mic, MessageSquare, Stethoscope } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { RichTextEditor } from './RichTextEditor';
import { EmergencyNotice, Notice, useLocale } from './HealthShell';
import { localizeHref } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalPublicRequest, medicalRequest, type MedicalSession } from '@/lib/medical-api';

type Doctor = {
	id: string;
	name: string;
	specialization: string[];
	consultationFee: number;
	languages: string[];
	availableForOnline: boolean;
};

const SPECIALTIES = [
	'General Medicine', 'Family Medicine', 'Cardiology', 'Dermatology', 'Pediatrics',
	'Psychiatry', 'Neurology', 'Orthopedics', 'Ophthalmology', 'Endocrinology',
	'Obstetrics', 'Gynecology', 'Internal Medicine', 'Emergency Medicine',
];

const MODES = [
	{ value: 'VIDEO', icon: Video, key: 'modeVideo' as const },
	{ value: 'VOICE', icon: Mic, key: 'modeAudio' as const },
	{ value: 'CHAT', icon: MessageSquare, key: 'modeChat' as const },
];

const LANGUAGES = ['English', 'Arabic', 'French', 'Spanish', 'German', 'Turkish', 'Urdu', 'Hindi'];

function Form({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [doctors, setDoctors] = useState<Doctor[]>([]);
	const [doctorId, setDoctorId] = useState('');
	const [specialization, setSpecialization] = useState('');
	const [mode, setMode] = useState('VIDEO');
	const [preferredDate, setPreferredDate] = useState('');
	const [preferredLanguage, setPreferredLanguage] = useState('English');
	const [preferredTimes, setPreferredTimes] = useState('');
	const [reason, setReason] = useState('');
	const [description, setDescription] = useState('');
	const [consents, setConsents] = useState({ data: false, privacy: false, files: false });
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		medicalPublicRequest<{ doctors: Doctor[] }>('doctors')
			.then((result) => setDoctors(result.doctors || []))
			.catch(() => setDoctors([]));
		const params = new URLSearchParams(window.location.search);
		const preselected = params.get('doctor');
		if (preselected) setDoctorId(preselected);
	}, []);

	const eligibleDoctors = specialization
		? doctors.filter((d) => d.specialization.some((s) => s.toLowerCase() === specialization.toLowerCase()))
		: doctors;

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		setSubmitting(true);
		setError('');
		try {
			const result = await medicalRequest<{ id: string }>('consultation/requests', session.token, {
				method: 'POST',
				body: JSON.stringify({
					doctorId: doctorId || undefined,
					requestType: doctorId ? 'DOCTOR_SELECT' : 'MANUAL_REVIEW',
					specialization,
					consultationType: mode,
					preferredDate: preferredDate || undefined,
					preferredLanguage,
					preferredTimes: preferredTimes || undefined,
					reason,
					descriptionHtml: description || undefined,
					consentAccepted: consents.data,
					privacyPolicyAccepted: consents.privacy,
					fileSharingConsent: consents.files,
				}),
			});
			window.location.assign(localizeHref(`/cases/${result.id}`));
		} catch (requestError) {
			setError(requestError instanceof Error ? requestError.message : 'Could not submit the request.');
			setSubmitting(false);
		}
	}

	return (
		<form onSubmit={submit} className="max-w-3xl space-y-5">
			<EmergencyNotice locale={locale} />

			<div className="grid gap-5 sm:grid-cols-2">
				<label className="block text-sm font-semibold text-gray-800">
					Specialty
					<select className="admin-input mt-1.5" required value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
						<option value="">Select a specialty…</option>
						{SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
					</select>
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'chooseDoctor')}
					<select className="admin-input mt-1.5" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
						<option value="">{medicalT(locale, 'manualReview')}</option>
						{eligibleDoctors.map((doctor) => (
							<option key={doctor.id} value={doctor.id}>
								Dr. {doctor.name} — ${doctor.consultationFee}
							</option>
						))}
					</select>
				</label>
			</div>

			<fieldset className="border border-gray-200 bg-white p-5">
				<legend className="px-2 text-sm font-semibold text-gray-800">{medicalT(locale, 'consultationMode')}</legend>
				<div className="grid gap-3 sm:grid-cols-3">
					{MODES.map(({ value, icon: Icon, key }) => (
						<label
							key={value}
							className={`flex cursor-pointer items-center gap-3 border-2 px-4 py-3 text-sm font-medium transition-colors ${mode === value ? 'border-teal-700 bg-teal-50 text-teal-900' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
						>
							<input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="sr-only" />
							<Icon className="h-5 w-5" /> {medicalT(locale, key)}
						</label>
					))}
				</div>
			</fieldset>

			<div className="grid gap-5 sm:grid-cols-2">
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'preferredDate')}
					<input
						className="admin-input mt-1.5"
						type="datetime-local"
						value={preferredDate}
						min={new Date(Date.now() + 3600_000).toISOString().slice(0, 16)}
						onChange={(e) => setPreferredDate(e.target.value)}
					/>
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'language')}
					<select className="admin-input mt-1.5" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
						{LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
					</select>
				</label>
			</div>

			<label className="block text-sm font-semibold text-gray-800">
				Other preferred times <span className="font-normal text-gray-500">(optional)</span>
				<input
					className="admin-input mt-1.5"
					placeholder="e.g. Weekday evenings, Friday morning…"
					maxLength={200}
					value={preferredTimes}
					onChange={(e) => setPreferredTimes(e.target.value)}
				/>
			</label>

			<label className="block text-sm font-semibold text-gray-800">
				{medicalT(locale, 'reason')}
				<input
					className="admin-input mt-1.5"
					required
					maxLength={200}
					placeholder="e.g. Persistent headaches for two weeks"
					value={reason}
					onChange={(e) => setReason(e.target.value)}
				/>
			</label>

			<div className="block text-sm font-semibold text-gray-800">
				Additional details <span className="font-normal text-gray-500">(optional)</span>
				<div className="mt-1.5">
					<RichTextEditor
						value={description}
						onChange={setDescription}
						placeholder="Symptoms, duration, current medications, relevant history…"
					/>
				</div>
			</div>

			<fieldset className="border border-gray-200 bg-white p-5">
				<legend className="px-2 text-sm font-semibold text-gray-800">{medicalT(locale, 'consents')}</legend>
				<div className="space-y-3 text-sm text-gray-700">
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.data} onChange={(e) => setConsents({ ...consents, data: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I consent to the processing of my health data for this consultation.</span>
					</label>
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.privacy} onChange={(e) => setConsents({ ...consents, privacy: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I accept the <a className="text-teal-700 underline" href={localizeHref('/privacy')} target="_blank" rel="noreferrer">privacy policy</a>.</span>
					</label>
					<label className="flex items-start gap-3">
						<input type="checkbox" required checked={consents.files} onChange={(e) => setConsents({ ...consents, files: e.target.checked })} className="mt-0.5 h-4 w-4 accent-teal-700" />
						<span>I consent to securely sharing my uploaded documents with the assigned doctor.</span>
					</label>
				</div>
			</fieldset>

			{error && <Notice tone="error">{error}</Notice>}

			<button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
				{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stethoscope className="h-4 w-4" />}
				{medicalT(locale, 'submitRequest')}
			</button>
		</form>
	);
}

export function ConsultationRequestPage() {
	return (
		<AuthGate role="PATIENT">
			{(session) => <Form session={session} />}
		</AuthGate>
	);
}
