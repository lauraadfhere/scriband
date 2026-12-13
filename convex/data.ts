import { internalMutation, internalQuery, mutation } from "./_generated/server";
import { v } from "convex/values";
import { formatDoctor, formatFile, formatRequest, publicUser, randomToken } from "./lib";

// ---------- Auth ----------

export const userForToken = internalQuery({
	args: { token: v.string() },
	handler: async (ctx, { token }) => {
		const session = await ctx.db
			.query("sessions")
			.withIndex("by_token", (q) => q.eq("token", token))
			.unique();
		if (!session || session.expiresAt < Date.now()) return null;
		const user = await ctx.db.get(session.userId);
		if (!user || !user.isActive) return null;
		return { ...publicUser(user), _id: user._id };
	},
});

export const userByEmail = internalQuery({
	args: { email: v.string() },
	handler: async (ctx, { email }) => {
		const user = await ctx.db
			.query("users")
			.withIndex("by_email", (q) => q.eq("email", email.toLowerCase()))
			.unique();
		return user;
	},
});

export const createSession = internalMutation({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const token = `scr_${randomToken(32)}`;
		await ctx.db.insert("sessions", {
			token,
			userId,
			expiresAt: Date.now() + 30 * 24 * 3600 * 1000,
		});
		await ctx.db.patch(userId, { lastLoginAt: Date.now() });
		return token;
	},
});

export const createUser = internalMutation({
	args: {
		email: v.string(),
		passwordHash: v.string(),
		firstName: v.string(),
		lastName: v.string(),
	},
	handler: async (ctx, args) => {
		const userId = await ctx.db.insert("users", {
			email: args.email.toLowerCase(),
			passwordHash: args.passwordHash,
			role: "PATIENT",
			firstName: args.firstName,
			lastName: args.lastName,
			isActive: true,
			isVerified: true,
		});
		await ctx.db.insert("patients", { userId });
		const user = await ctx.db.get(userId);
		return publicUser(user);
	},
});

// ---------- Doctors ----------

export const listDoctors = internalQuery({
	args: { specialization: v.optional(v.string()) },
	handler: async (ctx, { specialization }) => {
		const doctors = await ctx.db.query("doctors").collect();
		const out = [];
		for (const d of doctors.filter((d) => d.verified)) {
			if (
				specialization &&
				!d.specialization.some((s) => s.toLowerCase() === specialization.toLowerCase())
			)
				continue;
			const user = await ctx.db.get(d.userId);
			out.push(formatDoctor(d, user));
		}
		out.sort((a, b) => b.rating - a.rating);
		return out;
	},
});

export const getDoctor = internalQuery({
	args: { id: v.string() },
	handler: async (ctx, { id }) => {
		const d = await ctx.db.get(id as any);
		if (!d) return null;
		const user = await ctx.db.get(d.userId);
		return formatDoctor(d, user);
	},
});

// ---------- Consultation requests ----------

async function patientForUser(ctx: any, userId: any) {
	const p = await ctx.db
		.query("patients")
		.withIndex("by_user", (q) => q.eq("userId", userId))
		.unique();
	return p;
}

async function doctorForUser(ctx: any, userId: any) {
	return ctx.db
		.query("doctors")
		.withIndex("by_user", (q) => q.eq("userId", userId))
		.unique();
}

async function notify(ctx: any, userId: any, type: string, title: string, body: string) {
	if (!userId) return;
	await ctx.db.insert("notifications", { userId, type, title, body });
}

async function audit(
	ctx: any,
	actor: { _id: any; role: string } | null,
	action: string,
	resourceType?: string,
	resourceId?: string,
	metadata?: any,
) {
	await ctx.db.insert("auditLogs", {
		actorId: actor?._id,
		actorRole: actor?.role,
		action,
		resourceType,
		resourceId,
		metadata,
	});
}

