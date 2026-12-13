// Shared helpers: password hashing (PBKDF2 via WebCrypto), AES-GCM file
// encryption, session token utilities, and response formatters.

const b64 = (buf: ArrayBuffer | Uint8Array): string => {
	const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
	let s = "";
	for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
	return btoa(s);
};

const unb64 = (s: string): Uint8Array => {
	const bin = atob(s);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
};

const hex = (buf: ArrayBuffer | Uint8Array): string =>
	[...(buf instanceof Uint8Array ? buf : new Uint8Array(buf))]
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");

export function randomToken(bytes = 32): string {
	const arr = new Uint8Array(bytes);
	crypto.getRandomValues(arr);
	return hex(arr);
}

const PBKDF2_ITERATIONS = 120_000;

export async function hashPassword(password: string): Promise<string> {
	const salt = new Uint8Array(16);
	crypto.getRandomValues(salt);
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
		"deriveBits",
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
		key,
		256,
	);
	return `pbkdf2$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(bits)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [algo, iterStr, saltB64, hashB64] = stored.split("$");
	if (algo !== "pbkdf2") return false;
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
		"deriveBits",
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: "PBKDF2", hash: "SHA-256", salt: unb64(saltB64), iterations: Number(iterStr) },
		key,
		256,
	);
	return b64(bits) === hashB64;
}

// --- File encryption: AES-256-GCM, key = SHA-256(FILE_ENCRYPTION_SECRET) ---

async function fileKey(): Promise<CryptoKey> {
	const secret = process.env.FILE_ENCRYPTION_SECRET || "scriband-dev-file-key";
	const material = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
	return crypto.subtle.importKey("raw", material, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptBytes(data: ArrayBuffer): Promise<{ cipher: Uint8Array; nonce: string }> {
	const nonce = new Uint8Array(12);
	crypto.getRandomValues(nonce);
	const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, await fileKey(), data);
	return { cipher: new Uint8Array(cipher), nonce: b64(nonce) };
}

export async function decryptBytes(cipher: ArrayBuffer, nonceB64: string): Promise<ArrayBuffer> {
	return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(nonceB64) }, await fileKey(), cipher);
}

// --- Formatting ---

export function publicUser(u: any) {
	return {
		id: u._id,
		email: u.email,
		role: u.role,
		firstName: u.firstName,
		lastName: u.lastName,
		isVerified: u.isVerified,
	};
}

export function formatDoctor(d: any, user?: any) {
	return {
		id: d._id,
		name: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : d.name || "",
		specialization: d.specialization,
		rating: d.rating,
		consultationFee: d.consultationFee,
		avatarUrl: user?.avatarUrl,
		experienceYears: d.experienceYears,
		availableForOnline: d.availableForOnline,
		languages: d.languages,
		bio: d.bio,
		country: d.country,
		verified: d.verified,
	};
}

export function formatFile(f: any) {
	return {
		id: f._id,
		trackingId: f.trackingId,
		fileName: f.fileName,
		fileType: f.fileType,
		fileSize: f.fileSize,
		uploadedBy: f.uploadedBy,
		createdAt: new Date(f._creationTime).toISOString(),
	};
}

export function formatRequest(req: any, doctor?: any, doctorUser?: any, files?: any[]) {
	return {
		id: req._id,
		requestType: req.requestType,
		specialization: req.specialization,
		consultationType: req.consultationType,
		preferredDate: req.preferredDate,
		preferredLanguage: req.preferredLanguage,
		preferredTimes: req.preferredTimes,
		reason: req.reason,
		descriptionHtml: req.descriptionHtml,
		diagnosisReport: req.diagnosisReport,
		reportFindings: req.reportFindings,
		reportRecommendations: req.reportRecommendations,
		reportPrescriptions: req.reportPrescriptions,
		reportFollowUp: req.reportFollowUp,
		reportIssuedAt: req.reportIssuedAt ? new Date(req.reportIssuedAt).toISOString() : undefined,
		status: req.status,
		paymentStatus: req.paymentStatus,
		quotedPrice: req.quotedPrice,
		priceQuotedAt: req.priceQuotedAt ? new Date(req.priceQuotedAt).toISOString() : undefined,
		paidAt: req.paidAt ? new Date(req.paidAt).toISOString() : undefined,
		doctorResponse: req.doctorResponse,
		doctorRespondedAt: req.doctorRespondedAt ? new Date(req.doctorRespondedAt).toISOString() : undefined,
		meetingUrl: req.meetingUrl ?? null,
		hasReport: !!req.diagnosisReport,
		reportReady: req.status === "REPORT_READY" || req.status === "COMPLETED",
		secureAccessToken: req.secureAccessToken,
		createdAt: new Date(req._creationTime).toISOString(),
		updatedAt: new Date(req._creationTime).toISOString(),
		doctor: doctor
			? {
					id: doctor._id,
					name: doctorUser ? `${doctorUser.firstName || ""} ${doctorUser.lastName || ""}`.trim() : "",
					specialization: doctor.specialization,
					rating: doctor.rating,
				}
			: null,
		files: (files || []).map(formatFile),
	};
}
