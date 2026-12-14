// Text pasted into an abstract or a research summary often comes from a PDF, a LaTeX source,
// Word or a web page: lines cut mid-sentence, broken ligatures and accents, LaTeX or HTML
// markup. tidy-abstract (also used by the SIOE and SIDE extranets) repairs it on paste.
import { tidyAbstractWithReport } from 'tidy-abstract';

export const TIDY_NOTICE =
	'The pasted text was cleaned up (line breaks, characters broken by the PDF, LaTeX or HTML markup). Please check it; Ctrl+Z (⌘Z on a Mac) undoes it.';

/** Cleans up the text pasted into a textarea; true if it was changed. */
export function tidyPaste(event: ClipboardEvent): boolean {
	const textarea = event.currentTarget as HTMLTextAreaElement;
	const pasted = event.clipboardData?.getData('text/plain') ?? '';
	const { text, fixes } = tidyAbstractWithReport(pasted);
	// Spaces alone are not worth taking over the paste
	if (fixes.every((fix) => fix === 'spacing')) return false;
	event.preventDefault();
	textarea.focus();
	// insertText keeps the undo history and fires "input"; setRangeText is the fallback
	if (!document.execCommand?.('insertText', false, text)) {
		textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
		textarea.dispatchEvent(new Event('input', { bubbles: true }));
	}
	return true;
}
