'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
	Activity,
	CalendarDays,
	ClipboardCheck,
	FileHeart,
	FlaskConical,
	HeartPulse,
	Loader2,
	Pill,
	ShieldCheck,
	Stethoscope,
	UploadCloud,
	Users,
	Video,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { localizeHref } from '@/i18n/routing';
import { medicalT, type MedicalKey } from '@/i18n/medical';
import {
	DEMO_ACCOUNTS,
	clearMedicalSession,
	medicalDownload,
	medicalLogin,
	medicalRequest,
	medicalUpload,
	readMedicalSession,
	storeMedicalSession,
	type MedicalRole,
	type MedicalSession,
} from '@/lib/medical-api';

type PortalRole = 'patient' | 'doctor' | 'admin';
type DashboardData = Record<string, any>;

type AdminUser = {
	id: string;
	email: string;
	role: MedicalRole;
	firstName: string;
	lastName: string;
	isActive: boolean;
	isVerified: boolean;
	createdAt: string;
};

type AdminDoctor = {
	id: string;
	name: string;
	email: string;
	specialty: string;
	verified: boolean;
	status: string;
	consultations: number;
	rating: number;
};

const ROLE_LABEL: Record<PortalRole, MedicalKey> = {
	patient: 'patientPortal',
	doctor: 'doctorPortal',
	admin: 'clinicalAdmin',
};

const EXPECTED_ROLE: Record<PortalRole, MedicalRole> = {
	patient: 'PATIENT',
	doctor: 'DOCTOR',
	admin: 'ADMIN',
};

const NAV: Record<PortalRole, { href: string; label: MedicalKey }[]> = {
	patient: [
		{ href: '/dashboard/patient', label: 'overview' },
		{ href: '/appointments', label: 'appointments' },
		{ href: '/cases', label: 'consultations' },
		{ href: '/records', label: 'healthRecords' },
	],
	doctor: [
		{ href: '/dashboard/doctor', label: 'overview' },
		{ href: '/appointments', label: 'schedule' },
		{ href: '#consultations', label: 'diagnosticCases' },
		{ href: '#patients', label: 'patients' },
	],
	admin: [
		{ href: '/dashboard/admin', label: 'overview' },
		{ href: '#patients', label: 'patients' },
		{ href: '#doctors', label: 'doctors' },
		{ href: '#verification', label: 'verification' },
	],
};

function displayName(session: MedicalSession | null): string {
	const name = `${session?.user.firstName || ''} ${session?.user.lastName || ''}`.trim();
	return name || session?.user.email || '';
}

function formatDate(value?: string): string {
	if (!value) return 'Not scheduled';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleString(undefined, {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
	});
}

function titleCase(value?: string): string {
	return (value || 'Pending').toLowerCase().replace(/(^|_)(\w)/g, (_, space, letter) => `${space ? ' ' : ''}${letter.toUpperCase()}`);
}

function Metric({ icon: Icon, label, value, note }: { icon: typeof Activity; label: string; value: string | number; note: string }) {
	return (
		<div className="border border-gray-200 bg-white p-5">
			<div className="flex items-start justify-between gap-4">
				<div>
					<p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">{label}</p>
					<p className="mt-2 text-3xl font-bold tracking-tight text-gray-950">{value}</p>
				</div>
				<span className="grid h-10 w-10 place-items-center bg-teal-50 text-teal-700"><Icon className="h-5 w-5" /></span>
			</div>
			<p className="mt-3 text-xs text-gray-500">{note}</p>
		</div>
	);
}

function Section({ id, title, eyebrow, children }: { id: string; title: string; eyebrow: string; children: React.ReactNode }) {
	return (
		<section id={id} className="scroll-mt-24 border border-gray-200 bg-white">
			<div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
				<p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700">{eyebrow}</p>
				<h2 className="mt-1 text-lg font-bold text-gray-950">{title}</h2>
			</div>
			{children}
		</section>
	);
}

function Empty({ children }: { children: React.ReactNode }) {
	return <p className="px-5 py-10 text-center text-sm text-gray-500">{children}</p>;
}

