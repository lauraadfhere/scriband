'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
	CheckCheck,
	CreditCard,
	Download,
	Eye,
	FileText,
	Image as ImageIcon,
	Loader2,
	MessageSquare,
	Printer,
	Send,
	UploadCloud,
	X,
} from 'lucide-react';
import { AuthGate } from './AuthGate';
import { Loading, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { openPrintPdf } from '@/lib/pdf';
import {
	medicalDownload,
	medicalRequest,
	medicalUpload,
	medicalViewUrl,
	type MedicalSession,
} from '@/lib/medical-api';

type CaseFile = {
	id: string;
	trackingId?: string;
	fileName: string;
	fileType: string;
	fileSize?: number;
	createdAt: string;
};

type CaseMessage = {
	id: string;
	body: string;
	mine: boolean;
	senderName: string;
	senderRole: string;
	sentAt: string;
	readAt?: string | null;
	attachment?: { id: string; trackingId?: string; fileName: string; fileType: string } | null;
};

type ViewerState = { url: string; fileName: string; fileType: string };

type CaseData = {
	id: string;
	requestType: string;
	specialization: string;
	consultationType: string;
	preferredDate?: string;
	preferredLanguage?: string;
	preferredTimes?: string;
	reason: string;
	descriptionHtml?: string;
	status: string;
	paymentStatus?: string;
	quotedPrice?: number;
	doctor?: { id?: string; name: string; specialization: string[] } | null;
	doctorResponse?: string;
	meetingUrl?: string;
	diagnosisReport?: string;
	reportFindings?: string;
	reportRecommendations?: string;
	reportPrescriptions?: { medication: string; dose: string; duration: string; instructions: string }[];
	reportFollowUp?: string;
	reportIssuedAt?: string;
	secureAccessToken?: string;
	files?: CaseFile[];
	createdAt: string;
};

const STATUS_STEPS = ['PENDING', 'ACCEPTED', 'IN_REVIEW', 'AWAITING_PAYMENT', 'PAID', 'REPORT_READY', 'COMPLETED'];

function titleCase(value?: string) {
	return (value || 'Pending').toLowerCase().replace(/(^|_)(\w)/g, (_, s, l) => `${s ? ' ' : ''}${l.toUpperCase()}`);
}

function formatDate(value?: string) {
	if (!value) return '—';
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

function formatSize(bytes?: number) {
	if (!bytes) return '';
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Detail({ session, caseId }: { session: MedicalSession; caseId: string }) {
	const locale = useLocale();
	const [data, setData] = useState<CaseData | null>(null);
	const [error, setError] = useState('');
	const [files, setFiles] = useState<File[]>([]);
	const [busy, setBusy] = useState('');
	const [viewer, setViewer] = useState<ViewerState | null>(null);
	const [messages, setMessages] = useState<CaseMessage[]>([]);
	const [messageText, setMessageText] = useState('');
	const threadEndRef = useRef<HTMLDivElement | null>(null);

	const load = useCallback(async () => {
		try {
			setData(await medicalRequest<CaseData>(`consultation/requests/${caseId}`, session.token));
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not load the case.');
		}
	}, [caseId, session.token]);

	const loadMessages = useCallback(async () => {
		try {
			const result = await medicalRequest<{ messages: CaseMessage[] }>(`consultation/requests/${caseId}/messages`, session.token);
			setMessages(result.messages || []);
		} catch {
			// messaging is best-effort; the case itself stays usable
		}
	}, [caseId, session.token]);

	useEffect(() => { void load(); }, [load]);

	useEffect(() => {
		void loadMessages();
		const timer = setInterval(() => void loadMessages(), 15000);
		return () => clearInterval(timer);
	}, [loadMessages]);

	useEffect(() => {
		threadEndRef.current?.scrollIntoView({ block: 'end' });
	}, [messages.length]);

	useEffect(() => () => {
		if (viewer) URL.revokeObjectURL(viewer.url);
	}, [viewer]);

	function closeViewer() {
		if (viewer) URL.revokeObjectURL(viewer.url);
		setViewer(null);
	}

	async function viewFile(file: { id: string; fileName: string; fileType: string }) {
		setBusy(`view-${file.id}`);
		setError('');
		try {
			const opened = await medicalViewUrl(`consultation/files/${file.id}/download?inline=1`, session.token);
			if (opened.fileType.startsWith('image/') || opened.fileType === 'application/pdf') {
				setViewer(opened);
			} else {
				window.open(opened.url, '_blank', 'noopener');
			}
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not open the document.');
		} finally {
			setBusy('');
		}
	}

	async function sendMessage() {
		const body = messageText.trim();
		if (!body) return;
		setBusy('message');
		setError('');
		try {
			await medicalRequest(`consultation/requests/${caseId}/messages`, session.token, {
				method: 'POST',
				body: JSON.stringify({ body }),
			});
			setMessageText('');
			await loadMessages();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not send the message.');
		} finally {
			setBusy('');
		}
	}

	async function upload() {
		if (!files.length) return;
		setBusy('upload');
		setError('');
		try {
			const form = new FormData();
			form.append('consultationRequestId', caseId);
			files.forEach((file) => form.append('files', file));
			await medicalUpload('consultation/files/upload', session.token, form);
			setFiles([]);
			await load();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Upload failed.');
		} finally {
			setBusy('');
		}
	}

	async function pay() {
		setBusy('pay');
		setError('');
		try {
			await medicalRequest(`consultation/requests/${caseId}/pay`, session.token, { method: 'POST' });
			await load();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Payment failed.');
		} finally {
			setBusy('');
		}
	}

	function exportPdf() {
		if (!data) return;
		const sections = [
			{ heading: 'Reason', body: data.reason || '—' },
			data.descriptionHtml ? { heading: 'Patient description', body: data.descriptionHtml, html: true } : null,
			data.doctorResponse ? { heading: 'Doctor response', body: data.doctorResponse } : null,
			data.diagnosisReport ? { heading: 'Diagnosis', body: data.diagnosisReport } : null,
			data.reportFindings ? { heading: 'Findings', body: data.reportFindings } : null,
			data.reportRecommendations ? { heading: 'Recommendations', body: data.reportRecommendations } : null,
			data.reportPrescriptions?.length
				? {
						heading: 'Prescriptions',
						html: true,
						body: `<table><tr><th>Medication</th><th>Dose</th><th>Duration</th><th>Instructions</th></tr>${data.reportPrescriptions
							.map((rx) => `<tr><td>${rx.medication}</td><td>${rx.dose}</td><td>${rx.duration}</td><td>${rx.instructions || ''}</td></tr>`)
							.join('')}</table>`,
					}
				: null,
			data.reportFollowUp ? { heading: 'Follow-up', body: data.reportFollowUp } : null,
		].filter(Boolean) as { heading?: string; body: string; html?: boolean }[];

		openPrintPdf({
			title: `Medical case ${data.id.slice(0, 8)}`,
			subtitle: `Status: ${titleCase(data.status)}`,
			meta: [
				{ label: 'Case ID', value: data.id },
				{ label: 'Specialty', value: data.specialization || '—' },
				{ label: 'Consultation mode', value: titleCase(data.consultationType) },
				{ label: 'Submitted', value: formatDate(data.createdAt) },
				{ label: 'Preferred date', value: formatDate(data.preferredDate) },
				{ label: 'Language', value: data.preferredLanguage || '—' },
				{ label: 'Preferred times', value: data.preferredTimes || '—' },
				{ label: 'Doctor', value: data.doctor ? `Dr. ${data.doctor.name}` : 'Awaiting assignment' },
				{ label: 'Documents', value: String(data.files?.length || 0) },
			],
			sections,
		});
	}

	if (error && !data) return <Notice tone="error">{error}</Notice>;
	if (!data) return <Loading />;

	const stepIndex = Math.max(0, STATUS_STEPS.indexOf(data.status));
	const canUpload = ['ACCEPTED', 'IN_REVIEW'].includes(data.status);

	return (
		<div className="max-w-4xl space-y-5">
			<div className="border border-gray-200 bg-white p-6">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div>
						<p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
							{medicalT(locale, 'caseDetail')} · {data.id.slice(0, 8)}
						</p>
						<h2 className="mt-2 text-xl font-bold text-gray-950">{data.reason}</h2>
						<p className="mt-1 text-sm text-gray-600">
							{data.specialization} · {data.consultationType} · Submitted {formatDate(data.createdAt)}
						</p>
						{data.secureAccessToken && (
							<p className="mt-1 text-xs text-gray-500">
								Tracking ref: <span className="font-mono font-semibold text-teal-800">{data.secureAccessToken.slice(0, 12).toUpperCase()}</span>
							</p>
						)}
					</div>
					<div className="flex items-center gap-2">
						<button type="button" onClick={exportPdf} title="Export as PDF" className="admin-btn admin-btn-outline">
							<Printer className="h-4 w-4" /> PDF
						</button>
						<span className="bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-800">{titleCase(data.status)}</span>
					</div>
				</div>

				{/* Status timeline */}
				<ol className="mt-6 flex flex-wrap items-center gap-1.5 text-xs">
					{STATUS_STEPS.slice(0, 5).map((step, index) => (
						<li key={step} className="flex items-center gap-1.5">
							<span className={`grid h-6 w-6 place-items-center rounded-full border text-[10px] font-bold ${index <= stepIndex ? 'border-teal-700 bg-teal-700 text-white' : 'border-gray-300 text-gray-400'}`}>
								{index + 1}
							</span>
							<span className={index <= stepIndex ? 'font-medium text-gray-900' : 'text-gray-400'}>{titleCase(step)}</span>
							{index < 4 && <span className="mx-1 h-px w-6 bg-gray-300" />}
						</li>
					))}
				</ol>

				{data.doctor && (
					<p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-700">
						<strong>{medicalT(locale, 'doctors')}:</strong> Dr. {data.doctor.name} — {data.doctor.specialization?.join(' · ')}
					</p>
				)}
				{data.preferredDate && (
					<p className="mt-2 text-sm text-gray-700">
						<strong>{medicalT(locale, 'preferredDate')}:</strong> {formatDate(data.preferredDate)}
					</p>
				)}
				{data.preferredLanguage && (
					<p className="mt-2 text-sm text-gray-700">
						<strong>{medicalT(locale, 'language')}:</strong> {data.preferredLanguage}
					</p>
				)}
				{data.preferredTimes && (
					<p className="mt-2 text-sm text-gray-700">
						<strong>Preferred times:</strong> {data.preferredTimes}
					</p>
				)}
				{data.doctorResponse && (
					<p className="mt-2 text-sm text-gray-700"><strong>Doctor response:</strong> {data.doctorResponse}</p>
				)}
				{data.meetingUrl && (
					<p className="mt-2 text-sm">
						<a className="font-semibold text-teal-700 underline" href={data.meetingUrl} target="_blank" rel="noreferrer">
							Join consultation room
						</a>
					</p>
				)}
				{data.descriptionHtml && (
					<div className="mt-4 border-t border-gray-100 pt-4 text-sm leading-6 text-gray-700" dangerouslySetInnerHTML={{ __html: data.descriptionHtml }} />
				)}
			</div>

			{/* Payment */}
			{data.status === 'AWAITING_PAYMENT' && (
				<div className="flex flex-wrap items-center justify-between gap-4 border border-amber-200 bg-amber-50 p-5">
					<div>
						<p className="font-semibold text-amber-900">Payment required</p>
						<p className="text-sm text-amber-800">Quoted price: ${Number(data.quotedPrice || 0).toFixed(2)}</p>
					</div>
					<button type="button" className="admin-btn admin-btn-primary" onClick={pay} disabled={busy === 'pay'}>
						{busy === 'pay' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
						{medicalT(locale, 'payNow')}
					</button>
				</div>
			)}

			{/* Documents */}
			<div className="border border-gray-200 bg-white">
				<div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
					<h3 className="font-bold text-gray-950">{medicalT(locale, 'files')}</h3>
				</div>
				{!data.files?.length ? (
					<p className="px-5 py-6 text-sm text-gray-500">No documents shared yet.</p>
				) : (
					<ul className="divide-y divide-gray-100">
						{data.files.map((file) => {
							const isImage = (file.fileType || '').startsWith('image/');
							const Icon = isImage ? ImageIcon : FileText;
							return (
								<li key={file.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
									<span className="flex min-w-0 items-center gap-2 text-sm text-gray-800">
										<Icon className="h-4 w-4 shrink-0 text-teal-700" />
										<span className="truncate">{file.fileName}</span>
										{file.trackingId && (
											<span className="shrink-0 border border-teal-200 bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-800" title="Document tracking ID">
												{file.trackingId}
											</span>
										)}
										{file.fileSize ? <span className="shrink-0 text-xs text-gray-400">{formatSize(file.fileSize)}</span> : null}
									</span>
									<span className="flex items-center gap-2">
										<button
											type="button"
											className="admin-btn admin-btn-outline"
											title="View document"
											disabled={busy === `view-${file.id}`}
											onClick={() => void viewFile(file)}
										>
											{busy === `view-${file.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
										</button>
										<button
											type="button"
											className="admin-btn admin-btn-outline"
											title="Download"
											onClick={() => void medicalDownload(`consultation/files/${file.id}/download`, session.token)}
										>
											<Download className="h-4 w-4" />
										</button>
									</span>
								</li>
							);
						})}
					</ul>
				)}
				{canUpload && (
					<div className="border-t border-gray-200 bg-teal-50/40 p-5">
						<p className="flex items-center gap-2 text-sm font-semibold text-gray-900">
							<UploadCloud className="h-5 w-5 text-teal-700" /> {medicalT(locale, 'uploadDocuments')}
						</p>
						<div className="mt-3 flex flex-wrap items-center gap-3">
							<input
								className="admin-input flex-1"
								type="file"
								multiple
								accept=".pdf,.docx,.doc,image/jpeg,image/png,image/webp"
								onChange={(e) => setFiles(Array.from(e.target.files || []))}
							/>
							<button type="button" className="admin-btn admin-btn-primary" disabled={!files.length || busy === 'upload'} onClick={upload}>
								{busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Share files'}
							</button>
						</div>
					</div>
				)}
			</div>

			{/* Report */}
			{data.diagnosisReport && (
				<div className="border border-gray-200 bg-white">
					<div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
						<h3 className="font-bold text-gray-950">{medicalT(locale, 'report')} · {formatDate(data.reportIssuedAt)}</h3>
					</div>
					<div className="space-y-4 p-5 text-sm leading-6 text-gray-700">
						<div><p className="font-semibold text-gray-900">Diagnosis</p><p>{data.diagnosisReport}</p></div>
						{data.reportFindings && <div><p className="font-semibold text-gray-900">Findings</p><p>{data.reportFindings}</p></div>}
						{data.reportRecommendations && <div><p className="font-semibold text-gray-900">Recommendations</p><p>{data.reportRecommendations}</p></div>}
						{!!data.reportPrescriptions?.length && (
							<div>
								<p className="font-semibold text-gray-900">{medicalT(locale, 'prescriptions')}</p>
								<ul className="mt-2 space-y-2">
									{data.reportPrescriptions.map((rx, i) => (
										<li key={i} className="border border-gray-200 px-3 py-2">
											{rx.medication} — {rx.dose} · {rx.duration}
											{rx.instructions && <span className="block text-xs text-gray-500">{rx.instructions}</span>}
										</li>
									))}
								</ul>
							</div>
						)}
						{data.reportFollowUp && <p className="text-gray-600">Follow-up: {data.reportFollowUp}</p>}
					</div>
				</div>
			)}

			{/* Messages */}
			<div className="border border-gray-200 bg-white">
				<div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-5 py-4">
					<MessageSquare className="h-4 w-4 text-teal-700" />
					<h3 className="font-bold text-gray-950">Case messages</h3>
				</div>
				<div className="max-h-96 space-y-3 overflow-y-auto p-5">
					{!messages.length ? (
						<p className="py-4 text-center text-sm text-gray-500">
							No messages yet. Use this thread to ask your doctor questions about this case.
						</p>
					) : (
						messages.map((message) => (
							<div key={message.id} className={`max-w-[85%] ${message.mine ? 'ms-auto' : ''}`}>
								<div
									className={`border px-4 py-2.5 text-sm leading-6 ${
										message.mine
											? 'border-teal-700 bg-teal-700 text-white'
											: 'border-gray-200 bg-gray-50 text-gray-800'
									}`}
								>
									<p className="whitespace-pre-wrap">{message.body}</p>
									{message.attachment && (
										<p className={`mt-1 flex items-center gap-1.5 text-xs ${message.mine ? 'text-teal-100' : 'text-gray-500'}`}>
											<FileText className="h-3 w-3" /> {message.attachment.fileName}
											{message.attachment.trackingId && <span className="font-mono">({message.attachment.trackingId})</span>}
										</p>
									)}
								</div>
								<p className={`mt-1 flex items-center gap-1.5 text-[11px] text-gray-400 ${message.mine ? 'justify-end' : ''}`}>
									{message.mine ? 'You' : message.senderName} · {formatDate(message.sentAt)}
									{message.mine && message.readAt && <CheckCheck className="h-3.5 w-3.5 text-teal-600" />}
								</p>
							</div>
						))
					)}
					<div ref={threadEndRef} />
				</div>
				<div className="flex items-center gap-2 border-t border-gray-200 p-4">
					<input
						className="admin-input flex-1"
						value={messageText}
						onChange={(e) => setMessageText(e.target.value)}
						onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}
						placeholder="Write a message to your care team…"
						maxLength={4000}
					/>
					<button
						type="button"
						className="admin-btn admin-btn-primary"
						disabled={!messageText.trim() || busy === 'message'}
						onClick={() => void sendMessage()}
					>
						{busy === 'message' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
					</button>
				</div>
			</div>

			{error && <Notice tone="error">{error}</Notice>}
			<Link href="/dashboard/patient" className="text-sm font-semibold text-teal-700 hover:underline">← {medicalT(locale, 'myCases')}</Link>

			{/* Inline document viewer */}
			{viewer && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
					<div className="flex h-full max-h-[90vh] w-full max-w-4xl flex-col bg-white shadow-2xl">
						<div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
							<p className="truncate text-sm font-semibold text-gray-900">{viewer.fileName}</p>
							<button type="button" onClick={closeViewer} className="p-1 text-gray-500 hover:text-gray-900" aria-label="Close viewer">
								<X className="h-5 w-5" />
							</button>
						</div>
						<div className="min-h-0 flex-1 overflow-auto bg-gray-100 p-2">
							{viewer.fileType.startsWith('image/') ? (
								<img src={viewer.url} alt={viewer.fileName} className="mx-auto max-h-full max-w-full object-contain" />
							) : (
								<iframe src={viewer.url} title={viewer.fileName} className="h-full w-full border-0" />
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export function CaseDetailPage({ caseId }: { caseId: string }) {
	return (
		<AuthGate>
			{(session) => <Detail session={session} caseId={caseId} />}
		</AuthGate>
	);
}