export const createRequest = internalMutation({
	args: {
		userId: v.id("users"),
		doctorId: v.optional(v.string()),
		requestType: v.string(),
		specialization: v.string(),
		consultationType: v.string(),
		preferredDate: v.optional(v.string()),
		preferredLanguage: v.optional(v.string()),
		preferredTimes: v.optional(v.string()),
		reason: v.string(),
		descriptionHtml: v.optional(v.string()),
		consentAccepted: v.optional(v.boolean()),
		privacyPolicyAccepted: v.optional(v.boolean()),
		fileSharingConsent: v.optional(v.boolean()),
	},
	handler: async (ctx, args) => {
		const patient = await patientForUser(ctx, args.userId);
		if (!patient) throw new Error("Patient profile not found");
		if (!args.consentAccepted || !args.privacyPolicyAccepted)
			throw new Error("Consent and privacy policy acceptance are required");

		const requestId = await ctx.db.insert("requests", {
			patientId: patient._id,
			doctorId: args.doctorId ? (args.doctorId as any) : undefined,
			requestType: args.requestType,
			specialization: args.specialization,
			consultationType: args.consultationType,
			preferredDate: args.preferredDate,
			preferredLanguage: args.preferredLanguage,
			preferredTimes: args.preferredTimes,
			reason: args.reason,
			descriptionHtml: args.descriptionHtml,
			status: "PENDING",
			paymentStatus: "UNPAID",
			secureAccessToken: randomToken(32),
		});

		const consents: [string, string][] = [
			["GENERAL_CONSENT", "I consent to the collection and use of my health information."],
			["PRIVACY_POLICY", "I agree to the privacy policy and terms of service."],
		];
		if (args.fileSharingConsent)
			consents.push(["FILE_SHARING", "I consent to securely share encrypted medical files."]);
		for (const [consentType, consentText] of consents)
			await ctx.db.insert("consents", { userId: args.userId, requestId, consentType, consentText });

		if (args.doctorId) {
			const doctor = await ctx.db.get(args.doctorId as any);
			if (doctor)
				await notify(
					ctx,
					doctor.userId,
					"NEW_CASE",
					"New consultation request",
					args.reason,
				);
		}
		await audit(ctx, { _id: args.userId, role: "PATIENT" }, "CASE_CREATED", "consultation_request", requestId);
		return { id: requestId };
	},
});

async function filesFor(ctx: any, requestId: any) {
	return ctx.db
		.query("files")
		.withIndex("by_request", (q) => q.eq("requestId", requestId))
		.collect();
}

async function doctorTuple(ctx: any, doctorId: any) {
	if (!doctorId) return { doctor: undefined, doctorUser: undefined };
	const doctor = await ctx.db.get(doctorId);
	if (!doctor) return { doctor: undefined, doctorUser: undefined };
	return { doctor, doctorUser: await ctx.db.get(doctor.userId) };
}

export const listPatientRequests = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const patient = await patientForUser(ctx, userId);
		if (!patient) return [];
		const reqs = await ctx.db
			.query("requests")
			.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
			.collect();
		reqs.sort((a, b) => b._creationTime - a._creationTime);
		const out = [];
		for (const r of reqs) {
			const { doctor, doctorUser } = await doctorTuple(ctx, r.doctorId);
			const files = (await filesFor(ctx, r._id)).map((f) => ({
				id: f._id,
				trackingId: f.trackingId,
				fileName: f.fileName,
				fileType: f.fileType,
				createdAt: new Date(f._creationTime).toISOString(),
			}));
			const formatted = formatRequest(r, doctor, doctorUser, files);
			delete (formatted as any).descriptionHtml;
			out.push(formatted);
		}
		return out;
	},
});

export const listDoctorRequests = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const doctor = await doctorForUser(ctx, userId);
		if (!doctor) return [];
		const assigned = await ctx.db
			.query("requests")
			.withIndex("by_doctor", (q) => q.eq("doctorId", doctor._id))
			.collect();
		// Unassigned manual-review cases are visible to all doctors
		const all = await ctx.db.query("requests").collect();
		const open = all.filter((r) => !r.doctorId && r.status === "PENDING");
		const reqs = [...assigned, ...open].sort((a, b) => b._creationTime - a._creationTime);
		const out = [];
		for (const r of reqs) {
			const patient = await ctx.db.get(r.patientId);
			const pUser = patient ? await ctx.db.get(patient.userId) : null;
			const files = await filesFor(ctx, r._id);
			out.push({
				id: r._id,
				patient: {
					id: patient?._id,
					name: pUser ? `${pUser.firstName || ""} ${pUser.lastName || ""}`.trim() : "Patient",
				},
				specialization: r.specialization,
				reason: r.reason,
				status: r.status,
				paymentStatus: r.paymentStatus,
				quotedPrice: r.quotedPrice,
				submitted: new Date(r._creationTime).toISOString(),
				createdAt: new Date(r._creationTime).toISOString(),
				files: files.map(formatFile),
			});
		}
		return out;
	},
});

