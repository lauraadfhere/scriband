'use client';

import { HealthSignIn } from './HealthSignIn';
import { Loading, useLocale, useMedicalSession } from './HealthShell';
import type { MedicalRole, MedicalSession } from '@/lib/medical-api';

/**
 * Renders children only when a medical session exists (optionally restricted
 * to a role); otherwise shows the HealthSignIn card.
 */
export function AuthGate({
	role,
	children,
}: {
	role?: MedicalRole;
	children: (session: MedicalSession) => React.ReactNode;
}) {
	const { session, ready, setSession } = useMedicalSession();
	const locale = useLocale();

	if (!ready) return <Loading />;
	if (!session || (role && session.user.role !== role)) {
		return <HealthSignIn locale={locale} requiredRole={role} onAuthenticated={setSession} />;
	}
	return <>{children(session)}</>;
}
