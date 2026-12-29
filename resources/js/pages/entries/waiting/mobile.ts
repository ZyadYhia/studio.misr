import type { WaitingEntry } from './types';

/** «•••• 4821», or «—» without a mobile. */
export function mobileText(entry: WaitingEntry): string {
    return entry.mobileEnding === null ? '—' : `•••• ${entry.mobileEnding}`;
}