export const getRequest = internalQuery({
	args: { id: v.string(), userId: v.id("users"), role: v.string() },
	handler: async (ctx, { id, userId, role }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return null;
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isPatient = patient?.userId === userId;
		const isDoctor = doctor?.userId === userId;
		if (!isPatient && !isDoctor && role !== "ADMIN") return "forbidden" as const;
		const files = await filesFor(ctx, req._id);
		const { doctorUser } = await doctorTuple(ctx, req.doctorId);
		const formatted = formatRequest(req, doctor, doctorUser, files);
		(formatted as any).patient = {
			name: patient ? undefined : undefined,
		};
		const pUser = patient ? await ctx.db.get(patient.userId) : null;
		(formatted as any).patient = pUser
			? { name: `${pUser.firstName || ""} ${pUser.lastName || ""}`.trim() }
			: null;
		return formatted;
	},
});

export const respondToRequest = internalMutation({
	args: { id: v.string(), userId: v.id("users"), response: v.optional(v.string()) },
	handler: async (ctx, { id, userId, response }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return { error: "not_found" };
		const doctor = await doctorForUser(ctx, userId);
		if (!doctor) return { error: "not_doctor" };
		if (req.doctorId && String(req.doctorId) !== String(doctor._id)) return { error: "forbidden" };
		await ctx.db.patch(req._id, {
			doctorId: doctor._id,
			status: "IN_PROGRESS",
			doctorResponse: response,
			doctorRespondedAt: Date.now(),
		});
		const patient = await ctx.db.get(req.patientId);
		await notify(ctx, patient?.userId, "CASE_ACCEPTED", "A doctor accepted your case", req.reason);
		await audit(ctx, { _id: userId, role: "DOCTOR" }, "CASE_ACCEPTED", "consultation_request", id);
		return { ok: true };
	},
});

export const quoteRequest = internalMutation({
	args: { id: v.string(), userId: v.id("users"), price: v.number() },
	handler: async (ctx, { id, userId, price }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return { error: "not_found" };
		const doctor = await doctorForUser(ctx, userId);
		if (!doctor) return { error: "not_doctor" };
		await ctx.db.patch(req._id, {
			doctorId: req.doctorId ?? doctor._id,
			quotedPrice: price,
			priceQuotedAt: Date.now(),
		});
		const patient = await ctx.db.get(req.patientId);
		await notify(ctx, patient?.userId, "QUOTE_RECEIVED", "Your case has a price quote", `Quoted: ${price}`);
		return { ok: true };
	},
});

export const payRequest = internalMutation({
	args: { id: v.string(), userId: v.id("users") },
	handler: async (ctx, { id, userId }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return { error: "not_found" };
		const patient = await ctx.db.get(req.patientId);
		if (patient?.userId !== userId) return { error: "forbidden" };
		await ctx.db.patch(req._id, { paymentStatus: "PAID", paidAt: Date.now() });
		await audit(ctx, { _id: userId, role: "PATIENT" }, "CASE_PAID", "consultation_request", id);
		return { ok: true };
	},
});

export const submitReport = internalMutation({
	args: {
		id: v.string(),
		userId: v.id("users"),
		diagnosisReport: v.optional(v.string()),
		reportFindings: v.optional(v.string()),
		reportRecommendations: v.optional(v.string()),
		reportPrescriptions: v.optional(v.any()),
		reportFollowUp: v.optional(v.string()),
		meetingUrl: v.optional(v.string()),
	},
	handler: async (ctx, { id, userId, ...report }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return { error: "not_found" };
		const doctor = await doctorForUser(ctx, userId);
		if (!doctor || String(req.doctorId) !== String(doctor._id)) return { error: "forbidden" };
		await ctx.db.patch(req._id, { ...report, status: "REPORT_READY", reportIssuedAt: Date.now() });
		const patient = await ctx.db.get(req.patientId);
		await notify(ctx, patient?.userId, "REPORT_READY", "Your diagnosis report is ready", req.reason);
		return { ok: true };
	},
});

export const setRequestStatus = internalMutation({
	args: {
		id: v.string(),
		userId: v.id("users"),
		role: v.string(),
		status: v.optional(v.string()),
		preferredDate: v.optional(v.string()),
	},
	handler: async (ctx, { id, userId, role, status, preferredDate }) => {
		const req = await ctx.db.get(id as any);
		if (!req) return { error: "not_found" };
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isParty = patient?.userId === userId || doctor?.userId === userId || role === "ADMIN";
		if (!isParty) return { error: "forbidden" };
		const patch: any = {};
		if (status) patch.status = status;
		if (preferredDate !== undefined) patch.preferredDate = preferredDate;
		await ctx.db.patch(req._id, patch);
		return { ok: true };
	},
});

