import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import {
	decryptBytes,
	encryptBytes,
	hashPassword,
	verifyPassword,
} from "./lib";

const http = httpRouter();

// ---------- helpers ----------

const CORS = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type, Authorization",
	"Access-Control-Max-Age": "86400",
};

function json(data: any, status = 200, extra: Record<string, string> = {}) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "Content-Type": "application/json", ...CORS, ...extra },
	});
}

function err(message: string, status = 400) {
	return json({ message }, status);
}

function bearer(request: Request): string | null {
	const h = request.headers.get("Authorization") || "";
	return h.startsWith("Bearer ") ? h.slice(7) : null;
}

async function authUser(ctx: any, request: Request) {
	const token = bearer(request);
	if (!token) return null;
	return ctx.runQuery(internal.data.userForToken, { token });
}

async function body(request: Request): Promise<any> {
	try {
		return await request.json();
	} catch {
		return {};
	}
}

const INLINE_TYPES = /^(image\/|application\/pdf|text\/)/;

// ---------- CORS preflight ----------

http.route({
	pathPrefix: "/",
	method: "OPTIONS",
	handler: httpAction(async () => new Response(null, { status: 204, headers: CORS })),
});

// ---------- Health ----------

http.route({
	path: "/health",
	method: "GET",
	handler: httpAction(async () => json({ status: "ok", service: "scriband-api", time: new Date().toISOString() })),
});

// ---------- Auth ----------

http.route({
	path: "/auth/login",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const { email, password } = await body(request);
		if (!email || !password) return err("Email and password are required");
		const user = await ctx.runQuery(internal.data.userByEmail, { email });
		if (!user || !user.isActive) return err("Invalid credentials", 401);
		if (!(await verifyPassword(password, user.passwordHash))) return err("Invalid credentials", 401);
		const token = await ctx.runMutation(internal.data.createSession, { userId: user._id });
		return json({
			user: {
				id: user._id,
				email: user.email,
				role: user.role,
				firstName: user.firstName,
				lastName: user.lastName,
				isVerified: user.isVerified,
			},
			token,
		});
	}),
});

http.route({
	path: "/auth/register",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const { email, password, firstName, lastName } = await body(request);
		if (!email || !password) return err("Email and password are required");
		if (String(password).length < 8) return err("Password must be at least 8 characters");
		const existing = await ctx.runQuery(internal.data.userByEmail, { email });
		if (existing) return err("An account with this email already exists", 409);
		const passwordHash = await hashPassword(password);
		const user = await ctx.runMutation(internal.data.createUser, {
			email,
			passwordHash,
			firstName: firstName || "",
			lastName: lastName || "",
		});
		const token = await ctx.runMutation(internal.data.createSession, { userId: user.id });
		return json({ user, token, message: "Registration successful!" }, 201);
	}),
});

// ---------- Doctors ----------

http.route({
	path: "/doctors",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const url = new URL(request.url);
		const doctors = await ctx.runQuery(internal.data.listDoctors, {
			specialization: url.searchParams.get("specialization") || undefined,
		});
		return json({ doctors });
	}),
});

http.route({
	pathPrefix: "/doctors/",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const id = new URL(request.url).pathname.split("/").pop()!;
		const doctor = await ctx.runQuery(internal.data.getDoctor, { id });
		if (!doctor) return err("Doctor not found", 404);
		return json(doctor);
	}),
});

// ---------- Consultation requests ----------

http.route({
	path: "/consultation/requests",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		if (me.role !== "PATIENT" && me.role !== "ADMIN") return err("Only patients can create requests", 403);
		const input = await body(request);
		if (!input.reason || !input.specialization) return err("Reason and specialization are required");
		try {
			const result = await ctx.runMutation(internal.data.createRequest, { userId: me._id, ...input });
			return json(result, 201);
		} catch (e: any) {
			return err(e.message || "Could not create request");
		}
	}),
});

http.route({
	path: "/consultation/requests",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.listPatientRequests, { userId: me._id }));
	}),
});

