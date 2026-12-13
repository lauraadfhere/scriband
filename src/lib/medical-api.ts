export type MedicalRole = "PATIENT" | "DOCTOR" | "ADMIN";

export type MedicalUser = {
	id: string;
	email: string;
	role: MedicalRole;
	firstName?: string;
	lastName?: string;
};

export type MedicalSession = {
	token: string;
	user: MedicalUser;
};

const SESSION_KEY = "scriband.health.session";
const API_URL = (import.meta.env.PUBLIC_API_URL || "https://striped-flamingo-166.convex.site").replace(/\/$/, "");

export function readMedicalSession(): MedicalSession | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(SESSION_KEY);
		if (!raw) return null;
		const session = JSON.parse(raw) as MedicalSession;
		return session?.token && session?.user?.role ? session : null;
	} catch {
		return null;
	}
}

export function storeMedicalSession(session: MedicalSession): void {
	window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearMedicalSession(): void {
	window.localStorage.removeItem(SESSION_KEY);
}

async function parseResponse<T>(response: Response): Promise<T> {
	const payload = (await response.json().catch(() => null)) as
		| (T & { message?: string | string[] })
		| null;
	if (!response.ok) {
		const message = Array.isArray(payload?.message)
			? payload.message.join(" ")
			: payload?.message;
		throw new Error(message || `Request failed (${response.status})`);
	}
	return payload as T;
}

export async function medicalPublicRequest<T>(path: string): Promise<T> {
	const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`);
	return parseResponse<T>(response);
}

export async function medicalLogin(email: string, password: string): Promise<MedicalSession> {
	const response = await fetch(`${API_URL}/auth/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
	});
	return parseResponse<MedicalSession>(response);
}

export async function medicalRegister(input: {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
}): Promise<MedicalSession> {
	const response = await fetch(`${API_URL}/auth/register`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	return parseResponse<MedicalSession>(response);
}

export const MEDICAL_API_URL = API_URL;

/** Seeded demo accounts (see backend/prisma/seed.ts). Password: Demo123! */
export const DEMO_ACCOUNTS: {
	key: "patient" | "doctor" | "admin";
	label: string;
	email: string;
	password: string;
	role: MedicalRole;
}[] = [
	{ key: "patient", label: "Patient demo", email: "patient@demo.com", password: "Demo123!", role: "PATIENT" },
	{ key: "doctor", label: "Doctor demo", email: "doctor@demo.com", password: "Demo123!", role: "DOCTOR" },
	{ key: "admin", label: "Admin demo", email: "admin@demo.com", password: "Demo123!", role: "ADMIN" },
];

export function dashboardPath(role: MedicalRole): string {
	return `/dashboard/${role.toLowerCase()}`;
}

export async function medicalDownload(path: string, token: string): Promise<void> {
	const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`, {
		headers: { Authorization: `Bearer ${token}` },
	});
	if (!response.ok) {
		await parseResponse(response);
		return;
	}
	const blob = await response.blob();
	const disposition = response.headers.get("Content-Disposition") || "";
	const match = disposition.match(/filename="?([^";]+)"?/i);
	const anchor = document.createElement("a");
	anchor.href = URL.createObjectURL(blob);
	anchor.download = match ? decodeURIComponent(match[1]) : "medical-file";
	anchor.click();
	URL.revokeObjectURL(anchor.href);
}

export async function medicalViewUrl(
	path: string,
	token: string,
): Promise<{ url: string; fileName: string; fileType: string }> {
	const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`, {
		headers: { Authorization: `Bearer ${token}` },
	});
	if (!response.ok) {
		await parseResponse(response);
		throw new Error("Could not open file.");
	}
	const blob = await response.blob();
	const disposition = response.headers.get("Content-Disposition") || "";
	const match = disposition.match(/filename="?([^";]+)"?/i);
	return {
		url: URL.createObjectURL(blob),
		fileName: match ? decodeURIComponent(match[1]) : "document",
		fileType: blob.type || "",
	};
}

export async function medicalUpload<T>(
	path: string,
	token: string,
	form: FormData,
): Promise<T> {
	const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`, {
		method: "POST",
		headers: { Authorization: `Bearer ${token}` },
		body: form,
	});
	return parseResponse<T>(response);
}

export async function medicalRequest<T>(
	path: string,
	token: string,
	init: RequestInit = {},
): Promise<T> {
	const response = await fetch(`${API_URL}/${path.replace(/^\//, "")}`, {
		...init,
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
			...init.headers,
		},
	});
	return parseResponse<T>(response);
}
