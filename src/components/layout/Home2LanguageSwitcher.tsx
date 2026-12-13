'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import {
	LANGUAGES,
	LOCALE_PATTERN,
	getDir,
	languageByCode,
	localizedPath,
	stripLocale,
	type Locale,
} from '@/i18n/locales';

export function Home2LanguageSwitcher() {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);
	const pathname = usePathname() ?? '/';

	// Detect current locale from pathname (all site locales)
	const match = pathname.match(LOCALE_PATTERN);
	const currentLocale = (match?.[1] ?? 'en') as Locale;
	const currentLang = languageByCode(currentLocale);
	const restPath = stripLocale(pathname);

	// Close on outside click / Escape
	useEffect(() => {
		function onDown(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
		}
		function onKey(e: KeyboardEvent) {
			if (e.key === 'Escape') setOpen(false);
		}
		document.addEventListener('mousedown', onDown);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onDown);
			document.removeEventListener('keydown', onKey);
		};
	}, []);

	return (
		<div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
			<style>{`
				.home2-lang-switcher-btn {
					display: flex;
					align-items: center;
					gap: 0.5rem;
					background: transparent;
					border: none;
					padding: 0.5rem 0.75rem;
					color: white;
					cursor: pointer;
					font-size: 0.875rem;
					font-weight: 500;
					transition: opacity 0.2s ease;
				}

				.home2-lang-switcher-btn:hover {
					opacity: 0.8;
				}

				.home2-lang-icon {
					width: 18px;
					height: 18px;
					filter: brightness(0) invert(1);
				}

				.home2-lang-caret {
					transition: transform 0.2s ease;
				}

				.home2-lang-caret-open {
					transform: rotate(180deg);
				}

				.home2-lang-dropdown {
					position: absolute;
					top: calc(100% + 0.5rem);
					inset-inline-end: 0;
					background: #fff;
					box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
					min-width: 170px;
					z-index: 100;
					overflow: visible;
					border-radius: 8px;
				}

				.home2-lang-dropdown::before {
					content: '';
					position: absolute;
					top: -8px;
					inset-inline-end: 12px;
					width: 0;
					height: 0;
					border-left: 8px solid transparent;
					border-right: 8px solid transparent;
					border-bottom: 8px solid #fff;
				}

				.home2-lang-dropdown-inner {
					position: relative;
					background: white;
					z-index: 1;
					border-radius: 8px;
					overflow: hidden;
					max-height: 320px;
					overflow-y: auto;
				}

				.home2-lang-option {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 0.75rem;
					padding: 0.75rem 1rem;
					border: none;
					background: white;
					color: #333;
					cursor: pointer;
					width: 100%;
					text-align: start;
					font-size: 0.875rem;
					font-weight: 400;
					text-decoration: none;
					transition: background-color 0.15s ease;
				}

				.home2-lang-option:not(:last-child) {
					border-bottom: 1px solid #e5e7eb;
				}

				.home2-lang-option:hover {
					background: #f5f5f5;
				}

				.home2-lang-option-active {
					background: #e8f4f7;
					color: #066d8a;
					font-weight: 600;
				}

				.home2-lang-option-active:hover {
					background: #dce9ed;
				}

				.home2-lang-check {
					font-weight: 700;
				}
			`}</style>

			<button
				onClick={() => setOpen((o) => !o)}
				className="home2-lang-switcher-btn"
				aria-label="Switch language"
				aria-expanded={open}
				aria-haspopup="listbox"
				title="Change language"
			>
				<Image
					src="/world.png"
					alt=""
					width={18}
					height={18}
					className="home2-lang-icon"
					aria-hidden="true"
					priority
				/>
				<span>{currentLang.label}</span>
				<svg
					className={`home2-lang-caret${open ? ' home2-lang-caret-open' : ''}`}
					width="10"
					height="10"
					viewBox="0 0 10 10"
					aria-hidden="true"
				>
					<path d="M2 3.5 L5 6.5 L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
				</svg>
			</button>

			{open && (
				<div className="home2-lang-dropdown">
					<div className="home2-lang-dropdown-inner" role="listbox" dir={getDir(currentLocale)}>
						{LANGUAGES.map((lang) => (
							<a
								key={lang.code}
								href={localizedPath(lang.code, restPath)}
								className={`home2-lang-option${lang.code === currentLocale ? ' home2-lang-option-active' : ''}`}
								role="option"
								aria-selected={lang.code === currentLocale}
								hrefLang={lang.code}
								onClick={() => setOpen(false)}
							>
								<span>{lang.name}</span>
								{lang.code === currentLocale && <span className="home2-lang-check" aria-hidden="true">✓</span>}
							</a>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
