'use client';

import { useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { Notice, useLocale, useMedicalSession } from './HealthShell';
import { Link, localizeHref } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { DEMO_ACCOUNTS, medicalRegister, storeMedicalSession } from '@/lib/medical-api';

export function JoinPage() {
	const locale = useLocale();
	const { session, ready } = useMedicalSession();
	const [firstName, setFirstName] = useState('');
	const [lastName, setLastName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);

	if (ready && session) {
		return (
			<Notice tone="info">
				You are signed in as {session.user.email}.{' '}
				<Link href={`/dashboard/${session.user.role.toLowerCase()}`} className="font-semibold text-teal-700 underline">
					Open your portal
				</Link>
			</Notice>
		);
	}

	async function submit(event: React.FormEvent) {
		event.preventDefault();
		setError('');
		if (password !== confirm) {
			setError('Passwords do not match.');
			return;
		}
		if (password.length < 8) {
			setError('Password must be at least 8 characters.');
			return;
		}
		setSubmitting(true);
		try {
			const result = await medicalRegister({ email: email.trim(), password, firstName: firstName.trim(), lastName: lastName.trim() });
			const newSession = { token: result.token || (result as any).accessToken, user: result.user };
			storeMedicalSession(newSession);
			window.location.assign(localizeHref('/dashboard/patient'));
		} catch (registerError) {
			setError(registerError instanceof Error ? registerError.message : 'Registration failed.');
			setSubmitting(false);
		}
	}

	return (
		<div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-7 shadow-sm">
			<p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">{medicalT(locale, 'join')}</p>
			<h2 className="mt-2 text-2xl font-bold text-gray-950">{medicalT(locale, 'createAccount')}</h2>
			<p className="mt-2 text-sm leading-6 text-gray-600">
				Create a patient account to submit cases, book consultations, and manage your records.
				Doctors join through a verified onboarding — contact the care team.
			</p>

			<form onSubmit={submit} className="mt-6 space-y-4">
				<div className="grid grid-cols-2 gap-3">
					<label className="block text-sm font-semibold text-gray-800">
						{medicalT(locale, 'firstName')}
						<input className="admin-input mt-1.5" required autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
					</label>
					<label className="block text-sm font-semibold text-gray-800">
						{medicalT(locale, 'lastName')}
						<input className="admin-input mt-1.5" required autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
					</label>
				</div>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'email')}
					<input className="admin-input mt-1.5" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'password')}
					<input className="admin-input mt-1.5" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					Confirm password
					<input className="admin-input mt-1.5" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
				</label>
				{error && <Notice tone="error">{error}</Notice>}
				<button type="submit" className="admin-btn admin-btn-primary w-full" disabled={submitting}>
					{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
					{medicalT(locale, 'createAccount')}
				</button>
			</form>

			<p className="mt-5 border-t border-gray-100 pt-4 text-center text-sm text-gray-600">
				{medicalT(locale, 'alreadyAccount')}{' '}
				<Link href="/login" className="font-semibold text-teal-700 hover:underline">
					{medicalT(locale, 'signIn')}
				</Link>
			</p>
			<p className="mt-2 text-center text-xs text-gray-500">
				Demo: {DEMO_ACCOUNTS.map((a) => a.email).join(' · ')} / Demo123!
			</p>
		</div>
	);
}
