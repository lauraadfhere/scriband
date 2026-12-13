/**
 * Parse Server table schemas used by Scriband.Blog.
 *
 * Parse creates the class on first POST if it does not exist.
 * Keep this file as the source of truth for column names.
 */

/** `Project` — one row per project on the Project list page. */
export const PROJECT_SCHEMA = {
	className: "Project",
	fields: {
		objectId: "String",
		title: "String",
		slug: "String",
		company: "String",
		companySlug: "String",
		description: "String",
		website: "String",
		imageUrl: "String",
		status: "String",
		createdAt: "Date",
		updatedAt: "Date",
	},
} as const;
