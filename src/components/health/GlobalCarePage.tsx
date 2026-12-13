'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Globe2, Languages, Loader2, Stethoscope, Video } from 'lucide-react';
import { Loading, Notice, useLocale } from './HealthShell';
import { Link } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalPublicRequest } from '@/lib/medical-api';

type Country = { code: string; name: string; languages: string[]; timeZone: string; currency: string };
type Doctor = {
	id: string;
	name: string;
	specialization: string[];
	rating: number;
	consultationFee: number;
	experienceYears: number;
	availableForOnline: boolean;
	languages: string[];
};

export function GlobalCarePage() {
	const locale = useLocale();
	const [countries, setCountries] = useState<Country[]>([]);
	const [blocked, setBlocked] = useState<string[]>([]);
	const [doctors, setDoctors] = useState<Doctor[]>([]);
	const [country, setCountry] = useState('');
	const [language, setLanguage] = useState('');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		Promise.all([
			medicalPublicRequest<{ countries: Country[] }>('global/countries'),
			medicalPublicRequest<{ doctors: Doctor[] }>('doctors'),
		])
			.then(([global, directory]) => {
				setCountries(global.countries || []);
				setDoctors(directory.doctors || []);
			})
			.catch((e) => setError(e instanceof Error ? e.message : 'Could not load global care data.'))
			.finally(() => setLoading(false));
	}, []);

	useEffect(() => {
		if (!country) return setBlocked([]);
		medicalPublicRequest<{ blockedDoctorCountries: string[] }>(`global/countries?patientCountry=${country}`)
			.then((result) => setBlocked(result.blockedDoctorCountries || []))
			.catch(() => setBlocked([]));
	}, [country]);

	const selected = countries.find((c) => c.code === country);
	const languages = useMemo(() => {
		const set = new Set<string>();
		doctors.forEach((d) => d.languages?.forEach((l) => set.add(l)));
		return Array.from(set).sort();
	}, [doctors]);

	const matches = useMemo(() => {
		return doctors.filter((doctor) => {
			if (language && !doctor.languages?.some((l) => l.toLowerCase() === language.toLowerCase())) return false;
			return true;
		});
	}, [doctors, language]);

	if (loading) return <Loading />;
	if (error) return <Notice tone="error">{error}</Notice>;

	return (
		<div className="max-w-5xl space-y-6">
			<div className="grid gap-5 border border-gray-200 bg-white p-6 sm:grid-cols-3">
				<label className="block text-sm font-semibold text-gray-800">
					<span className="flex items-center gap-2"><Globe2 className="h-4 w-4 text-teal-700" /> {medicalT(locale, 'selectCountry')}</span>
					<select className="admin-input mt-2" value={country} onChange={(e) => setCountry(e.target.value)}>
						<option value="">All supported countries</option>
						{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
					</select>
				</label>
				<label className="block text-sm font-semibold text-gray-800">
					<span className="flex items-center gap-2"><Languages className="h-4 w-4 text-teal-700" /> {medicalT(locale, 'language')}</span>
					<select className="admin-input mt-2" value={language} onChange={(e) => setLanguage(e.target.value)}>
						<option value="">Any language</option>
						{languages.map((l) => <option key={l} value={l}>{l}</option>)}
					</select>
				</label>
				<div className="border border-teal-100 bg-teal-50 p-4 text-sm text-teal-900">
					{selected ? (
						<>
							<p className="font-semibold">{selected.name}</p>
							<p className="mt-1 text-xs">Time zone: {selected.timeZone} · Currency: {selected.currency}</p>
							<p className="mt-1 text-xs">A separate consent covers sending your data across borders.</p>
						</>
					) : (
						<p>Pick your country to see local fees, time difference, and availability rules before booking.</p>
					)}
				</div>
			</div>

			{blocked.length > 0 && (
				<Notice tone="warn">Some doctor countries cannot treat patients in {selected?.name}: {blocked.join(', ')}.</Notice>
			)}

			<div>
				<p className="text-sm font-semibold text-gray-700">
					{matches.length} verified doctor{matches.length === 1 ? '' : 's'} available internationally
				</p>
				<div className="mt-3 grid gap-4 md:grid-cols-2">
					{matches.map((doctor) => (
						<article key={doctor.id} className="border border-gray-200 bg-white p-5">
							<div className="flex items-start gap-4">
								<div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-700">
									<Stethoscope className="h-5 w-5" />
								</div>
								<div className="min-w-0 flex-1">
									<div className="flex items-start justify-between gap-2">
										<div>
											<h3 className="font-bold text-gray-950">Dr. {doctor.name}</h3>
											<p className="mt-0.5 text-xs font-medium text-teal-700">{doctor.specialization.join(' · ')}</p>
										</div>
										<p className="text-lg font-bold text-gray-950">${Number(doctor.consultationFee || 0).toFixed(0)}</p>
									</div>
									<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
										<span>{doctor.languages?.join(', ')}</span>
										{doctor.availableForOnline && <span className="inline-flex items-center gap-1 text-teal-700"><Video className="h-3.5 w-3.5" /> {medicalT(locale, 'onlineCare')}</span>}
									</div>
								</div>
							</div>
							<Link href={`/doctors/${doctor.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">
								{medicalT(locale, 'viewProfile')} <ArrowRight className="h-4 w-4" />
							</Link>
						</article>
					))}
					{matches.length === 0 && (
						<p className="border border-gray-200 bg-gray-50 p-10 text-center text-sm text-gray-500 md:col-span-2">
							No doctors match this country and language combination yet.
						</p>
					)}
				</div>
			</div>
		</div>
	);
}
