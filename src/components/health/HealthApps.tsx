'use client';

import { HealthShell } from './HealthShell';
import { ConsultationRequestPage } from './ConsultationRequestPage';
import { CaseNewPage } from './CaseNewPage';
import { CaseDetailPage } from './CaseDetailPage';
import { CasesPage } from './CasesPage';
import { RecordsPage } from './RecordsPage';
import { AppointmentsPage } from './AppointmentsPage';
import { AssistantPage } from './AssistantPage';
import { PrivacyPage } from './PrivacyPage';
import { GlobalCarePage } from './GlobalCarePage';
import { JoinPage } from './JoinPage';
import { DoctorProfilePage } from './DoctorProfilePage';

export function ConsultationApp() {
	return (
		<HealthShell title="Request a remote consultation" eyebrow="Request Consultation">
			<ConsultationRequestPage />
		</HealthShell>
	);
}

export function CaseNewApp() {
	return (
		<HealthShell title="Submit a medical case" eyebrow="Medical Case">
			<CaseNewPage />
		</HealthShell>
	);
}

export function CaseDetailApp({ caseId }: { caseId: string }) {
	return (
		<HealthShell title="Track your case" eyebrow="Case status">
			<CaseDetailPage caseId={caseId} />
		</HealthShell>
	);
}

export function CasesApp() {
	return (
		<HealthShell title="Your medical cases" eyebrow="My cases">
			<CasesPage />
		</HealthShell>
	);
}

export function RecordsApp() {
	return (
		<HealthShell title="Medical records" eyebrow="Medical Records">
			<RecordsPage />
		</HealthShell>
	);
}

export function AppointmentsApp() {
	return (
		<HealthShell title="Your appointments" eyebrow="Appointments">
			<AppointmentsPage />
		</HealthShell>
	);
}

export function AssistantApp() {
	return (
		<HealthShell title="AI Health Assistant" eyebrow="Guidance, not diagnosis">
			<AssistantPage />
		</HealthShell>
	);
}

export function PrivacyApp() {
	return (
		<HealthShell title="Privacy & Security" eyebrow="Your data, your control">
			<PrivacyPage />
		</HealthShell>
	);
}

export function GlobalCareApp() {
	return (
		<HealthShell title="Global Care" eyebrow="Verified doctors, worldwide">
			<GlobalCarePage />
		</HealthShell>
	);
}

export function JoinApp() {
	return (
		<HealthShell title="Create your account" eyebrow="Join Scriband Health">
			<JoinPage />
		</HealthShell>
	);
}

export function DoctorProfileApp({ doctorId }: { doctorId: string }) {
	return (
		<HealthShell title="Doctor profile" eyebrow="Find a Doctor">
			<DoctorProfilePage doctorId={doctorId} />
		</HealthShell>
	);
}