// ---------- Files ----------

export const createFileRecord = internalMutation({
	args: {
		requestId: v.string(),
		userId: v.id("users"),
		role: v.string(),
		storageId: v.id("_storage"),
		fileName: v.string(),
		fileType: v.string(),
		fileSize: v.number(),
		nonce: v.string(),
	},
	handler: async (ctx, args) => {
		const req = await ctx.db.get(args.requestId as any);
		if (!req) return { error: "not_found" };
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isParty = patient?.userId === args.userId || doctor?.userId === args.userId || args.role === "ADMIN";
		if (!isParty) return { error: "forbidden" };
		if (req.status === "PENDING" && args.role !== "ADMIN")
			return { error: "A doctor must accept the case before files can be shared" };

		let trackingId = "";
		for (let i = 0; i < 5; i++) {
			trackingId = `DOC-${randomToken(4).toUpperCase()}`;
			const exists = await ctx.db
				.query("files")
				.withIndex("by_tracking", (q) => q.eq("trackingId", trackingId!))
				.unique();
			if (!exists) break;
		}
		const fileId = await ctx.db.insert("files", {
			requestId: req._id,
			trackingId,
			storageId: args.storageId,
			fileName: args.fileName,
			fileType: args.fileType,
			fileSize: args.fileSize,
			uploadedBy: args.role,
			nonce: args.nonce,
		});
		const other = patient?.userId === args.userId ? doctor?.userId : patient?.userId;
		await notify(ctx, other, "FILE_SHARED", "A file was shared on your case", args.fileName);
		await audit(ctx, { _id: args.userId, role: args.role }, "FILE_UPLOADED", "consultation_file", fileId, {
			trackingId,
			fileName: args.fileName,
		});
		return { id: fileId, trackingId };
	},
});

export const getFileForUser = internalQuery({
	args: { id: v.string(), userId: v.id("users"), role: v.string() },
	handler: async (ctx, { id, userId, role }) => {
		const file = await ctx.db.get(id as any);
		if (!file) return null;
		const req = await ctx.db.get(file.requestId);
		if (!req) return null;
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isParty = patient?.userId === userId || doctor?.userId === userId || role === "ADMIN";
		if (!isParty) return "forbidden" as const;
		return file;
	},
});

export const auditFileView = internalMutation({
	args: { id: v.string(), userId: v.id("users"), role: v.string() },
	handler: async (ctx, { id, userId, role }) => {
		const file = await ctx.db.get(id as any);
		await ctx.db.insert("auditLogs", {
			actorId: userId,
			actorRole: role,
			action: "FILE_VIEWED",
			resourceType: "consultation_file",
			resourceId: id,
			metadata: file ? { trackingId: file.trackingId, fileName: file.fileName } : undefined,
		});
	},
});

// ---------- Messages ----------

export const listMessages = internalQuery({
	args: { requestId: v.string(), userId: v.id("users"), role: v.string() },
	handler: async (ctx, { requestId, userId, role }) => {
		const req = await ctx.db.get(requestId as any);
		if (!req) return { error: "not_found" };
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isParty = patient?.userId === userId || doctor?.userId === userId || role === "ADMIN";
		if (!isParty) return { error: "forbidden" };
		const msgs = await ctx.db
			.query("messages")
			.withIndex("by_request", (q) => q.eq("requestId", req._id))
			.collect();
		msgs.sort((a, b) => a._creationTime - b._creationTime);
		return {
			messages: msgs.map((m) => ({
				id: m._id,
				senderRole: m.senderRole,
				mine: m.senderId === userId,
				body: m.body,
				attachment: undefined,
				read: !!m.readAt,
				createdAt: new Date(m._creationTime).toISOString(),
			})),
		};
	},
});

export const sendMessage = internalMutation({
	args: { requestId: v.string(), userId: v.id("users"), role: v.string(), body: v.string() },
	handler: async (ctx, { requestId, userId, role, body }) => {
		const req = await ctx.db.get(requestId as any);
		if (!req) return { error: "not_found" };
		const patient = await ctx.db.get(req.patientId);
		const doctor = req.doctorId ? await ctx.db.get(req.doctorId) : null;
		const isPatient = patient?.userId === userId;
		const isDoctor = doctor?.userId === userId;
		if (!isPatient && !isDoctor && role !== "ADMIN") return { error: "forbidden" };
		const messageId = await ctx.db.insert("messages", {
			requestId: req._id,
			senderId: userId,
			senderRole: role,
			body,
		});
		const other = isPatient ? doctor?.userId : patient?.userId;
		await notify(ctx, other, "NEW_MESSAGE", "New message on your case", body.slice(0, 120));
		await audit(ctx, { _id: userId, role }, "CASE_MESSAGE_SENT", "consultation_request", requestId);
		return { id: messageId, sentAt: new Date().toISOString() };
	},
});

