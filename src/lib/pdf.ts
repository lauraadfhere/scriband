/**
 * Dependency-free PDF export: opens a clean, print-styled document in a new
 * window and triggers the browser's print dialog (save as PDF). Keeps PHI out
 * of third-party services — everything is generated client-side.
 */
export type PdfSection = { heading?: string; body: string; html?: boolean };

export function openPrintPdf({
	title,
	subtitle,
	meta = [],
	sections,
}: {
	title: string;
	subtitle?: string;
	meta?: { label: string; value: string }[];
	sections: PdfSection[];
}) {
	const esc = (v: string) =>
		v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');

	const metaHtml = meta.length
		? `<table class="meta">${meta.map((m) => `<tr><td class="k">${esc(m.label)}</td><td>${esc(m.value)}</td></tr>`).join('')}</table>`
		: '';

	const bodyHtml = sections
		.map(
			(section) => `<section>
				${section.heading ? `<h2>${esc(section.heading)}</h2>` : ''}
				<div class="body">${section.html ? section.body : `<p>${esc(section.body)}</p>`}</div>
			</section>`,
		)
		.join('');

	const doc = `<!doctype html><html><head><meta charset="utf-8"/><title>${esc(title)}</title>
		<style>
			@page { margin: 2cm; }
			* { box-sizing: border-box; }
			body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; color: #111827; margin: 0 auto; max-width: 720px; padding: 2rem; }
			.brand { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 3px solid #066d8a; padding-bottom: 1rem; }
			.brand h1 { color: #066d8a; font-size: 1.5rem; margin: 0; }
			.brand span { color: #6b7280; font-size: 0.8rem; }
			h2 { color: #066d8a; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.3rem; margin: 1.6rem 0 0.6rem; }
			p { font-size: 0.9rem; line-height: 1.65; margin: 0.35rem 0; }
			table.meta { width: 100%; border-collapse: collapse; margin-top: 1rem; }
			table.meta td { border: 1px solid #e5e7eb; font-size: 0.85rem; padding: 0.45rem 0.7rem; }
			table.meta td.k { background: #f9fafb; font-weight: 600; width: 12rem; }
			.body ul, .body ol { padding-inline-start: 1.4rem; }
			.body li { font-size: 0.9rem; line-height: 1.6; }
			.body table { border-collapse: collapse; width: 100%; margin: 0.5rem 0; }
			.body td, .body th { border: 1px solid #e5e7eb; font-size: 0.85rem; padding: 0.4rem 0.6rem; text-align: left; }
			.footer { border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 0.72rem; margin-top: 2.5rem; padding-top: 0.8rem; }
			@media print { body { padding: 0; } }
		</style></head><body>
		<div class="brand"><h1>Scriband Health</h1><span>${esc(subtitle || 'Confidential medical document')}</span></div>
		<h2 style="border-bottom:none;margin-bottom:0">${esc(title)}</h2>
		${metaHtml}
		${bodyHtml}
		<div class="footer">Generated ${new Date().toLocaleString()} · This document contains confidential health information. If this is an emergency, contact local emergency services.</div>
		<script>window.onload = function(){ setTimeout(function(){ window.print(); }, 150); };</script>
	</body></html>`;

	const win = window.open('', '_blank', 'width=820,height=1000');
	if (!win) return false;
	win.document.write(doc);
	win.document.close();
	return true;
}
