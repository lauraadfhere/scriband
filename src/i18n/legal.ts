import type { Locale } from "./locales";

export type LegalSection = {
	title: string;
	paragraphs?: string[];
	items?: string[];
};

export type LegalDoc = {
	key: "terms" | "cookies" | "data-protection";
	title: string;
	description: string;
	updated: string;
	sections: LegalSection[];
};

const terms: LegalDoc = {
	key: "terms",
	title: "Terms of Service",
	description: "The rules for using the Scriband Health platform.",
	updated: "Last updated: December 2026",
	sections: [
		{
			title: "1. About Scriband Health",
			paragraphs: [
				"Scriband Health is a remote healthcare platform that lets patients submit medical documents, connect with verified doctors, and receive medical guidance online. The platform is operated for non-emergency care only.",
				"By creating an account or using the platform you agree to these Terms of Service and to our Privacy & Security and Data Protection policies.",
			],
		},
		{
			title: "2. Not emergency care",
			paragraphs: [
				"Scriband Health is not an emergency service and is not a substitute for emergency medical care.",
				"If you believe you are experiencing a medical emergency — such as chest pain, difficulty breathing, severe bleeding, or loss of consciousness — call your local emergency number or go to the nearest emergency department immediately.",
			],
		},
		{
			title: "3. Accounts and eligibility",
			items: [
				"You must be at least 18 years old, or use the platform under the supervision of a parent or legal guardian.",
				"You are responsible for keeping your sign-in credentials confidential and for all activity under your account.",
				"All information you provide must be accurate and kept up to date.",
				"Doctors on the platform are independently verified before they can receive cases. Only approved doctors appear in the directory.",
			],
		},
		{
			title: "4. Medical guidance disclaimer",
			paragraphs: [
				"Reports, recommendations, and prescriptions issued through Scriband Health are provided by licensed doctors based on the information and documents you submit. The quality of guidance depends on the accuracy of what you share.",
				"The AI Health Assistant provides navigation help and general guidance only. It does not diagnose conditions, prescribe medication, or replace a consultation with a qualified doctor.",
			],
		},
		{
			title: "5. Acceptable use",
			items: [
				"Do not upload documents that do not belong to you without authorization.",
				"Do not use the platform to seek emergency care or to obtain prescriptions through deception.",
				"Do not attempt to access another patient's records or interfere with platform security.",
				"Do not scrape, resell, or misuse doctor or patient data.",
			],
		},
		{
			title: "6. Payments",
			paragraphs: [
				"Some consultations require payment before the doctor review begins. Quoted prices are shown before you pay, and payment status is tracked on your case.",
				"Payments are processed by third-party payment providers. Scriband Health does not store your full card details.",
			],
		},
		{
			title: "7. Intellectual property",
			paragraphs: [
				"The Scriband name, logo, and platform software are the property of Scriband Health. Your medical documents remain yours — you grant us only the rights needed to store, protect, and share them with your care team.",
			],
		},
		{
			title: "8. Limitation of liability",
			paragraphs: [
				"The platform is provided as is. To the extent permitted by law, Scriband Health is not liable for decisions made based on incomplete information submitted by users, for third-party services (video, payments, notifications), or for indirect damages.",
			],
		},
		{
			title: "9. Governing law",
			paragraphs: [
				"These terms are governed by the laws of the People's Democratic Republic of Algeria, including Law 18-07 on the protection of personal data as amended.",
			],
		},
		{
			title: "10. Contact",
			paragraphs: [
				"Questions about these terms can be sent through our Contact page or to contact@scriband.health.",
			],
		},
	],
};

const cookies: LegalDoc = {
	key: "cookies",
	title: "Cookie Policy",
	description: "How Scriband Health uses cookies and similar technologies.",
	updated: "Last updated: December 2026",
	sections: [
		{
			title: "1. What we use",
			paragraphs: [
				"Scriband Health uses a small number of cookies and browser storage entries to keep the platform working. We do not use advertising trackers.",
			],
		},
		{
			title: "2. Strictly necessary storage",
			items: [
				"Authentication session — keeps you signed in to the patient, doctor, and admin portals.",
				"Language preference — remembers the locale you selected so pages load in your language.",
				"Security tokens — short-lived tokens used to protect forms and file downloads.",
			],
		},
		{
			title: "3. Preference storage",
			paragraphs: [
				"We store your cookie consent choice and interface preferences (such as dismissed notices) in your browser's local storage. These stay on your device.",
			],
		},
		{
			title: "4. Third-party services",
			paragraphs: [
				"Payment processing and video consultation providers may set their own cookies when you use those features. Those are governed by the provider's own policies.",
			],
		},
		{
			title: "5. Managing cookies",
			paragraphs: [
				"You can clear or block cookies in your browser settings at any time. Blocking strictly necessary storage will prevent sign-in and secure areas of the platform from working.",
			],
		},
	],
};

const dataProtection: LegalDoc = {
	key: "data-protection",
	title: "Data Protection",
	description: "How your health data is stored, protected, and controlled — in line with Algerian Law 18-07.",
	updated: "Last updated: December 2026",
	sections: [
		{
			title: "1. Legal framework",
			paragraphs: [
				"Scriband Health processes health data in accordance with Algerian Law 18-07 on the protection of individuals in the processing of personal data, as amended by Law 25-11.",
				"Health data is sensitive data. It is processed only with your explicit consent and only to deliver the services you request.",
			],
		},
		{
			title: "2. What we store",
			items: [
				"Account data — name, email, role, and profile details.",
				"Medical case data — symptoms, descriptions, and preferences you submit.",
				"Uploaded documents — encrypted medical files linked to your cases.",
				"Clinical reports — diagnoses, findings, recommendations, and prescriptions written by your doctor.",
				"Audit records — a log of every access to your records.",
			],
		},
		{
			title: "3. How it is protected",
			items: [
				"Every uploaded document is encrypted with AES-256-GCM using a unique per-file key, wrapped by a server master key.",
				"Documents are stored in private object storage — never publicly reachable.",
				"Every view and download of a medical file is recorded in the audit log, which you can review on the Privacy & Security page.",
				"Access is checked on the server for every request — patients can only open their own records.",
			],
		},
		{
			title: "4. Your rights",
			items: [
				"Access — review your records and access history at any time.",
				"Export — download a full export of your data from the Privacy & Security page.",
				"Correction — update your profile information.",
				"Deletion — request account and data deletion from the Privacy & Security page.",
				"Consent — grant and revoke consents, including for international data transfers.",
			],
		},
		{
			title: "5. International transfers",
			paragraphs: [
				"Remote consultations with doctors in other countries may require transferring your case data abroad. Such transfers require separate explicit consent and, where required, authorization from the ANPDP under Law 18-07.",
				"Country pairs where cross-border care is not permitted are blocked in the system — see the Global Care page.",
			],
		},
		{
			title: "6. Retention",
			paragraphs: [
				"Medical records are kept for the duration required by applicable health-record rules and until you request deletion. Audit logs are kept to demonstrate compliance.",
			],
		},
		{
			title: "7. Contact and complaints",
			paragraphs: [
				"For data protection questions or requests, use the Contact page or email contact@scriband.health. You may also raise concerns with the ANPDP.",
			],
		},
	],
};

const docs: Record<LegalDoc["key"], LegalDoc> = {
	terms,
	cookies,
	"data-protection": dataProtection,
};

/** English source of truth for now; other locales fall back until translated. */
export function getLegalDoc(_locale: Locale | string | undefined, key: LegalDoc["key"]): LegalDoc {
	return docs[key];
}
