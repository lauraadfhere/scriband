import { action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { encryptBytes, randomToken } from "./lib";

// Inserts one fully-populated case (request + messages + file records + report)
// in a single mutation. Storage objects are created by the calling action.
export const insertCase = internalMutation({
	args: {
		patientEmail: v.string(),
		doctorEmail: v.string(),
		request: v.object({
			requestType: v.string(),
			specialization: v.string(),
			consultationType: v.string(),
			preferredDate: v.optional(v.string()),
			preferredLanguage: v.optional(v.string()),
			preferredTimes: v.optional(v.string()),
			reason: v.string(),
			descriptionHtml: v.optional(v.string()),
			status: v.string(),
			paymentStatus: v.string(),
			quotedPrice: v.optional(v.number()),
			paidAt: v.optional(v.number()),
			doctorResponse: v.optional(v.string()),
			meetingUrl: v.optional(v.string()),
			diagnosisReport: v.optional(v.string()),
			reportFindings: v.optional(v.string()),
			reportRecommendations: v.optional(v.string()),
			reportPrescriptions: v.optional(v.any()),
			reportFollowUp: v.optional(v.string()),
			reportIssuedAt: v.optional(v.number()),
		}),
		messages: v.array(v.object({ from: v.string(), body: v.string(), at: v.number() })),
		files: v.array(
			v.object({
				storageId: v.id("_storage"),
				fileName: v.string(),
				fileType: v.string(),
				fileSize: v.number(),
				nonce: v.string(),
				uploadedBy: v.string(),
			}),
		),
	},
	handler: async (ctx, { patientEmail, doctorEmail, request, messages, files }) => {
		const pUser = await ctx.db
			.query("users")
			.withIndex("by_email", (q) => q.eq("email", patientEmail))
			.unique();
		const dUser = await ctx.db
			.query("users")
			.withIndex("by_email", (q) => q.eq("email", doctorEmail))
			.unique();
		if (!pUser || !dUser) return { skipped: true };
		const patient = await ctx.db
			.query("patients")
			.withIndex("by_user", (q) => q.eq("userId", pUser._id))
			.unique();
		const doctor = await ctx.db
			.query("doctors")
			.withIndex("by_user", (q) => q.eq("userId", dUser._id))
			.unique();
		if (!patient || !doctor) return { skipped: true };

		const requestId = await ctx.db.insert("requests", {
			patientId: patient._id,
			doctorId: doctor._id,
			...request,
			doctorRespondedAt: request.doctorResponse ? Date.now() - 86400000 : undefined,
			secureAccessToken: randomToken(32),
		});

		for (const m of messages) {
			const sender = m.from === "PATIENT" ? pUser : dUser;
			await ctx.db.insert("messages", {
				requestId,
				senderId: sender._id,
				senderRole: m.from,
				body: m.body,
				readAt: m.from === "DOCTOR" ? Date.now() : undefined,
			});
		}

		for (const f of files) {
			const trackingId = `DOC-${randomToken(4).toUpperCase()}`;
			await ctx.db.insert("files", { requestId, trackingId, ...f });
		}

		await ctx.db.insert("notifications", {
			userId: pUser._id,
			type: "CASE_UPDATE",
			title: "Case update",
			body: `Your ${request.specialization} case is ${request.status.toLowerCase().replace("_", " ")}.`,
		});
		return { requestId };
	},
});

export const insertRecord = internalMutation({
	args: {
		patientEmail: v.string(),
		kind: v.string(),
		title: v.string(),
		summary: v.string(),
		doctorName: v.string(),
		date: v.string(),
	},
	handler: async (ctx, args) => {
		const pUser = await ctx.db
			.query("users")
			.withIndex("by_email", (q) => q.eq("email", args.patientEmail))
			.unique();
		if (!pUser) return;
		const patient = await ctx.db
			.query("patients")
			.withIndex("by_user", (q) => q.eq("userId", pUser._id))
			.unique();
		if (!patient) return;
		const exists = await ctx.db
			.query("records")
			.withIndex("by_patient", (q) => q.eq("patientId", patient._id))
			.collect();
		if (exists.some((r) => r.title === args.title)) return;
		await ctx.db.insert("records", {
			patientId: patient._id,
			kind: args.kind,
			title: args.title,
			summary: args.summary,
			doctorName: args.doctorName,
			date: args.date,
		});
	},
});

const PATIENT = "patient@demo.com";

// A minimal valid single-page PDF
const tinyPdf = (text: string) =>
	`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${80 + text.length}>>stream\nBT /F1 14 Tf 72 720 Td (${text}) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>`;

const inDays = (n: number) => {
	const d = new Date(Date.now() + n * 86400000);
	return d.toISOString().slice(0, 16);
};

export const run = action({
	args: {},
	handler: async (ctx) => {
		const makeFile = async (
			fileName: string,
			fileType: string,
			content: string,
			uploadedBy: string,
		) => {
			const { cipher, nonce } = await encryptBytes(new TextEncoder().encode(content).buffer as ArrayBuffer);
			const storageId = await ctx.storage.store(
				new Blob([cipher], { type: "application/octet-stream" }),
			);
			return {
				storageId: storageId as unknown as any,
				fileName,
				fileType,
				fileSize: new TextEncoder().encode(content).length,
				nonce,
				uploadedBy,
			};
		};

		const report = {
			diagnosisReport:
				"<p>Clinical assessment complete. Findings and recommendations below — follow the plan and book a follow-up if symptoms persist.</p>",
			reportFindings: "Vital signs stable. Examination consistent with the reported symptoms. No acute red flags identified.",
			reportRecommendations: "Rest, hydration, and adherence to the prescribed treatment. Reassess in 2 weeks.",
			reportPrescriptions: [
				{ medication: "Paracetamol 500mg", dose: "1 tablet", duration: "5 days", instructions: "Twice daily after meals" },
				{ medication: "Vitamin D3 1000IU", dose: "1 capsule", duration: "30 days", instructions: "Once daily in the morning" },
			],
			reportFollowUp: "Follow-up consultation in 2 weeks, or sooner if symptoms worsen.",
			reportIssuedAt: Date.now() - 86400000,
		};

		const cases = [
			{
				doctorEmail: "dr.mohammed.khalid@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Cardiology", consultationType: "VIDEO",
					preferredDate: inDays(2), preferredLanguage: "English", preferredTimes: "Morning",
					reason: "Chest discomfort and palpitations for two weeks",
					descriptionHtml: "<p>Intermittent chest tightness, worse with exertion. No family history of heart disease.</p>",
					status: "IN_PROGRESS", paymentStatus: "PAID", quotedPrice: 250, paidAt: Date.now() - 3 * 86400000,
					doctorResponse: "I've reviewed your case — please upload your latest ECG if available.",
					meetingUrl: "https://meet.scriband.health/cardio-4821",
				},
				messages: [
					{ from: "PATIENT", body: "Hello doctor, I uploaded my history. The discomfort started after a stressful week.", at: 0 },
					{ from: "DOCTOR", body: "Thank you. Do you also feel shortness of breath when climbing stairs?", at: 1 },
					{ from: "PATIENT", body: "Yes, slightly — more than usual.", at: 2 },
				],
				files: ["ecg"],
			},
			{
				doctorEmail: "dr.fatima.hassan@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Pediatrics", consultationType: "VIDEO",
					preferredDate: inDays(5), preferredLanguage: "Arabic",
					reason: "Child vaccination schedule consultation",
					status: "PENDING", paymentStatus: "UNPAID",
				},
				messages: [], files: [],
			},
			{
				doctorEmail: "dr.omar.abdullah@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Orthopedics", consultationType: "CHAT",
					preferredDate: inDays(-6),
					reason: "Knee pain after football injury",
					descriptionHtml: "<p>Twisted knee during a match — swelling and pain when bending.</p>",
					status: "REPORT_READY", paymentStatus: "PAID", quotedPrice: 280, paidAt: Date.now() - 8 * 86400000,
					doctorResponse: "Suspected mild meniscus strain. Report issued with rehab protocol.",
					...report,
				},
				messages: [
					{ from: "PATIENT", body: "The swelling went down but it still clicks when I bend it.", at: 0 },
					{ from: "DOCTOR", body: "That clicking is expected with a meniscus strain. Avoid deep squats for 4 weeks.", at: 1 },
					{ from: "DOCTOR", body: "I've prepared your rehab report — check the report section.", at: 2 },
					{ from: "PATIENT", body: "Got it, thank you doctor!", at: 3 },
				],
				files: ["mri", "report"],
			},
			{
				doctorEmail: "dr.layla.salem@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Dermatology", consultationType: "CHAT",
					reason: "Persistent skin rash on forearms",
					status: "COMPLETED", paymentStatus: "PAID", quotedPrice: 220, paidAt: Date.now() - 20 * 86400000,
					doctorResponse: "Contact dermatitis — prescribed topical treatment, resolved.",
					...report,
				},
				messages: [
					{ from: "DOCTOR", body: "The rash looks like contact dermatitis. Any new soaps or detergents recently?", at: 0 },
					{ from: "PATIENT", body: "Yes! I switched laundry detergent last month.", at: 1 },
				],
				files: ["photo"],
			},
			{
				doctorEmail: "dr.youssef.ibrahim@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Neurology", consultationType: "VIDEO",
					preferredDate: inDays(4), preferredLanguage: "French",
					reason: "Recurring migraines with visual aura",
					status: "IN_PROGRESS", paymentStatus: "UNPAID", quotedPrice: 350,
					doctorResponse: "Migraine with aura likely — I'd like a sleep and trigger diary for one week.",
				},
				messages: [
					{ from: "DOCTOR", body: "How often do the migraines occur per month?", at: 0 },
					{ from: "PATIENT", body: "Around 4-5 times, usually after poor sleep.", at: 1 },
				],
				files: [],
			},
			{
				doctorEmail: "dr.aisha.mahmoud@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Gynecology", consultationType: "VIDEO",
					preferredDate: inDays(7), reason: "Annual wellness check-up",
					status: "PENDING", paymentStatus: "UNPAID",
				},
				messages: [], files: [],
			},
			{
				doctorEmail: "dr.khaled.mustafa@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Psychiatry", consultationType: "VIDEO",
					reason: "Anxiety and sleep difficulties",
					status: "COMPLETED", paymentStatus: "PAID", quotedPrice: 260, paidAt: Date.now() - 30 * 86400000,
					doctorResponse: "Generalized anxiety — CBT plan initiated with sleep hygiene protocol.",
					...report,
				},
				messages: [
					{ from: "PATIENT", body: "I've been waking up at 3am most nights.", at: 0 },
					{ from: "DOCTOR", body: "Understood. Are you consuming caffeine after noon?", at: 1 },
					{ from: "PATIENT", body: "Yes, usually coffee around 5pm.", at: 2 },
					{ from: "DOCTOR", body: "That's likely a major contributor — cut caffeine after 2pm.", at: 3 },
					{ from: "PATIENT", body: "Will do, thank you.", at: 4 },
				],
				files: [],
			},
			{
				doctorEmail: "dr.noor.ahmad@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Ophthalmology", consultationType: "CHAT",
					reason: "Blurry vision and eye strain from screens",
					status: "REPORT_READY", paymentStatus: "PAID", quotedPrice: 230, paidAt: Date.now() - 10 * 86400000,
					doctorResponse: "Computer vision syndrome — corrective lens prescription issued.",
					...report,
				},
				messages: [
					{ from: "DOCTOR", body: "Your report with the new lens prescription is ready.", at: 0 },
				],
				files: ["report"],
			},
			{
				doctorEmail: "dr.hassan.ali@scriband.health",
				request: {
					requestType: "DOCTOR_SELECT", specialization: "Family Medicine", consultationType: "VIDEO",
					preferredDate: inDays(1), preferredTimes: "Evening",
					reason: "Seasonal flu symptoms and low energy",
					status: "IN_PROGRESS", paymentStatus: "PAID", quotedPrice: 150, paidAt: Date.now() - 86400000,
					doctorResponse: "Likely viral infection — symptomatic treatment advised.",
				},
				messages: [
					{ from: "PATIENT", body: "Fever broke yesterday, still very tired though.", at: 0 },
				],
				files: ["labs"],
			},
			{
				doctorEmail: "doctor@demo.com",
				request: {
					requestType: "MANUAL_REVIEW", specialization: "General Medicine", consultationType: "CHAT",
					reason: "Follow-up on blood pressure medication",
					status: "IN_PROGRESS", paymentStatus: "PAID", quotedPrice: 180, paidAt: Date.now() - 2 * 86400000,
					doctorResponse: "Let's adjust the dosage — monitoring for one week.",
				},
				messages: [
					{ from: "DOCTOR", body: "Please log your morning BP readings this week.", at: 0 },
					{ from: "PATIENT", body: "On it — today's reading was 128/82.", at: 1 },
				],
				files: ["bp"],
			},
		];

		const fileContents: Record<string, { name: string; type: string; content: string; by: string }> = {
			ecg: { name: "ecg-report-2026.pdf", type: "application/pdf", content: tinyPdf("ECG Report - Sinus rhythm, normal intervals"), by: "PATIENT" },
			mri: { name: "knee-mri-scan.pdf", type: "application/pdf", content: tinyPdf("Knee MRI - mild medial meniscus strain"), by: "PATIENT" },
			report: { name: "clinical-report.pdf", type: "application/pdf", content: tinyPdf("Clinical Report - diagnosis and treatment plan"), by: "DOCTOR" },
			photo: { name: "rash-photo.txt", type: "text/plain", content: "Attached: photo documentation of forearm rash (day 1 and day 5 comparison).", by: "PATIENT" },
			labs: { name: "blood-work.pdf", type: "application/pdf", content: tinyPdf("Blood work - CBC normal, CRP slightly elevated"), by: "PATIENT" },
			bp: { name: "bp-log.txt", type: "text/plain", content: "Blood pressure log: Mon 130/85, Tue 128/82, Wed 131/84, Thu 128/82", by: "PATIENT" },
		};

		let created = 0;
		for (const c of cases) {
			const files = [];
			for (const key of c.files as string[]) {
				const f = fileContents[key];
				files.push(await makeFile(f.name, f.type, f.content, f.by));
			}
			const messages = (c.messages as any[]).map((m) => ({
				...m,
				at: Date.now() - (c.messages.length - m.at) * 3600000,
			}));
			const res = await ctx.runMutation(internal.seedData.insertCase, {
				patientEmail: PATIENT,
				doctorEmail: c.doctorEmail,
				request: c.request as any,
				messages,
				files,
			});
			if ((res as any).requestId) created++;
		}

		const records = [
			{ kind: "record", title: "Annual physical examination", summary: "Complete physical — all vitals within normal ranges. BMI 24.1.", doctorName: "Dr. Hassan Ali", date: "2026-01-15" },
			{ kind: "record", title: "Cardiology consultation summary", summary: "Palpitations evaluation — ECG normal sinus rhythm, echo pending.", doctorName: "Dr. Mohammed Khalid", date: "2026-03-02" },
			{ kind: "record", title: "Dermatology visit notes", summary: "Contact dermatitis diagnosed — topical treatment prescribed, resolved in 2 weeks.", doctorName: "Dr. Layla Salem", date: "2025-11-20" },
			{ kind: "prescription", title: "Amoxicillin 500mg", summary: "3x daily for 7 days — respiratory infection", doctorName: "Dr. Hassan Ali", date: "2026-01-15" },
			{ kind: "prescription", title: "Cetirizine 10mg", summary: "Once daily — allergic rhinitis, 30 days", doctorName: "Dr. Layla Salem", date: "2025-11-20" },
			{ kind: "prescription", title: "Ibuprofen 400mg", summary: "As needed for knee pain, max 3x daily with food", doctorName: "Dr. Omar Abdullah", date: "2026-04-10" },
			{ kind: "lab", title: "Complete blood count (CBC)", summary: "All values within normal range. WBC 6.2, Hgb 14.1, Plt 245.", doctorName: "Scriband Labs", date: "2026-05-01" },
			{ kind: "lab", title: "Lipid panel", summary: "Total cholesterol 182, LDL 105, HDL 58, triglycerides 95 — healthy profile.", doctorName: "Scriband Labs", date: "2026-01-15" },
			{ kind: "lab", title: "Vitamin D level", summary: "22 ng/mL — mildly deficient, supplementation recommended.", doctorName: "Scriband Labs", date: "2026-05-01" },
		];
		for (const r of records) {
			await ctx.runMutation(internal.seedData.insertRecord, { patientEmail: PATIENT, ...r });
		}

		return { created, records: records.length };
	},
});
