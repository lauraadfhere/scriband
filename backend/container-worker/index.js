import { DurableObject } from "cloudflare:workers";

// Env keys forwarded into the container process at start(). Values come from
// worker secrets/vars (wrangler secret bulk / wrangler.json vars).
const ENV_KEYS = [
	"DATABASE_URL",
	"DIRECT_URL",
	"R2_ACCOUNT_ID",
	"R2_ACCESS_KEY_ID",
	"R2_SECRET_ACCESS_KEY",
	"R2_BUCKET_NAME",
	"R2_PUBLIC_URL",
	"R2_ENDPOINT",
	"CLOUDFLARE_ACCOUNT_ID",
	"CLOUDFLARE_AI_GATEWAY",
	"CLOUDFLARE_AI_MODEL",
	"CLOUDFLARE_AI_ENDPOINT",
	"JWT_SECRET",
	"JWT_EXPIRATION",
	"NODE_ENV",
	"PORT",
	"FRONTEND_URL",
	"SMTP_HOST",
	"SMTP_PORT",
	"SMTP_USER",
	"SMTP_PASS",
	"SMTP_FROM",
	"FILE_ENCRYPTION_SECRET",
];

const CONTAINER_PORT = 3001;
const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;

export class ApiContainer extends DurableObject {
	starting;

	async fetch(request) {
		this.starting ??= this.startAndWaitForPort().finally(() => {
			this.starting = undefined;
		});
		try {
			await this.starting;
		} catch (err) {
			return new Response(`Backend is starting (${err.message})`, {
				status: 503,
				headers: { "Retry-After": "5" },
			});
		}

		const url = new URL(request.url);
		url.protocol = "http:";
		url.host = "container";
		const forwarded = new Request(url, request);
		forwarded.headers.delete("host");
		return this.ctx.container.getTcpPort(CONTAINER_PORT).fetch(forwarded);
	}

	async startAndWaitForPort() {
		const container = this.ctx.container;
		if (!container.running) {
			const env = {};
			for (const key of ENV_KEYS) {
				const value = this.env[key];
				if (value !== undefined && value !== null && value !== "") {
					env[key] = String(value);
				}
			}
			env.PORT = String(CONTAINER_PORT);
			env.NODE_ENV ||= "production";
			container.start({
				image: container.images.base,
				instance: "basic",
				env,
				enableInternet: true,
			});
		}
		await container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS);

		const port = container.getTcpPort(CONTAINER_PORT);
		let lastError;
		for (let attempt = 0; attempt < 150; attempt++) {
			try {
				const response = await port.fetch("http://container/health", {
					signal: AbortSignal.timeout(1500),
				});
				await response.body?.cancel();
				if (response.ok) return;
				lastError = new Error(`health check returned ${response.status}`);
			} catch (err) {
				lastError = err;
			}
			await scheduler.wait(300);
		}
		throw lastError ?? new Error("container did not become ready");
	}
}

export default {
	fetch(request, _env, ctx) {
		return ctx.exports.ApiContainer.getByName("api").fetch(request);
	},
};
