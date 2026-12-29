export type EditedEntry = App.DataTransferObjects.Output.EditedEntryData;

export type Prefix = App.DataTransferObjects.Output.PhotoNumberPrefixData;

/** What the user's permissions show on the edit screen (PRD 02 D2-59 i). */
export type Abilities = {
    canSeeMobile: boolean;
    /** Their own recent numbers, or any number. */
    canCorrectNumbers: boolean;
    canCorrectAnyNumber: boolean;
    /** "Add photo number"; when it is open now is the entry's `canAddNumbers`. */
    mayAddNumbers: boolean;
    canChangePrintStatus: boolean;
};

export type Props = Abilities & {
    entry: EditedEntry;
    prefixes: Prefix[];
    /** For the duplicate warning; empty without "Add photo number" (D2-50). */
    photoNumbersToday: string[];
    canViewHistory: boolean;
    /** The list the screen was opened from, with its filters. */
    backUrl: string;
};

/** What a save ended with, told to the page (PRD 02 D2-59 c – e). */
export type Outcome = 'saved' | 'changed' | 'time_over';
