'use client';

import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import {
	DEMO_ACCOUNTS,
	medicalLogin,
	storeMedicalSession,
	type MedicalRole,
	type MedicalSession,
} from '@/lib/medical-api';

/**
 * Email/password sign-in against the NestJS medical API, plus one-click demo
 * account autofill (patient / doctor / admin).
 */
export function HealthSignIn({
	locale,
	requiredRole,
	onAuthenticated,
}: {
	locale: string;
	requiredRole?: MedicalRole;
	onAuthenticated: (session: MedicalSession) => void;
}) {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);

	async function signIn(emailValue: string, passwordValue: string) {
		setSubmitting(true);
		setError('');
		try {
			const session = await medicalLogin(emailValue.trim(), passwordValue);
			if (requiredRole && session.user.role !== requiredRole) {
				throw new Error(`This account is registered as ${session.user.role.toLowerCase()}, not ${requiredRole.toLowerCase()}.`);
			}
			storeMedicalSession(session);
			onAuthenticated(session);
		} catch (loginError) {
			setError(loginError instanceof Error ? loginError.message : 'Sign in failed.');
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div className="mx-auto w-full max-w-md border border-gray-200 bg-white p-7 shadow-sm">
			<p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
				{medicalT(locale, 'secureAccess')}
			</p>
			<h2 className="mt-2 text-2xl font-bold text-gray-950">{medicalT(locale, 'signInRequired')}</h2>
			<p className="mt-2 text-sm leading-6 text-gray-600">
				Use your Scriband Health account, or pick a demo account below.
			</p>

			<form
				className="mt-6 space-y-4"
				onSubmit={(event) => {
					event.preventDefault();
					void signIn(email, password);
				}}
			>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'email')}
					<input
						className="admin-input mt-1.5"
						type="email"
						autoComplete="email"
						required
						value={email}
						onChange={(event) => setEmail(event.target.value)}
					/>
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					{medicalT(locale, 'password')}
					<input
						className="admin-input mt-1.5"
						type="password"
						autoComplete="current-password"
						required
						value={password}
						onChange={(event) => setPassword(event.target.value)}
					/>
				</label>
				{error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
				<button className="admin-btn admin-btn-primary w-full" type="submit" disabled={submitting}>
					{submitting && <Loader2 className="h-4 w-4 animate-spin" />} {medicalT(locale, 'signIn')}
				</button>
			</form>

			<div className="mt-6 border-t border-gray-100 pt-5">
				<p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
					<ShieldCheck className="h-4 w-4 text-teal-700" /> {medicalT(locale, 'demoAccounts')}
				</p>
				<div className="mt-3 grid gap-2">
					{DEMO_ACCOUNTS.filter((account) => !requiredRole || account.role === requiredRole).map((account) => (
						<button
							key={account.key}
							type="button"
							disabled={submitting}
							onClick={() => {
								setEmail(account.email);
								setPassword(account.password);
								void signIn(account.email, account.password);
							}}
							className="flex items-center justify-between border border-gray-200 bg-gray-50 px-4 py-2.5 text-left text-sm font-medium text-gray-800 transition-colors hover:border-teal-600 hover:bg-teal-50 disabled:opacity-60"
						>
							<span>{account.label}</span>
							<span className="text-xs text-gray-500">{account.email}</span>
						</button>
					))}
				</div>
				<p className="mt-3 text-center text-sm text-gray-600">
					{medicalT(locale, 'needAccount')}{' '}
					<Link href="/join" className="font-semibold text-teal-700 hover:underline">
						{medicalT(locale, 'createAccount')}
					</Link>
				</p>
			</div>
		</div>
	);
}