export const markMessagesRead = internalMutation({
	args: { requestId: v.string(), userId: v.id("users") },
	handler: async (ctx, { requestId, userId }) => {
		const msgs = await ctx.db
			.query("messages")
			.withIndex("by_request", (q) => q.eq("requestId", requestId as any))
			.collect();
		for (const m of msgs) if (m.senderId !== userId && !m.readAt) await ctx.db.patch(m._id, { readAt: Date.now() });
	},
});

// ---------- Appointments ----------

export const listAppointments = internalQuery({
	args: { userId: v.id("users"), role: v.string() },
	handler: async (ctx, { userId, role }) => {
		let reqs: any[] = [];
		if (role === "DOCTOR") {
			const doctor = await doctorForUser(ctx, userId);
			if (!doctor) return [];
			reqs = await ctx.db
				.query("requests")
				.withIndex("by_doctor", (q) => q.eq("doctorId", doctor._id))
				.collect();
		} else {
			const patient = await patientForUser(ctx, userId);
			if (!patient) return [];
			reqs = await ctx.db
				.query("requests")
				.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
				.collect();
		}
		const out = [];
		for (const r of reqs.filter((r) => r.status !== "CANCELLED" && r.status !== "PENDING")) {
			const doctor = r.doctorId ? await ctx.db.get(r.doctorId) : null;
			const dUser = doctor ? await ctx.db.get(doctor.userId) : null;
			out.push({
				id: r._id,
				doctor: dUser ? `${dUser.firstName || ""} ${dUser.lastName || ""}`.trim() : "Unassigned",
				specialty: r.specialization,
				date: r.preferredDate,
				status: r.status,
				type: r.consultationType,
			});
		}
		out.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
		return out;
	},
});

// ---------- Privacy ----------

export const accessLog = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const logs = await ctx.db
			.query("auditLogs")
			.withIndex("by_actor", (q) => q.eq("actorId", userId))
			.collect();
		logs.sort((a, b) => b._creationTime - a._creationTime);
		return {
			entries: logs.slice(0, 100).map((l) => ({
				id: l._id,
				action: l.action,
				resourceType: l.resourceType,
				resourceId: l.resourceId,
				createdAt: new Date(l._creationTime).toISOString(),
			})),
		};
	},
});

export const exportUserData = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const user = await ctx.db.get(userId);
		const patient = await patientForUser(ctx, userId);
		const reqs = patient
			? await ctx.db
					.query("requests")
					.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
					.collect()
			: [];
		const logs = await ctx.db
			.query("auditLogs")
			.withIndex("by_actor", (q) => q.eq("actorId", userId))
			.collect();
		return {
			exportedAt: new Date().toISOString(),
			profile: publicUser(user),
			consultationRequests: reqs.length,
			auditEntries: logs.length,
		};
	},
});

export const requestDeletion = internalMutation({
	args: { userId: v.id("users"), reason: v.optional(v.string()) },
	handler: async (ctx, { userId, reason }) => {
		await ctx.db.insert("deletionRequests", { userId, reason, status: "PENDING" });
		await ctx.db.insert("auditLogs", {
			actorId: userId,
			action: "DELETION_REQUESTED",
			resourceType: "user",
			resourceId: userId,
		});
		return { message: "Deletion request recorded. Our team will process it within 30 days." };
	},
});

// ---------- Records ----------

export const listRecords = internalQuery({
	args: { userId: v.id("users"), kind: v.string() },
	handler: async (ctx, { userId, kind }) => {
		const patient = await patientForUser(ctx, userId);
		if (!patient) return { records: [] };
		const rows = await ctx.db
			.query("records")
			.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
			.collect();
		return {
			records: rows
				.filter((r) => r.kind === kind)
				.map((r) => ({
					id: r._id,
					title: r.title,
					summary: r.summary,
					doctor: r.doctorName,
					date: r.date,
					createdAt: new Date(r._creationTime).toISOString(),
				})),
		};
	},
});

// ---------- Notifications ----------

export const unreadCount = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const rows = await ctx.db
			.query("notifications")
			.withIndex("by_user", (q) => q.eq("userId", userId))
			.collect();
		return { count: rows.filter((n) => !n.readAt).length };
	},
});

