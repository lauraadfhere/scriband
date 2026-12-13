'use client';

import { useRef, useState } from 'react';
import {
	Bold,
	Italic,
	Underline,
	List,
	ListOrdered,
	Heading2,
	Heading3,
	RemoveFormatting,
	Undo2,
	Redo2,
} from 'lucide-react';

/**
 * Dependency-free rich text editor built on contentEditable + execCommand.
 * Emits sanitized-ish HTML (paragraphs, headings, lists, basic inline styles)
 * that the API already stores in `descriptionHtml` fields.
 */
export function RichTextEditor({
	value,
	onChange,
	placeholder,
	minHeight = '8rem',
}: {
	value: string;
	onChange: (html: string) => void;
	placeholder?: string;
	minHeight?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const [focused, setFocused] = useState(false);

	function exec(command: string, arg?: string) {
		ref.current?.focus();
		document.execCommand(command, false, arg);
		onChange(ref.current?.innerHTML || '');
	}

	function handleInput() {
		onChange(ref.current?.innerHTML || '');
	}

	function handlePaste(event: React.ClipboardEvent) {
		// Paste as plain text to keep stored HTML clean and safe.
		event.preventDefault();
		const text = event.clipboardData.getData('text/plain');
		document.execCommand('insertText', false, text);
	}

	const buttons: { title: string; icon: React.ReactNode; run: () => void }[] = [
		{ title: 'Bold', icon: <Bold className="h-4 w-4" />, run: () => exec('bold') },
		{ title: 'Italic', icon: <Italic className="h-4 w-4" />, run: () => exec('italic') },
		{ title: 'Underline', icon: <Underline className="h-4 w-4" />, run: () => exec('underline') },
		{ title: 'Heading', icon: <Heading2 className="h-4 w-4" />, run: () => exec('formatBlock', 'h3') },
		{ title: 'Subheading', icon: <Heading3 className="h-4 w-4" />, run: () => exec('formatBlock', 'h4') },
		{ title: 'Bulleted list', icon: <List className="h-4 w-4" />, run: () => exec('insertUnorderedList') },
		{ title: 'Numbered list', icon: <ListOrdered className="h-4 w-4" />, run: () => exec('insertOrderedList') },
		{ title: 'Clear formatting', icon: <RemoveFormatting className="h-4 w-4" />, run: () => exec('removeFormat') },
		{ title: 'Undo', icon: <Undo2 className="h-4 w-4" />, run: () => exec('undo') },
		{ title: 'Redo', icon: <Redo2 className="h-4 w-4" />, run: () => exec('redo') },
	];

	return (
		<div className={`border bg-white ${focused ? 'border-teal-700' : 'border-gray-300'}`}>
			<div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
				{buttons.map((button) => (
					<button
						key={button.title}
						type="button"
						title={button.title}
						aria-label={button.title}
						onMouseDown={(event) => event.preventDefault()}
						onClick={button.run}
						className="grid h-8 w-8 place-items-center text-gray-600 transition-colors hover:bg-gray-200 hover:text-teal-700"
					>
						{button.icon}
					</button>
				))}
			</div>
			<div className="relative">
				{!value && !focused && placeholder && (
					<span className="pointer-events-none absolute left-4 top-3 text-sm text-gray-400">{placeholder}</span>
				)}
				<div
					ref={ref}
					contentEditable
					role="textbox"
					aria-multiline="true"
					className="rte-content px-4 py-3 text-sm leading-6 text-gray-800 outline-none"
					style={{ minHeight }}
					onInput={handleInput}
					onPaste={handlePaste}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
					dangerouslySetInnerHTML={{ __html: value }}
				/>
			</div>
			<style>{`
				.rte-content h3 { font-size: 1.05rem; font-weight: 700; margin: 0.75rem 0 0.25rem; }
				.rte-content h4 { font-size: 0.95rem; font-weight: 600; margin: 0.6rem 0 0.2rem; }
				.rte-content ul { list-style: disc; padding-inline-start: 1.4rem; margin: 0.35rem 0; }
				.rte-content ol { list-style: decimal; padding-inline-start: 1.4rem; margin: 0.35rem 0; }
				.rte-content p { margin: 0.35rem 0; }
			`}</style>
		</div>
	);
}
