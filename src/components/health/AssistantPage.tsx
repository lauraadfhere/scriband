'use client';

import { useRef, useState } from 'react';
import { Bot, Loader2, Send, Sparkles, User } from 'lucide-react';
import { AuthGate } from './AuthGate';
import { EmergencyNotice, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalRequest, type MedicalSession } from '@/lib/medical-api';

type Message = { role: 'user' | 'assistant'; text: string };

const EMERGENCY_TERMS = [
	'chest pain', 'heart attack', 'stroke', 'can\'t breathe', 'cannot breathe',
	'suicide', 'kill myself', 'overdose', 'severe bleeding', 'unconscious',
];

function isEmergency(text: string) {
	const lower = text.toLowerCase();
	return EMERGENCY_TERMS.some((term) => lower.includes(term));
}

const SUGGESTIONS = [
	'Which specialty should I see for persistent headaches?',
	'How do I submit my lab results for review?',
	'How does a remote consultation work?',
	'How is my medical data protected?',
];

function Chat({ session }: { session: MedicalSession }) {
	const locale = useLocale();
	const [messages, setMessages] = useState<Message[]>([
		{ role: 'assistant', text: medicalT(locale, 'assistantIntro') },
	]);
	const [input, setInput] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const endRef = useRef<HTMLDivElement>(null);

	async function send(text: string) {
		const query = text.trim();
		if (!query || busy) return;
		setError('');
		setInput('');
		setMessages((prev) => [...prev, { role: 'user', text: query }]);
		setBusy(true);
		try {
			const reply: any = await medicalRequest('ai/assistant', session.token, {
				method: 'POST',
				body: JSON.stringify({ query }),
			});
			const text = reply?.answer || reply?.response || reply?.message || reply?.result || 'I could not generate a response right now. A human doctor can help via a consultation.';
			setMessages((prev) => [...prev, { role: 'assistant', text: String(text) }]);
		} catch (e) {
			setError(e instanceof Error ? e.message : 'The assistant is unavailable right now.');
		} finally {
			setBusy(false);
			setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
		}
	}

	return (
		<div className="mx-auto flex max-w-3xl flex-col">
			<EmergencyNotice locale={locale} />

			<div className="mt-5 border border-gray-200 bg-white">
				<div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">
					<span className="grid h-9 w-9 place-items-center bg-teal-700 text-white">
						<Sparkles className="h-4 w-4" />
					</span>
					<div>
						<p className="text-sm font-bold text-gray-950">{medicalT(locale, 'assistant')}</p>
						<p className="text-xs text-gray-500">AI guidance — never a diagnosis or prescription.</p>
					</div>
				</div>

				<div className="max-h-[26rem] space-y-4 overflow-y-auto p-5">
					{messages.map((message, index) => (
						<div key={index} className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
							<span className={`grid h-8 w-8 shrink-0 place-items-center ${message.role === 'user' ? 'bg-gray-200 text-gray-700' : 'bg-teal-50 text-teal-700'}`}>
								{message.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
							</span>
							<div className={`max-w-[80%] px-4 py-2.5 text-sm leading-6 ${message.role === 'user' ? 'bg-teal-700 text-white' : 'bg-gray-100 text-gray-800'}`}>
								{message.text}
							</div>
						</div>
					))}
					{busy && (
						<div className="flex gap-3">
							<span className="grid h-8 w-8 place-items-center bg-teal-50 text-teal-700"><Bot className="h-4 w-4" /></span>
							<div className="bg-gray-100 px-4 py-2.5"><Loader2 className="h-4 w-4 animate-spin text-teal-700" /></div>
						</div>
					)}
					<div ref={endRef} />
				</div>

				{messages.length === 1 && (
					<div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-4">
						{SUGGESTIONS.map((suggestion) => (
							<button
								key={suggestion}
								type="button"
								onClick={() => void send(suggestion)}
								className="border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 transition-colors hover:border-teal-600 hover:text-teal-700"
							>
								{suggestion}
							</button>
						))}
					</div>
				)}

				{error && <div className="px-5 pb-2"><Notice tone="error">{error}</Notice></div>}

				<form
					className="flex items-center gap-3 border-t border-gray-200 p-4"
					onSubmit={(event) => {
						event.preventDefault();
						if (isEmergency(input)) {
							setMessages((prev) => [
								...prev,
								{ role: 'user', text: input },
								{ role: 'assistant', text: 'This sounds like an emergency. Please call your local emergency services immediately instead of using this assistant.' },
							]);
							setInput('');
							return;
						}
						void send(input);
					}}
				>
					<input
						className="admin-input flex-1"
						placeholder="Ask about services, navigation, or general guidance…"
						value={input}
						maxLength={2000}
						onChange={(e) => setInput(e.target.value)}
					/>
					<button type="submit" className="admin-btn admin-btn-primary" disabled={busy || !input.trim()}>
						<Send className="h-4 w-4" />
					</button>
				</form>
			</div>

			<p className="mt-4 text-center text-xs text-gray-500">
				Need a real diagnosis? <Link href="/doctors" className="font-semibold text-teal-700 hover:underline">Find a verified doctor</Link> or <Link href="/consultation/new" className="font-semibold text-teal-700 hover:underline">request a consultation</Link>.
			</p>
		</div>
	);
}

export function AssistantPage() {
	return (
		<AuthGate>
			{(session) => <Chat session={session} />}
		</AuthGate>
	);
}