http.route({
	path: "/consultation/requests/doctor",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.listDoctorRequests, { userId: me._id }));
	}),
});

http.route({
	pathPrefix: "/consultation/requests/",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const parts = new URL(request.url).pathname.split("/").filter(Boolean);
		const id = parts[2];
		if (parts.length === 4 && parts[3] === "messages") {
			const result: any = await ctx.runQuery(internal.data.listMessages, {
				requestId: id,
				userId: me._id,
				role: me.role,
			});
			if (result?.error === "not_found") return err("Request not found", 404);
			if (result?.error === "forbidden") return err("Forbidden", 403);
			await ctx.runMutation(internal.data.markMessagesRead, { requestId: id, userId: me._id });
			return json(result);
		}
		const result: any = await ctx.runQuery(internal.data.getRequest, { id, userId: me._id, role: me.role });
		if (result === "forbidden") return err("Forbidden", 403);
		if (!result) return err("Request not found", 404);
		return json(result);
	}),
});

http.route({
	pathPrefix: "/consultation/requests/",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const parts = new URL(request.url).pathname.split("/").filter(Boolean);
		const id = parts[2];
		const sub = parts[3];
		const input = await body(request);
		const run = async (fn: any, args: any) => {
			const r: any = await ctx.runMutation(fn, args);
			if (r?.error === "not_found") return err("Request not found", 404);
			if (r?.error) return err(r.error === "forbidden" ? "Forbidden" : r.error, r.error === "forbidden" ? 403 : 400);
			return json(r);
		};
		if (sub === "messages") {
			if (!input.body?.trim()) return err("Message body is required");
			return run(internal.data.sendMessage, { requestId: id, userId: me._id, role: me.role, body: input.body });
		}
		if (sub === "pay") return run(internal.data.payRequest, { id, userId: me._id });
		if (sub === "respond") return run(internal.data.respondToRequest, { id, userId: me._id, response: input.response });
		if (sub === "quote") return run(internal.data.quoteRequest, { id, userId: me._id, price: Number(input.price ?? input.quotedPrice) });
		if (sub === "report") return run(internal.data.submitReport, { id, userId: me._id, ...input });
		return err("Unknown action", 404);
	}),
});

// ---------- File upload / download ----------

const MAX_FILE = 10 * 1024 * 1024;

http.route({
	path: "/consultation/files/upload",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		let form: FormData;
		try {
			form = await request.formData();
		} catch {
			return err("Expected multipart form data");
		}
		const requestId = String(form.get("consultationRequestId") || "");
		const uploads = form.getAll("files").filter((f): f is File => f instanceof File);
		if (!requestId || uploads.length === 0) return err("consultationRequestId and files are required");

		const stored: { storageId: string; file: File; nonce: string }[] = [];
		for (const file of uploads) {
			if (file.size > MAX_FILE) return err(`${file.name} exceeds the 10 MB limit`);
			const { cipher, nonce } = await encryptBytes(await file.arrayBuffer());
			const storageId = await ctx.storage.store(new Blob([cipher], { type: "application/octet-stream" }));
			stored.push({ storageId: storageId as unknown as string, file, nonce });
		}
		const files = [];
		for (const { storageId, file, nonce } of stored) {
			const result: any = await ctx.runMutation(internal.data.createFileRecord, {
				requestId,
				userId: me._id,
				role: me.role,
				storageId: storageId as any,
				fileName: file.name,
				fileType: file.type || "application/octet-stream",
				fileSize: file.size,
				nonce,
			});
			if (result?.error) return err(result.error, result.error === "forbidden" ? 403 : 400);
			files.push(result);
		}
		return json({ filesUploaded: files.length, files }, 201);
	}),
});

