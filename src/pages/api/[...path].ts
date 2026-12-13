import type { APIRoute } from "astro";

export const prerender = false;

/**
 * Same-origin API proxy: the deployed frontend calls /api/<path>, and this
 * route forwards the request to the backend origin (Cloudchamber container or
 * local NestJS). Keeps medical traffic on one HTTPS origin — no CORS, no
 * mixed-content, and the backend address can be changed via the API_ORIGIN
 * worker variable without rebuilding the frontend.
 */

const HOP_HEADERS = new Set([
	"host",
	"connection",
	"content-length",
	"transfer-encoding",
	"keep-alive",
	"upgrade",
	"expect",
	"cf-connecting-ip",
	"cf-ray",
	"cf-visitor",
	"cf-worker",
	"cdn-loop",
	"x-forwarded-for",
	"x-forwarded-proto",
	"accept-encoding",
]);

function apiOrigin(locals: any): string {
	const runtimeEnv = locals?.runtime?.env;
	return (runtimeEnv?.API_ORIGIN || "https://striped-flamingo-166.convex.site").replace(/\/+$/, "");
}

export const ALL: APIRoute = async ({ request, params, locals }) => {
	const url = new URL(request.url);
	const subPath = params.path || "";
	const target = `${apiOrigin(locals)}/${subPath}${url.search}`;

	const headers = new Headers();
	for (const [key, value] of request.headers.entries()) {
		if (!HOP_HEADERS.has(key.toLowerCase())) headers.set(key, value);
	}

	const hasBody = !["GET", "HEAD"].includes(request.method);
	const upstream = await fetch(target, {
		method: request.method,
		headers,
		body: hasBody ? request.body : undefined,
		// @ts-expect-error duplex is required for streaming request bodies
		duplex: hasBody ? "half" : undefined,
		redirect: "manual",
	});

	const responseHeaders = new Headers();
	for (const [key, value] of upstream.headers.entries()) {
		if (!HOP_HEADERS.has(key.toLowerCase())) responseHeaders.set(key, value);
	}

	return new Response(upstream.body, {
		status: upstream.status,
		statusText: upstream.statusText,
		headers: responseHeaders,
	});
};
