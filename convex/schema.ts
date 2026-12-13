import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
	users: defineTable({
		email: v.string(),
		passwordHash: v.string(),
		role: v.string(), // PATIENT | DOCTOR | ADMIN
		firstName: v.optional(v.string()),
		lastName: v.optional(v.string()),
		avatarUrl: v.optional(v.string()),
		isActive: v.boolean(),
		isVerified: v.boolean(),
		lastLoginAt: v.optional(v.number()),
	})
		.index("by_email", ["email"]),

	patients: defineTable({
		userId: v.id("users"),
		country: v.optional(v.string()),
	}).index("by_user", ["userId"]),

	doctors: defineTable({
		userId: v.id("users"),
		specialization: v.array(v.string()),
		languages: v.array(v.string()),
		consultationFee: v.number(),
		rating: v.number(),
		experienceYears: v.number(),
		bio: v.optional(v.string()),
		availableForOnline: v.boolean(),
		country: v.optional(v.string()),
		verified: v.boolean(),
	}).index("by_user", ["userId"]),

	sessions: defineTable({
		token: v.string(),
		userId: v.id("users"),
		expiresAt: v.number(),
	})
		.index("by_token", ["token"])
		.index("by_user", ["userId"]),

	requests: defineTable({
		patientId: v.id("patients"),
		doctorId: v.optional(v.id("doctors")),
		requestType: v.string(),
		specialization: v.string(),
		consultationType: v.string(),
		preferredDate: v.optional(v.string()),
		preferredLanguage: v.optional(v.string()),
		preferredTimes: v.optional(v.string()),
		reason: v.string(),
		descriptionHtml: v.optional(v.string()),
		status: v.string(), // PENDING | IN_PROGRESS | REPORT_READY | COMPLETED | CANCELLED
		paymentStatus: v.string(), // UNPAID | PAID | REFUNDED
		quotedPrice: v.optional(v.number()),
		priceQuotedAt: v.optional(v.number()),
		paidAt: v.optional(v.number()),
		doctorResponse: v.optional(v.string()),
		doctorRespondedAt: v.optional(v.number()),
		meetingUrl: v.optional(v.string()),
		diagnosisReport: v.optional(v.string()),
		reportFindings: v.optional(v.string()),
		reportRecommendations: v.optional(v.string()),
		reportPrescriptions: v.optional(v.any()),
		reportFollowUp: v.optional(v.string()),
		reportIssuedAt: v.optional(v.number()),
		secureAccessToken: v.string(),
	})
		.index("by_patient", ["patientId"])
		.index("by_doctor", ["doctorId"])
		.index("by_token", ["secureAccessToken"]),

	files: defineTable({
		requestId: v.id("requests"),
		trackingId: v.string(),
		storageId: v.id("_storage"),
		fileName: v.string(),
		fileType: v.string(),
		fileSize: v.number(),
		uploadedBy: v.string(), // PATIENT | DOCTOR | ADMIN
		nonce: v.string(), // AES-GCM nonce, base64
	})
		.index("by_request", ["requestId"])
		.index("by_tracking", ["trackingId"]),

	messages: defineTable({
		requestId: v.id("requests"),
		senderId: v.id("users"),
		senderRole: v.string(),
		body: v.string(),
		fileId: v.optional(v.id("files")),
		readAt: v.optional(v.number()),
	}).index("by_request", ["requestId"]),

	notifications: defineTable({
		userId: v.id("users"),
		type: v.string(),
		title: v.string(),
		body: v.string(),
		readAt: v.optional(v.number()),
	}).index("by_user", ["userId"]),

	auditLogs: defineTable({
		actorId: v.optional(v.id("users")),
		actorRole: v.optional(v.string()),
		action: v.string(),
		resourceType: v.optional(v.string()),
		resourceId: v.optional(v.string()),
		metadata: v.optional(v.any()),
	})
		.index("by_actor", ["actorId"])
		.index("by_resource", ["resourceId"]),

	consents: defineTable({
		userId: v.id("users"),
		requestId: v.id("requests"),
		consentType: v.string(),
		consentText: v.string(),
		ipAddress: v.optional(v.string()),
		userAgent: v.optional(v.string()),
	}).index("by_request", ["requestId"]),

	deletionRequests: defineTable({
		userId: v.id("users"),
		reason: v.optional(v.string()),
		status: v.string(), // PENDING | APPROVED | REJECTED
	}).index("by_user", ["userId"]),

	records: defineTable({
		patientId: v.id("patients"),
		kind: v.string(), // record | prescription | lab
		title: v.string(),
		summary: v.optional(v.string()),
		doctorName: v.optional(v.string()),
		date: v.optional(v.string()),
		fileId: v.optional(v.id("files")),
	}).index("by_patient", ["patientId"]),
});
