import { internalMutation } from "./_generated/server";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { hashPassword } from "./lib";

export const insertUser = internalMutation({
	args: {
		email: v.string(),
		passwordHash: v.string(),
		role: v.string(),
		firstName: v.string(),
		lastName: v.string(),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query("users")
			.withIndex("by_email", (q) => q.eq("email", args.email))
			.unique();
		if (existing) return { userId: existing._id, created: false };
		const userId = await ctx.db.insert("users", {
			email: args.email,
			passwordHash: args.passwordHash,
			role: args.role,
			firstName: args.firstName,
			lastName: args.lastName,
			isActive: true,
			isVerified: true,
		});
		if (args.role === "PATIENT") await ctx.db.insert("patients", { userId });
		return { userId, created: true };
	},
});

export const insertDoctor = internalMutation({
	args: {
		userId: v.id("users"),
		specialization: v.array(v.string()),
		languages: v.array(v.string()),
		consultationFee: v.number(),
		rating: v.number(),
		experienceYears: v.number(),
		bio: v.string(),
		country: v.string(),
	},
	handler: async (ctx, { userId, ...doc }) => {
		const existing = await ctx.db
			.query("doctors")
			.withIndex("by_user", (q) => q.eq("userId", userId))
			.unique();
		if (existing) return { doctorId: existing._id, created: false };
		const doctorId = await ctx.db.insert("doctors", {
			userId,
			...doc,
			availableForOnline: true,
			verified: true,
		});
		return { doctorId, created: true };
	},
});

const DOCTORS = [
	{ email: "dr.mohammed.khalid@scriband.health", firstName: "Mohammed", lastName: "Khalid", specialization: ["Cardiology", "Internal Medicine"], experienceYears: 15, consultationFee: 250, languages: ["Arabic", "English", "French"], rating: 4.9, country: "DZ", bio: "Board-certified cardiologist with extensive experience in interventional cardiology and heart disease prevention." },
	{ email: "dr.fatima.hassan@scriband.health", firstName: "Fatima", lastName: "Hassan", specialization: ["Pediatrics", "Neonatology"], experienceYears: 12, consultationFee: 200, languages: ["Arabic", "English"], rating: 4.8, country: "DZ", bio: "Compassionate pediatrician specializing in newborn care and child development." },
	{ email: "dr.omar.abdullah@scriband.health", firstName: "Omar", lastName: "Abdullah", specialization: ["Orthopedics", "Sports Medicine"], experienceYears: 10, consultationFee: 280, languages: ["Arabic", "English", "German"], rating: 4.7, country: "DZ", bio: "Orthopedic surgeon with expertise in joint replacement, sports injuries, and minimally invasive techniques." },
	{ email: "dr.layla.salem@scriband.health", firstName: "Layla", lastName: "Salem", specialization: ["Dermatology", "Cosmetic Dermatology"], experienceYears: 9, consultationFee: 220, languages: ["Arabic", "English", "French"], rating: 4.8, country: "FR", bio: "Expert dermatologist specializing in medical and cosmetic dermatology with evidence-based treatments." },
	{ email: "dr.youssef.ibrahim@scriband.health", firstName: "Youssef", lastName: "Ibrahim", specialization: ["Neurology", "Neurosurgery"], experienceYears: 18, consultationFee: 350, languages: ["Arabic", "English"], rating: 4.9, country: "DZ", bio: "Highly experienced neurologist with expertise in stroke, epilepsy, and complex neurological disorders." },
	{ email: "dr.aisha.mahmoud@scriband.health", firstName: "Aisha", lastName: "Mahmoud", specialization: ["Obstetrics", "Gynecology"], experienceYears: 14, consultationFee: 240, languages: ["Arabic", "English", "Urdu"], rating: 4.9, country: "AE", bio: "Dedicated OB-GYN specializing in high-risk pregnancies and women's reproductive health." },
	{ email: "dr.khaled.mustafa@scriband.health", firstName: "Khaled", lastName: "Mustafa", specialization: ["Psychiatry", "Addiction Medicine"], experienceYears: 11, consultationFee: 260, languages: ["Arabic", "English", "Spanish"], rating: 4.7, country: "DZ", bio: "Psychiatrist focused on addiction medicine, anxiety, depression, and evidence-based mental health care." },
	{ email: "dr.noor.ahmad@scriband.health", firstName: "Noor", lastName: "Ahmad", specialization: ["Ophthalmology", "Retinal Surgery"], experienceYears: 13, consultationFee: 230, languages: ["Arabic", "English"], rating: 4.8, country: "SA", bio: "Skilled ophthalmologist specializing in retinal diseases, cataract surgery, and laser eye procedures." },
	{ email: "dr.hassan.ali@scriband.health", firstName: "Hassan", lastName: "Ali", specialization: ["General Medicine", "Family Medicine"], experienceYears: 8, consultationFee: 150, languages: ["Arabic", "English", "Hindi"], rating: 4.6, country: "DZ", bio: "Friendly family physician focused on preventive medicine and long-term patient relationships." },
	{ email: "dr.sara.zayed@scriband.health", firstName: "Sara", lastName: "Zayed", specialization: ["Endocrinology", "Diabetes Care"], experienceYears: 10, consultationFee: 210, languages: ["Arabic", "English", "French"], rating: 4.8, country: "MA", bio: "Endocrinologist specializing in diabetes management, thyroid disorders, and hormonal imbalances." },
];

export const run = action({
	args: {},
	handler: async (ctx) => {
		const passwordHash = await hashPassword("Demo123!");
		const users = [
			{ email: "patient@demo.com", role: "PATIENT", firstName: "Ahmed", lastName: "Al-Mansouri" },
			{ email: "doctor@demo.com", role: "DOCTOR", firstName: "Ahmed", lastName: "Al-Rashid" },
			{ email: "admin@demo.com", role: "ADMIN", firstName: "Admin", lastName: "User" },
			...DOCTORS.map((d) => ({ email: d.email, role: "DOCTOR", firstName: d.firstName, lastName: d.lastName })),
		];
		const results: any[] = [];
		for (const u of users) {
			results.push(await ctx.runMutation(internal.seed.insertUser, { passwordHash, ...u }));
		}
		// doctor@demo.com gets the demo doctor profile
		const demoDoctorUser = results.find((r, i) => users[i].email === "doctor@demo.com");
		if (demoDoctorUser) {
			await ctx.runMutation(internal.seed.insertDoctor, {
				userId: demoDoctorUser.userId,
				specialization: ["General Medicine", "Emergency Medicine"],
				languages: ["Arabic", "English"],
				consultationFee: 180,
				rating: 4.8,
				experienceYears: 15,
				bio: "Experienced general practitioner available for online consultations.",
				country: "DZ",
			});
		}
		for (let i = 0; i < DOCTORS.length; i++) {
			const res = results.find((r, j) => users[j].email === DOCTORS[i].email);
			if (!res) continue;
			const { email, firstName, lastName, ...doc } = DOCTORS[i];
			await ctx.runMutation(internal.seed.insertDoctor, { userId: res.userId, ...doc });
		}
		return { seeded: true, users: results.length };
	},
});