// ---------- Admin ----------

export const adminUsers = internalQuery({
	args: { role: v.optional(v.string()) },
	handler: async (ctx, { role }) => {
		const users = await ctx.db.query("users").collect();
		return {
			users: users
				.filter((u) => !role || u.role === role)
				.map((u) => ({
					id: u._id,
					email: u.email,
					role: u.role,
					firstName: u.firstName,
					lastName: u.lastName,
					isActive: u.isActive,
					isVerified: u.isVerified,
					createdAt: new Date(u._creationTime).toISOString(),
				})),
		};
	},
});

export const adminDoctors = internalQuery({
	handler: async (ctx) => {
		const doctors = await ctx.db.query("doctors").collect();
		const requests = await ctx.db.query("requests").collect();
		const out = [];
		for (const d of doctors) {
			const user = await ctx.db.get(d.userId);
			out.push({
				id: d._id,
				name: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "",
				email: user?.email,
				specialty: d.specialization.join(", "),
				verified: d.verified,
				status: user?.isActive ? "active" : "suspended",
				consultations: requests.filter((r) => String(r.doctorId) === String(d._id)).length,
				rating: d.rating,
			});
		}
		return { doctors: out };
	},
});

export const adminSetUserActive = internalMutation({
	args: { id: v.string(), isActive: v.boolean() },
	handler: async (ctx, { id, isActive }) => {
		await ctx.db.patch(id as any, { isActive });
		return { ok: true };
	},
});

export const adminSetDoctorVerified = internalMutation({
	args: { id: v.string(), verified: v.boolean() },
	handler: async (ctx, { id, verified }) => {
		await ctx.db.patch(id as any, { verified });
		return { ok: true };
	},
});

// ---------- Dashboards ----------

export const patientDashboard = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const patient = await patientForUser(ctx, userId);
		if (!patient) return { stats: {}, appointments: [], consultations: [], records: [] };
		const reqs = await ctx.db
			.query("requests")
			.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
			.collect();
		const records = await ctx.db
			.query("records")
			.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
			.collect();
		const consultations = [];
		for (const r of reqs.sort((a, b) => b._creationTime - a._creationTime).slice(0, 8)) {
			const { doctor, doctorUser } = await doctorTuple(ctx, r.doctorId);
			consultations.push({
				id: r._id,
				doctor: doctorUser ? `${doctorUser.firstName || ""} ${doctorUser.lastName || ""}`.trim() : "Pending assignment",
				specialty: r.specialization,
				status: r.status,
				createdAt: new Date(r._creationTime).toISOString(),
				href: `/cases/${r._id}`,
			});
		}
		const appointments = reqs
			.filter((r) => r.preferredDate && r.status !== "CANCELLED")
			.map((r) => ({
				id: r._id,
				doctor: r.doctorId ? "Assigned doctor" : "Pending assignment",
				specialty: r.specialization,
				date: r.preferredDate,
				status: r.status,
			}));
		return {
			stats: {
				upcomingAppointments: appointments.length,
				recentConsultations: reqs.length,
				healthRecords: records.length,
			},
			appointments,
			consultations,
			records: records.slice(0, 8).map((r) => ({ id: r._id, title: r.title, date: r.date, doctor: r.doctorName })),
		};
	},
});

export const doctorDashboard = internalQuery({
	args: { userId: v.id("users") },
	handler: async (ctx, { userId }) => {
		const doctor = await doctorForUser(ctx, userId);
		if (!doctor) return { stats: {}, cases: [] };
		const reqs = await ctx.db
			.query("requests")
			.withIndex("by_doctor", (q) => q.eq("doctorId", doctor._id))
			.collect();
		return {
			stats: {
				activeCases: reqs.filter((r) => r.status === "IN_PROGRESS").length,
				totalConsultations: reqs.length,
				rating: doctor.rating,
			},
			cases: reqs.map((r) => ({ id: r._id, status: r.status, specialization: r.specialization })),
		};
	},
});

export const adminDashboard = internalQuery({
	handler: async (ctx) => {
		const users = await ctx.db.query("users").collect();
		const doctors = await ctx.db.query("doctors").collect();
		const reqs = await ctx.db.query("requests").collect();
		return {
			stats: {
				totalUsers: users.length,
				totalDoctors: doctors.length,
				pendingDoctors: doctors.filter((d) => !d.verified).length,
				totalConsultations: reqs.length,
			},
		};
	},
});