http.route({
	pathPrefix: "/consultation/files/",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const url = new URL(request.url);
		const parts = url.pathname.split("/").filter(Boolean);
		const id = parts[2];
		const inline = url.searchParams.get("inline") === "1";
		const file: any = await ctx.runQuery(internal.data.getFileForUser, {
			id,
			userId: me._id,
			role: me.role,
		});
		if (file === "forbidden") return err("Forbidden", 403);
		if (!file) return err("File not found", 404);
		await ctx.runMutation(internal.data.auditFileView, { id, userId: me._id, role: me.role });
		const blob = await ctx.storage.get(file.storageId);
		if (!blob) return err("File data missing", 404);
		let data: ArrayBuffer;
		try {
			data = await decryptBytes(await blob.arrayBuffer(), file.nonce);
		} catch {
			return err("File could not be decrypted", 500);
		}
		const disposition =
			inline && INLINE_TYPES.test(file.fileType) ? "inline" : "attachment";
		return new Response(data, {
			headers: {
				...CORS,
				"Content-Type": file.fileType,
				"Content-Disposition": `${disposition}; filename="${encodeURIComponent(file.fileName)}"`,
				"X-Content-Type-Options": "nosniff",
				"Cache-Control": "private, no-store",
			},
		});
	}),
});

// ---------- Appointments ----------

http.route({
	path: "/appointments",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.listAppointments, { userId: me._id, role: me.role }));
	}),
});

http.route({
	pathPrefix: "/appointments/",
	method: "PATCH",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const parts = new URL(request.url).pathname.split("/").filter(Boolean);
		const id = parts[1];
		const action = parts[2];
		if (action === "cancel") {
			const r: any = await ctx.runMutation(internal.data.setRequestStatus, {
				id, userId: me._id, role: me.role, status: "CANCELLED",
			});
			if (r?.error) return err(r.error, r.error === "forbidden" ? 403 : 404);
			return json({ ok: true });
		}
		if (action === "reschedule") {
			const { date, preferredDate } = await body(request);
			const newDate = date || preferredDate;
			if (!newDate) return err("A new date is required");
			const r: any = await ctx.runMutation(internal.data.setRequestStatus, {
				id, userId: me._id, role: me.role, status: "IN_PROGRESS", preferredDate: newDate,
			});
			if (r?.error) return err(r.error, r.error === "forbidden" ? 403 : 404);
			return json({ ok: true });
		}
		return err("Unknown action", 404);
	}),
});

// ---------- Records ----------

for (const [path, kind] of [
	["/records/medical", "record"],
	["/records/prescriptions", "prescription"],
	["/records/lab-results", "lab"],
] as const) {
	http.route({
		path,
		method: "GET",
		handler: httpAction(async (ctx, request) => {
			const me = await authUser(ctx, request);
			if (!me) return err("Unauthorized", 401);
			return json(await ctx.runQuery(internal.data.listRecords, { userId: me._id, kind }));
		}),
	});
}

// ---------- Privacy ----------

http.route({
	path: "/privacy/access-log",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.accessLog, { userId: me._id }));
	}),
});

http.route({
	path: "/privacy/export",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.exportUserData, { userId: me._id }));
	}),
});

http.route({
	path: "/privacy/deletion-request",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const { reason } = await body(request);
		return json(await ctx.runMutation(internal.data.requestDeletion, { userId: me._id, reason }));
	}),
});

// ---------- Global care ----------

const COUNTRIES = [
	{ code: "DZ", name: "Algeria" }, { code: "FR", name: "France" }, { code: "DE", name: "Germany" },
	{ code: "ES", name: "Spain" }, { code: "GB", name: "United Kingdom" }, { code: "US", name: "United States" },
	{ code: "CA", name: "Canada" }, { code: "AE", name: "United Arab Emirates" }, { code: "SA", name: "Saudi Arabia" },
	{ code: "MA", name: "Morocco" }, { code: "TN", name: "Tunisia" }, { code: "EG", name: "Egypt" },
	{ code: "TR", name: "Turkiye" }, { code: "IN", name: "India" }, { code: "PK", name: "Pakistan" },
	{ code: "BR", name: "Brazil" }, { code: "JP", name: "Japan" }, { code: "AU", name: "Australia" },
];

const BLOCKED_PAIRS: [string, string][] = [];