function SignIn({ role, locale, onAuthenticated }: { role: PortalRole; locale: string; onAuthenticated: (session: MedicalSession) => void }) {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		setSubmitting(true);
		setError('');
		try {
			const session = await medicalLogin(email.trim(), password);
			if (session.user.role !== EXPECTED_ROLE[role]) {
				throw new Error(`This account is not registered as a ${role}.`);
			}
			storeMedicalSession(session);
			onAuthenticated(session);
		} catch (loginError) {
			setError(loginError instanceof Error ? loginError.message : 'Sign in failed.');
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<main className="admin-main flex items-center justify-center">
			<div className="w-full max-w-md border border-gray-200 bg-white p-7 shadow-sm">
				<p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">{medicalT(locale, 'secureAccess')}</p>
				<h1 className="mt-2 text-2xl font-bold text-gray-950">{medicalT(locale, 'signIn')} — {medicalT(locale, ROLE_LABEL[role])}</h1>
				<p className="mt-2 text-sm leading-6 text-gray-600">Use the credentials managed by the Scriband Health clinical API.</p>
				<form onSubmit={submit} className="mt-6 space-y-4">
					<label className="block text-sm font-semibold text-gray-800">{medicalT(locale, 'email')}
						<input className="admin-input mt-1.5" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
					</label>
					<label className="block text-sm font-semibold text-gray-800">{medicalT(locale, 'password')}
						<input className="admin-input mt-1.5" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
					</label>
					{error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
					<button className="admin-btn admin-btn-primary w-full" type="submit" disabled={submitting}>
						{submitting && <Loader2 className="h-4 w-4 animate-spin" />} {medicalT(locale, 'signIn')}
					</button>
				</form>
				<div className="mt-5 border-t border-gray-100 pt-4">
					<p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">{medicalT(locale, 'demoAccounts')}</p>
					<div className="mt-3 grid gap-2">
						{DEMO_ACCOUNTS.filter((account) => account.role === EXPECTED_ROLE[role]).map((account) => (
							<button
								key={account.key}
								type="button"
								disabled={submitting}
								onClick={() => { setEmail(account.email); setPassword(account.password); }}
								className="flex items-center justify-between border border-gray-200 bg-gray-50 px-4 py-2 text-left text-sm font-medium text-gray-800 transition-colors hover:border-teal-600 hover:bg-teal-50 disabled:opacity-60"
							>
								<span>{account.label}</span>
								<span className="text-xs text-gray-500">{account.email}</span>
							</button>
						))}
					</div>
				</div>
			</div>
		</main>
	);
}

function CaseFileUpload({ consultations, token }: { consultations: any[]; token: string }) {
	const eligible = consultations.filter((item) => ['ACCEPTED', 'IN_REVIEW'].includes(item.status));
	const [caseId, setCaseId] = useState(eligible[0]?.id || '');
	const [files, setFiles] = useState<File[]>([]);
	const [status, setStatus] = useState('');
	const [uploading, setUploading] = useState(false);

	async function upload(event: React.FormEvent) {
		event.preventDefault();
		if (!caseId || files.length === 0) return;
		setUploading(true);
		setStatus('');
		try {
			const form = new FormData();
			form.append('consultationRequestId', caseId);
			files.forEach((file) => form.append('files', file));
			const result = await medicalUpload<{ filesUploaded: number }>('consultation/files/upload', token, form);
			setStatus(`${result.filesUploaded} encrypted file${result.filesUploaded === 1 ? '' : 's'} shared with your assigned doctor.`);
			setFiles([]);
		} catch (uploadError) {
			setStatus(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
		} finally {
			setUploading(false);
		}
	}

	return (
		<form onSubmit={upload} className="border-t border-gray-200 bg-teal-50/50 p-5">
			<div className="flex items-start gap-3">
				<UploadCloud className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
				<div className="min-w-0 flex-1">
					<p className="font-semibold text-gray-950">Share medical files securely</p>
					<p className="mt-1 text-xs leading-5 text-gray-600">PDF, DOCX, JPEG, or PNG · up to 10 MB each · encrypted before private R2 storage.</p>
					{eligible.length === 0 ? <p className="mt-3 text-sm text-amber-800">A doctor must accept a case before files can be shared.</p> : <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.3fr_auto]">
						<select className="admin-input" value={caseId} onChange={(event) => setCaseId(event.target.value)} aria-label="Consultation case">{eligible.map((item) => <option key={item.id} value={item.id}>{item.specialty} · {titleCase(item.status)}</option>)}</select>
						<input className="admin-input" type="file" multiple accept=".pdf,.docx,image/jpeg,image/png" onChange={(event) => setFiles(Array.from(event.target.files || []))} />
						<button className="admin-btn admin-btn-primary" disabled={uploading || files.length === 0}>{uploading ? 'Encrypting…' : 'Share files'}</button>
					</div>}
					{status && <p className="mt-3 text-sm text-gray-700">{status}</p>}
				</div>
			</div>
		</form>
	);
}

function PatientDashboard({ data, token, locale }: { data: DashboardData; token: string; locale: string }) {
	const stats = data.stats || {};
	const appointments = data.upcomingAppointments || [];
	const consultations = data.recentConsultations || [];
	return (
		<>
			<div id="overview" className="grid scroll-mt-24 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Metric icon={CalendarDays} label={medicalT(locale, 'appointments')} value={stats.upcomingAppointments || 0} note="Scheduled appointments" />
				<Metric icon={Pill} label="Prescriptions" value={stats.activePrescriptions || 0} note="Active medication plans" />
				<Metric icon={Video} label={medicalT(locale, 'consultations')} value={stats.recentConsultations || 0} note="Clinical cases submitted" />
				<Metric icon={FileHeart} label={medicalT(locale, 'healthRecords')} value={stats.healthRecords || 0} note="Records and lab results" />
			</div>
			<div className="grid gap-5 xl:grid-cols-2">
				<Section id="appointments" eyebrow="Care plan" title={medicalT(locale, 'appointments')}>
					{appointments.length === 0 ? <Empty>No upcoming appointments.</Empty> : <ul className="divide-y divide-gray-100">{appointments.map((item: any) => <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-4"><div><p className="font-semibold text-gray-900">{item.doctor}</p><p className="mt-1 text-xs text-gray-500">{item.specialty} · {formatDate(item.date)}</p></div><span className="text-xs font-semibold text-teal-700">{titleCase(item.status)}</span></li>)}</ul>}
				</Section>
				<Section id="consultations" eyebrow="Diagnostic workflow" title={medicalT(locale, 'consultations')}>
					{consultations.length === 0 ? <Empty>No consultation cases yet.</Empty> : <ul className="divide-y divide-gray-100">{consultations.map((item: any) => <li key={item.id}><a href={localizeHref(`/cases/${item.id}`)} className="block px-5 py-4 transition-colors hover:bg-gray-50"><div className="flex justify-between gap-4"><p className="font-semibold text-gray-900">{item.doctor}</p><span className="text-xs font-semibold text-teal-700">{titleCase(item.status)}</span></div><p className="mt-1 text-xs text-gray-500">{item.specialty} · {formatDate(item.createdAt)}</p></a></li>)}</ul>}
					<CaseFileUpload consultations={consultations} token={token} />
				</Section>
			</div>
			<Section id="records" eyebrow="Clinical history" title={medicalT(locale, 'healthRecords')}>
				<div className="grid gap-px bg-gray-200 sm:grid-cols-3"><a href={localizeHref('/records')} className="bg-white p-5 transition-colors hover:bg-teal-50/40"><FileHeart className="h-5 w-5 text-teal-700"/><p className="mt-3 font-semibold">Medical records</p><p className="mt-1 text-sm text-gray-500">Diagnoses, treatments, and uploaded documents.</p></a><a href={localizeHref('/records')} className="bg-white p-5 transition-colors hover:bg-teal-50/40"><Pill className="h-5 w-5 text-teal-700"/><p className="mt-3 font-semibold">Prescriptions</p><p className="mt-1 text-sm text-gray-500">Medication instructions and status.</p></a><a href={localizeHref('/records')} className="bg-white p-5 transition-colors hover:bg-teal-50/40"><FlaskConical className="h-5 w-5 text-teal-700"/><p className="mt-3 font-semibold">Laboratory results</p><p className="mt-1 text-sm text-gray-500">Review results shared by your care team.</p></a></div>
			</Section>
		</>
	);
}

function DoctorDashboard({ data, token, locale }: { data: DashboardData; token: string; locale: string }) {
	const stats = data.stats || {};
	const schedule = data.todaySchedule || [];
	const cases = data.sharedCases || data.pendingConsultations || [];
	return (
		<>
			<div id="overview" className="grid scroll-mt-24 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Metric icon={Users} label="Today's patients" value={stats.todaysPatients || 0} note="Scheduled for today" />
				<Metric icon={ClipboardCheck} label="Pending cases" value={stats.pendingConsultations || 0} note="Awaiting clinical review" />
				<Metric icon={HeartPulse} label="Total patients" value={stats.totalPatients || 0} note="Patients under your care" />
				<Metric icon={Activity} label="Rating" value={Number(stats.rating || 0).toFixed(1)} note={`${stats.totalReviews || 0} patient reviews`} />
			</div>
			<div className="grid gap-5 xl:grid-cols-2">
				<Section id="schedule" eyebrow="Practice" title={medicalT(locale, 'schedule')}> 
					{schedule.length === 0 ? <Empty>No patients scheduled today.</Empty> : <ul className="divide-y divide-gray-100">{schedule.map((item: any) => <li key={item.id} className="flex justify-between gap-4 px-5 py-4"><div><p className="font-semibold text-gray-900">{item.patient}</p><p className="mt-1 text-xs text-gray-500">{item.condition} · {formatDate(item.time)}</p></div><span className="text-xs font-semibold text-teal-700">{titleCase(item.status)}</span></li>)}</ul>}
				</Section>
				<Section id="consultations" eyebrow="Clinical queue" title={medicalT(locale, 'diagnosticCases')}> 
					{cases.length === 0 ? <Empty>No diagnostic cases are awaiting review.</Empty> : <ul className="divide-y divide-gray-100">{cases.map((item: any) => <li key={item.id} className="px-5 py-4"><div className="flex justify-between gap-4"><p className="font-semibold text-gray-900">{typeof item.patient === 'string' ? item.patient : item.patient?.name || 'Patient'}</p><span className="text-xs font-semibold text-teal-700">{titleCase(item.status)}</span></div><p className="mt-1 text-xs text-gray-500">{item.specialization} · Submitted {formatDate(item.submitted || item.createdAt)}</p>{item.files?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{item.files.map((file: any) => <button key={file.id} type="button" className="admin-btn admin-btn-outline" onClick={() => void medicalDownload(`consultation/files/${file.id}/download`, token)}>{file.fileName}</button>)}</div>}</li>)}</ul>}
				</Section>
			</div>
			<Section id="patients" eyebrow="Continuity of care" title={medicalT(locale, 'patients')}> 
				<div className="flex items-start gap-4 p-6"><span className="grid h-11 w-11 shrink-0 place-items-center bg-teal-50 text-teal-700"><Stethoscope className="h-5 w-5" /></span><div><p className="font-semibold text-gray-950">Clinical records stay connected to each case</p><p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">Review symptoms and uploaded documents, document findings, issue recommendations, and follow each patient through the remote diagnostic workflow.</p></div></div>
			</Section>
		</>
	);
}

function AdminDashboard({ data, patients, doctors, token, reload, locale }: { data: DashboardData; patients: AdminUser[]; doctors: AdminDoctor[]; token: string; reload: () => Promise<void>; locale: string }) {
	const [updating, setUpdating] = useState('');
	const stats = data.stats || {};
	const pendingDoctors = doctors.filter((doctor) => !doctor.verified);
	async function patch(path: string, body: object, id: string) {
		setUpdating(id);
		try { await medicalRequest(path, token, { method: 'PATCH', body: JSON.stringify(body) }); await reload(); }
		finally { setUpdating(''); }
	}
	return (
		<>
			<div id="overview" className="grid scroll-mt-24 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Metric icon={Users} label="Patients" value={stats.totalPatients || patients.length} note="Registered patient accounts" />
				<Metric icon={Stethoscope} label="Active doctors" value={stats.activeDoctors || 0} note="Verified clinicians" />
				<Metric icon={ShieldCheck} label="Pending verification" value={stats.pendingDoctors || 0} note="Doctor profiles to review" />
				<Metric icon={ClipboardCheck} label="Consultations" value={stats.consultations || 0} note="Platform clinical cases" />
			</div>
			<Section id="patients" eyebrow="Account management" title={`${medicalT(locale, 'patients')} (${patients.length})`}> 
				{patients.length === 0 ? <Empty>No patient accounts found.</Empty> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-gray-100">{patients.map((patient) => <tr key={patient.id}><td className="px-5 py-4 font-semibold text-gray-900">{`${patient.firstName} ${patient.lastName}`.trim() || 'Patient'}</td><td className="px-5 py-4 text-gray-600">{patient.email}</td><td className="px-5 py-4 text-gray-600">{formatDate(patient.createdAt)}</td><td className="px-5 py-4"><span className={patient.isActive ? 'text-teal-700' : 'text-red-700'}>{patient.isActive ? 'Active' : 'Suspended'}</span></td><td className="px-5 py-4 text-right"><button className="admin-btn admin-btn-outline" disabled={updating === patient.id} onClick={() => patch(`admin/users/${patient.id}/active`, { isActive: !patient.isActive }, patient.id)}>{updating === patient.id ? 'Saving…' : patient.isActive ? 'Suspend' : 'Activate'}</button></td></tr>)}</tbody></table></div>}
			</Section>
			<Section id="doctors" eyebrow="Clinical workforce" title={`${medicalT(locale, 'doctors')} (${doctors.length})`}> 
				{doctors.length === 0 ? <Empty>No doctor accounts found.</Empty> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Doctor</th><th className="px-5 py-3">Specialty</th><th className="px-5 py-3">Cases</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Verification</th></tr></thead><tbody className="divide-y divide-gray-100">{doctors.map((doctor) => <tr key={doctor.id}><td className="px-5 py-4"><p className="font-semibold text-gray-900">{doctor.name}</p><p className="mt-1 text-xs text-gray-500">{doctor.email}</p></td><td className="px-5 py-4 text-gray-600">{doctor.specialty}</td><td className="px-5 py-4 text-gray-600">{doctor.consultations || 0}</td><td className="px-5 py-4"><span className={doctor.verified ? 'text-teal-700' : 'text-amber-700'}>{titleCase(doctor.status)}</span></td><td className="px-5 py-4 text-right"><button className="admin-btn admin-btn-outline" disabled={updating === doctor.id} onClick={() => patch(`admin/doctors/${doctor.id}/verify`, { isVerified: !doctor.verified }, doctor.id)}>{updating === doctor.id ? 'Saving…' : doctor.verified ? 'Revoke' : 'Verify doctor'}</button></td></tr>)}</tbody></table></div>}
			</Section>
			<Section id="verification" eyebrow="Credential review" title={`${medicalT(locale, 'verification')} (${pendingDoctors.length})`}>
				{pendingDoctors.length === 0 ? <Empty>All doctor accounts are verified.</Empty> : <ul className="divide-y divide-gray-100">{pendingDoctors.map((doctor) => <li key={doctor.id} className="flex items-center justify-between gap-4 px-5 py-4"><div><p className="font-semibold text-gray-900">{doctor.name}</p><p className="mt-1 text-xs text-gray-500">{doctor.specialty} · {doctor.email}</p></div><button className="admin-btn admin-btn-primary" disabled={updating === doctor.id} onClick={() => patch(`admin/doctors/${doctor.id}/verify`, { isVerified: true }, doctor.id)}>{updating === doctor.id ? 'Saving…' : 'Verify doctor'}</button></li>)}</ul>}
			</Section>
		</>
	);
}

export function MedicalPortal({ role }: { role: PortalRole }) {
	const [session, setSession] = useState<MedicalSession | null>(null);
	const [ready, setReady] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [data, setData] = useState<DashboardData>({});
	const [patients, setPatients] = useState<AdminUser[]>([]);
	const [doctors, setDoctors] = useState<AdminDoctor[]>([]);

	useEffect(() => { const stored = readMedicalSession(); setSession(stored?.user.role === EXPECTED_ROLE[role] ? stored : null); setReady(true); }, [role]);

	const load = useCallback(async () => {
		if (!session) return;
		setLoading(true); setError('');
		try {
			if (role === 'admin') {
				const [dashboard, patientResult, doctorResult] = await Promise.all([
					medicalRequest<DashboardData>('dashboard/admin', session.token),
					medicalRequest<{ users: AdminUser[] }>('admin/users?role=PATIENT', session.token),
					medicalRequest<{ doctors: AdminDoctor[] }>('admin/doctors', session.token),
				]);
				setData(dashboard); setPatients(patientResult.users || []); setDoctors(doctorResult.doctors || []);
			} else if (role === 'doctor') {
				const [dashboard, sharedCases] = await Promise.all([
					medicalRequest<DashboardData>('dashboard/doctor', session.token),
					medicalRequest<any[]>('consultation/requests/doctor', session.token),
				]);
				setData({ ...dashboard, sharedCases });
			} else setData(await medicalRequest<DashboardData>('dashboard/patient', session.token));
		} catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Could not load portal data.'); }
		finally { setLoading(false); }
	}, [role, session]);

	useEffect(() => { void load(); }, [load]);
	const greeting = useMemo(() => displayName(session), [session]);
	const locale = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(Boolean)[0] || 'en' : 'en';
	if (!ready) return <div className="grid min-h-screen place-items-center bg-gray-50"><Loader2 className="h-7 w-7 animate-spin text-teal-700" /></div>;

	function logout() { clearMedicalSession(); setSession(null); setData({}); }
	return (
		<div className="admin-shell">
			<header className="sticky top-0 z-40 w-full bg-black text-white">
				<div className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
					<BrandLogo href={`/${role}/portal`} variant="dark" text="Scriband Health" fontSize={30} fontWeight={700} priority />
					<nav className="admin-header-nav order-3 flex w-full items-center gap-2 overflow-x-auto sm:order-none sm:w-auto" aria-label={medicalT(locale, ROLE_LABEL[role])}>{NAV[role].map((item) => <a key={item.href} href={item.href.startsWith('#') ? item.href : localizeHref(item.href)} className="admin-nav-link whitespace-nowrap text-sm">{medicalT(locale, item.label)}</a>)}</nav>
					<div className="ml-auto flex items-center gap-3"><span className="hidden text-sm text-white/60 md:inline">{session ? greeting : medicalT(locale, ROLE_LABEL[role])}</span><a href={localizeHref('/')} className="admin-view-blog text-sm">{medicalT(locale, 'healthSite')}</a>{session && <button type="button" onClick={logout} className="text-sm text-white/70 hover:text-white">{medicalT(locale, 'signOut')}</button>}</div>
				</div>
			</header>
			{!session ? <SignIn role={role} locale={locale} onAuthenticated={setSession} /> : <main className="admin-main space-y-5">
				<div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">{medicalT(locale, ROLE_LABEL[role])}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-950">{role === 'admin' ? medicalT(locale, 'patientOperations') : `${medicalT(locale, ROLE_LABEL[role])} — ${greeting}`} </h1><p className="mt-2 text-sm text-gray-600">{role === 'patient' ? 'Appointments, diagnostic consultations, and health records in one secure place.' : role === 'doctor' ? 'Review diagnostic cases, manage patients, and coordinate clinical care.' : 'Manage patient access, doctor verification, and platform clinical activity.'}</p></div><button className="admin-btn admin-btn-outline" onClick={() => void load()} disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} {medicalT(locale, 'refresh')}</button></div>
				{error && <div className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><strong>Backend connection:</strong> {error}</div>}
				{role === 'patient' && <PatientDashboard data={data} token={session.token} locale={locale} />}{role === 'doctor' && <DoctorDashboard data={data} token={session.token} locale={locale} />}{role === 'admin' && <AdminDashboard data={data} patients={patients} doctors={doctors} token={session.token} reload={load} locale={locale} />}
			</main>}
		</div>
	);
}
