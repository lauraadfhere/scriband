'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Globe2, Loader2, Printer, Star, Stethoscope, Video } from 'lucide-react';
import { Loading, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { openPrintPdf } from '@/lib/pdf';
import { medicalPublicRequest } from '@/lib/medical-api';

type Doctor = {
	id: string;
	name: string;
	specialization: string[];
	rating: number;
	totalReviews?: number;
	consultationFee: number;
	avatarUrl?: string;
	experienceYears: number;
	availableForOnline: boolean;
	languages: string[];
	bio?: string;
	schedules?: { dayOfWeek: number; startTime: string; endTime: string }[];
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DoctorProfilePage({ doctorId }: { doctorId: string }) {
	const locale = useLocale();
	const [doctor, setDoctor] = useState<Doctor | null>(null);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		medicalPublicRequest<{ doctor: Doctor }>(`doctors/${doctorId}`)
			.then((result) => (result.doctor ? setDoctor(result.doctor) : setError('Doctor not found.')))
			.catch((e) => setError(e instanceof Error ? e.message : 'Could not load the doctor.'))
			.finally(() => setLoading(false));
	}, [doctorId]);

	if (loading) return <Loading />;
	if (error || !doctor) return <Notice tone="error">{error || 'Doctor not found.'}</Notice>;

	return (
		<div className="max-w-4xl space-y-5">
			<div className="border border-gray-200 bg-white p-6 sm:p-8">
				<div className="flex flex-wrap items-start gap-6">
					<div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full bg-teal-50 text-teal-700">
						{doctor.avatarUrl ? (
							<img src={doctor.avatarUrl} alt="" className="h-full w-full object-cover" />
						) : (
							<Stethoscope className="h-10 w-10" />
						)}
					</div>
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-center gap-3">
							<h2 className="text-2xl font-bold text-gray-950">Dr. {doctor.name}</h2>
							<span className="inline-flex items-center gap-1 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
								<BadgeCheck className="h-3.5 w-3.5" /> Verified
							</span>
						</div>
						<p className="mt-1.5 text-sm font-medium text-teal-700">{doctor.specialization.join(' · ') || 'General medicine'}</p>
						<div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-600">
							<span className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
								<Star className="h-4 w-4 fill-amber-400 text-amber-400" />
								{Number(doctor.rating || 0).toFixed(1)}
								{doctor.totalReviews != null && <span className="font-normal text-gray-500">({doctor.totalReviews} reviews)</span>}
							</span>
							<span>{doctor.experienceYears || 0} {medicalT(locale, 'experience')}</span>
							{doctor.availableForOnline && (
								<span className="inline-flex items-center gap-1.5 text-teal-700"><Video className="h-4 w-4" /> {medicalT(locale, 'onlineCare')}</span>
							)}
							{!!doctor.languages?.length && (
								<span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4" /> {doctor.languages.join(', ')}</span>
							)}
						</div>
					</div>
					<div className="w-full sm:w-auto sm:text-right">
						<p className="text-3xl font-bold text-gray-950">${Number(doctor.consultationFee || 0).toFixed(0)}</p>
						<p className="text-xs text-gray-500">per consultation</p>
						<Link
							href={`/consultation/new?doctor=${doctor.id}`}
							className="admin-btn admin-btn-primary mt-4 w-full justify-center sm:w-auto"
						>
							{medicalT(locale, 'bookConsultation')} <ArrowRight className="h-4 w-4" />
						</Link>
						<button
							type="button"
							className="admin-btn admin-btn-outline mt-2 w-full justify-center sm:w-auto"
							onClick={() =>
								openPrintPdf({
									title: `Dr. ${doctor.name}`,
									subtitle: 'Verified doctor profile',
									meta: [
										{ label: 'Specialties', value: doctor.specialization.join(', ') || 'General medicine' },
										{ label: 'Languages', value: doctor.languages?.join(', ') || '—' },
										{ label: 'Experience', value: `${doctor.experienceYears || 0} years` },
										{ label: 'Rating', value: `${Number(doctor.rating || 0).toFixed(1)} / 5` },
										{ label: 'Consultation fee', value: `$${Number(doctor.consultationFee || 0).toFixed(2)}` },
										{ label: 'Online care', value: doctor.availableForOnline ? 'Available' : 'Not available' },
									],
									sections: [
										{ heading: 'About', body: doctor.bio || '—' },
										doctor.schedules?.length
											? {
													heading: 'Weekly availability',
													html: true,
													body: `<table><tr><th>Day</th><th>From</th><th>To</th></tr>${doctor.schedules.map((s) => `<tr><td>${DAYS[s.dayOfWeek]}</td><td>${s.startTime}</td><td>${s.endTime}</td></tr>`).join('')}</table>`,
												}
											: null,
									].filter(Boolean) as any,
								})
							}
						>
							<Printer className="h-4 w-4" /> Print profile
						</button>
					</div>
				</div>

				{doctor.bio && (
					<div className="mt-6 border-t border-gray-100 pt-5">
						<h3 className="text-sm font-bold uppercase tracking-wide text-gray-500">About</h3>
						<p className="mt-2 text-sm leading-7 text-gray-700">{doctor.bio}</p>
					</div>
				)}

				{!!doctor.schedules?.length && (
					<div className="mt-6 border-t border-gray-100 pt-5">
						<h3 className="text-sm font-bold uppercase tracking-wide text-gray-500">Weekly availability</h3>
						<div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
							{doctor.schedules.map((slot) => (
								<div key={slot.dayOfWeek} className="border border-gray-200 px-3 py-2 text-center text-sm">
									<span className="font-semibold text-gray-900">{DAYS[slot.dayOfWeek]}</span>
									<span className="block text-xs text-gray-500">{slot.startTime}–{slot.endTime}</span>
								</div>
							))}
						</div>
					</div>
				)}
			</div>

			<Link href="/doctors" className="text-sm font-semibold text-teal-700 hover:underline">← {medicalT(locale, 'findDoctors')}</Link>
		</div>
	);
}