http.route({
	path: "/global/countries",
	method: "GET",
	handler: httpAction(async (_ctx, request) => {
		const url = new URL(request.url);
		const patientCountry = url.searchParams.get("patientCountry");
		if (patientCountry) {
			const blockedDoctorCountries = BLOCKED_PAIRS.filter(([p]) => p === patientCountry).map(([, d]) => d);
			return json({ blockedDoctorCountries });
		}
		return json({ countries: COUNTRIES });
	}),
});

// ---------- AI assistant ----------

const SYSTEM_PROMPT =
	"You are Scriband's navigation assistant. Help users find doctors, book consultations, and understand platform features. Never provide medical diagnosis or treatment advice — direct users to book a consultation for anything clinical. Keep answers short.";

http.route({
	path: "/ai/assistant",
	method: "POST",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		const { message, history } = await body(request);
		if (!message?.trim()) return err("Message is required");
		const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
		const token = process.env.CLOUDFLARE_API_TOKEN;
		const model = process.env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.1-8b-instruct";
		if (!accountId || !token) {
			return json({
				answer:
					"AI assistant is being configured. In the meantime: use 'Find a Doctor' to browse specialists, 'New Consultation' to start a case, and 'My Cases' to track reports.",
			});
		}
		try {
			const res = await fetch(
				`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
				{
					method: "POST",
					headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
					body: JSON.stringify({
						messages: [
							{ role: "system", content: SYSTEM_PROMPT },
							...(Array.isArray(history) ? history.slice(-8) : []),
							{ role: "user", content: message },
						],
					}),
				},
			);
			const data: any = await res.json();
			const answer = data?.result?.response || data?.result?.text;
			if (!answer) throw new Error("empty");
			return json({ answer });
		} catch {
			return json({
				answer: "I could not reach the AI service right now. A human doctor can help via 'New Consultation'.",
			});
		}
	}),
});

// ---------- Dashboards ----------

for (const [path, fn] of [
	["/dashboard/patient", internal.data.patientDashboard],
	["/dashboard/doctor", internal.data.doctorDashboard],
] as const) {
	http.route({
		path,
		method: "GET",
		handler: httpAction(async (ctx, request) => {
			const me = await authUser(ctx, request);
			if (!me) return err("Unauthorized", 401);
			return json(await ctx.runQuery(fn as any, { userId: me._id }));
		}),
	});
}

http.route({
	path: "/dashboard/admin",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		if (me.role !== "ADMIN") return err("Forbidden", 403);
		return json(await ctx.runQuery(internal.data.adminDashboard, {}));
	}),
});

// ---------- Notifications ----------

http.route({
	path: "/notifications/unread-count",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me) return err("Unauthorized", 401);
		return json(await ctx.runQuery(internal.data.unreadCount, { userId: me._id }));
	}),
});

// ---------- Admin ----------

http.route({
	path: "/admin/users",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me || me.role !== "ADMIN") return err("Forbidden", 403);
		const url = new URL(request.url);
		return json(await ctx.runQuery(internal.data.adminUsers, { role: url.searchParams.get("role") || undefined }));
	}),
});

http.route({
	path: "/admin/doctors",
	method: "GET",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me || me.role !== "ADMIN") return err("Forbidden", 403);
		return json(await ctx.runQuery(internal.data.adminDoctors, {}));
	}),
});

http.route({
	pathPrefix: "/admin/",
	method: "PATCH",
	handler: httpAction(async (ctx, request) => {
		const me = await authUser(ctx, request);
		if (!me || me.role !== "ADMIN") return err("Forbidden", 403);
		const parts = new URL(request.url).pathname.split("/").filter(Boolean);
		const input = await body(request);
		if (parts[1] === "users" && parts[3] === "active") {
			await ctx.runMutation(internal.data.adminSetUserActive, { id: parts[2], isActive: !!input.isActive });
			return json({ ok: true });
		}
		if (parts[1] === "doctors" && parts[3] === "verify") {
			await ctx.runMutation(internal.data.adminSetDoctorVerified, { id: parts[2], verified: !!input.verified });
			return json({ ok: true });
		}
		return err("Unknown admin action", 404);
	}),
});

export default http;
