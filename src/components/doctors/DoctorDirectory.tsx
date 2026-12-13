'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Loader2, RotateCcw, Search, SlidersHorizontal, Star, Stethoscope, Video } from 'lucide-react';
import { localizeHref } from '@/i18n/routing';
import { medicalT } from '@/i18n/medical';
import { medicalPublicRequest } from '@/lib/medical-api';

type Doctor = {
	id: string;
	name: string;
	specialization: string[];
	rating: number;
	consultationFee: number;
	avatarUrl?: string;
	experienceYears: number;
	availableForOnline: boolean;
	languages: string[];
	bio?: string;
};

type SortKey = 'rating' | 'fee_asc' | 'fee_desc' | 'experience';

const SORTS: { key: SortKey; label: string }[] = [
	{ key: 'rating', label: 'Top rated' },
	{ key: 'fee_asc', label: 'Fee: low to high' },
	{ key: 'fee_desc', label: 'Fee: high to low' },
	{ key: 'experience', label: 'Most experienced' },
];

export function DoctorDirectory() {
	const [doctors, setDoctors] = useState<Doctor[]>([]);
	const [query, setQuery] = useState('');
	const [specialty, setSpecialty] = useState('');
	const [language, setLanguage] = useState('');
	const [onlineOnly, setOnlineOnly] = useState(false);
	const [maxFee, setMaxFee] = useState(0);
	const [sort, setSort] = useState<SortKey>('rating');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const locale = typeof window !== 'undefined' ? window.location.pathname.split('/').filter(Boolean)[0] || 'en' : 'en';

	useEffect(() => {
		// Support deep links like /doctors?search=Anxiety or ?specialty=therapy
		const params = new URLSearchParams(window.location.search);
		const searchParam = params.get('search') || params.get('q');
		const specialtyParam = params.get('specialty');
		if (searchParam) setQuery(searchParam);
		if (specialtyParam) setQuery((prev) => prev || specialtyParam);

		medicalPublicRequest<{ doctors: Doctor[] }>('doctors')
			.then((result) => setDoctors(result.doctors || []))
			.catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Could not load doctors.'))
			.finally(() => setLoading(false));
	}, []);

	const specialties = useMemo(() => {
		const set = new Set<string>();
		doctors.forEach((d) => d.specialization?.forEach((s) => s && set.add(s)));
		return Array.from(set).sort();
	}, [doctors]);

	const languages = useMemo(() => {
		const set = new Set<string>();
		doctors.forEach((d) => d.languages?.forEach((l) => l && set.add(l)));
		return Array.from(set).sort();
	}, [doctors]);

	const feeCap = useMemo(() => Math.ceil(Math.max(0, ...doctors.map((d) => Number(d.consultationFee) || 0))), [doctors]);

	const filtered = useMemo(() => {
		const normalized = query.trim().toLowerCase();
		let list = doctors.filter((doctor) => {
			if (normalized && !`${doctor.name} ${doctor.specialization.join(' ')} ${doctor.bio || ''}`.toLowerCase().includes(normalized)) return false;
			if (specialty && !doctor.specialization.some((s) => s === specialty)) return false;
			if (language && !doctor.languages?.some((l) => l === language)) return false;
			if (onlineOnly && !doctor.availableForOnline) return false;
			if (maxFee > 0 && Number(doctor.consultationFee || 0) > maxFee) return false;
			return true;
		});
		list = [...list].sort((a, b) => {
			if (sort === 'fee_asc') return Number(a.consultationFee || 0) - Number(b.consultationFee || 0);
			if (sort === 'fee_desc') return Number(b.consultationFee || 0) - Number(a.consultationFee || 0);
			if (sort === 'experience') return Number(b.experienceYears || 0) - Number(a.experienceYears || 0);
			return Number(b.rating || 0) - Number(a.rating || 0);
		});
		return list;
	}, [doctors, query, specialty, language, onlineOnly, maxFee, sort]);

	const filtersActive = !!(specialty || language || onlineOnly || maxFee > 0);

	return (
		<div className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
			<div className="max-w-3xl">
				<p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">{medicalT(locale, 'directoryEyebrow')}</p>
				<h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">{medicalT(locale, 'directoryTitle')}</h1>
				<p className="mt-4 text-base leading-7 text-gray-600">{medicalT(locale, 'directoryDescription')}</p>
			</div>

			<label className="relative mt-8 block max-w-xl">
				<Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
				<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={medicalT(locale, 'directorySearch')} className="w-full border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm outline-none focus:border-teal-700" />
			</label>

			<div className="mt-5 border border-gray-200 bg-white p-4">
				<div className="flex flex-wrap items-end gap-x-5 gap-y-4">
					<p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
						<SlidersHorizontal className="h-4 w-4" /> Filters
					</p>
					<label className="block text-xs font-semibold text-gray-600">
						Specialty
						<select className="mt-1 block w-44 border border-gray-300 bg-white px-2.5 py-2 text-sm" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
							<option value="">All specialties</option>
							{specialties.map((s) => <option key={s} value={s}>{s}</option>)}
						</select>
					</label>
					<label className="block text-xs font-semibold text-gray-600">
						{medicalT(locale, 'language')}
						<select className="mt-1 block w-40 border border-gray-300 bg-white px-2.5 py-2 text-sm" value={language} onChange={(e) => setLanguage(e.target.value)}>
							<option value="">Any language</option>
							{languages.map((l) => <option key={l} value={l}>{l}</option>)}
						</select>
					</label>
					<label className="block text-xs font-semibold text-gray-600">
						Max fee {maxFee > 0 && <span className="text-teal-700">(${maxFee})</span>}
						<input type="range" min={0} max={feeCap || 500} step={5} value={maxFee} onChange={(e) => setMaxFee(Number(e.target.value))} className="mt-2 block w-40 accent-teal-700" />
					</label>
					<label className="flex items-center gap-2 pb-1 text-xs font-semibold text-gray-600">
						<input type="checkbox" checked={onlineOnly} onChange={(e) => setOnlineOnly(e.target.checked)} className="h-4 w-4 accent-teal-700" />
						<Video className="h-3.5 w-3.5 text-teal-700" /> {medicalT(locale, 'onlineCare')} only
					</label>
					<label className="block text-xs font-semibold text-gray-600">
						Sort
						<select className="mt-1 block w-44 border border-gray-300 bg-white px-2.5 py-2 text-sm" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
							{SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
						</select>
					</label>
					{filtersActive && (
						<button
							type="button"
							onClick={() => { setSpecialty(''); setLanguage(''); setOnlineOnly(false); setMaxFee(0); }}
							className="inline-flex items-center gap-1.5 pb-1 text-xs font-semibold text-teal-700 hover:underline"
						>
							<RotateCcw className="h-3.5 w-3.5" /> Clear filters
						</button>
					)}
				</div>
			</div>

			{loading ? (
				<div className="grid min-h-64 place-items-center"><Loader2 className="h-7 w-7 animate-spin text-teal-700" /></div>
			) : error ? (
				<div className="mt-8 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">The directory API is unavailable: {error}</div>
			) : filtered.length === 0 ? (
				<div className="mt-8 border border-gray-200 bg-gray-50 p-10 text-center text-sm text-gray-500">{medicalT(locale, 'noDoctors')}</div>
			) : (
				<>
					<p className="mt-6 text-sm text-gray-600">{filtered.length} verified doctor{filtered.length === 1 ? '' : 's'}</p>
					<div className="mt-3 grid gap-5 md:grid-cols-2">
						{filtered.map((doctor) => (
							<article key={doctor.id} className="border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md">
								<div className="flex items-start gap-4">
									<div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-teal-50 text-teal-700">
										{doctor.avatarUrl ? <img src={doctor.avatarUrl} alt="" className="h-full w-full object-cover" /> : <Stethoscope className="h-6 w-6" />}
									</div>
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-start justify-between gap-2">
											<div>
												<h2 className="text-lg font-bold text-gray-950">Dr. {doctor.name}</h2>
												<p className="mt-1 text-sm font-medium text-teal-700">{doctor.specialization.join(' · ') || 'General medicine'}</p>
											</div>
											<span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-800">
												<Star className="h-4 w-4 fill-amber-400 text-amber-400" />{Number(doctor.rating || 0).toFixed(1)}
											</span>
										</div>
										<p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">{doctor.bio || `${doctor.experienceYears || 0} years of clinical experience.`}</p>
										<div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-500">
											<span>{doctor.experienceYears || 0} {medicalT(locale, 'experience')}</span>
											{doctor.availableForOnline && <span className="inline-flex items-center gap-1 text-teal-700"><Video className="h-3.5 w-3.5" />{medicalT(locale, 'onlineCare')}</span>}
											{!!doctor.languages?.length && <span>{doctor.languages.join(', ')}</span>}
											<span className="font-semibold text-gray-800">${Number(doctor.consultationFee || 0).toFixed(2)}</span>
										</div>
									</div>
								</div>
								<a href={localizeHref(`/doctors/${doctor.id}`)} className="mt-5 inline-flex items-center gap-1.5 border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-700 hover:text-white">
									{medicalT(locale, 'viewProfile')} <ArrowRight className="h-4 w-4" />
								</a>
							</article>
						))}
					</div>
				</>
			)}
		</div>
	);
}
