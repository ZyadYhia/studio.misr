import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Slot } from '@/components/entries/photo-number-slot';
import type { PhotoNumberInput } from '@/lib/caption-rules';
import { photoNumberError } from '@/lib/caption-rules';
import type { EditedEntry, Prefix } from './types';

/** A field of the edit screen: a saved number, or one still missing. */
export type NumberSlot = Slot & {
    /** The saved number it corrects; null for a missing one. */
    savedId: number | null;
    prefixes: string[];
    disabled: boolean;
    /** Differs from what is saved, or filled when nothing is. */
    changed: boolean;
};

/** The key of a saved number's field. */
export const savedKey = (id: number): string => `saved-${id}`;

type Options = {
    entry: EditedEntry;
    /** «عدد الصور» as it is on the screen. */
    count: number;
    prefixes: Prefix[];
    photoNumbersToday: string[];
    mayAddNumbers: boolean;
    /** The server's messages, by `<slot key>.prefix` and `.number`. */
    serverErrors: Record<string, string>;
};

/**
 * The photo number fields: every saved number, then one for each photo still
 * without one, for users who may add them (PRD 02 D2-59 b, f, g; D2-39,
 * D2-49, D2-50).
 */
export function useNumberSlots({
    entry,
    count,
    prefixes,
    photoNumbersToday,
    mayAddNumbers,
    serverErrors,
}: Options) {
    const { t } = useTranslation();
    const [typed, setTyped] = useState<
        Record<string, Partial<PhotoNumberInput>>
    >({});

    const current = prefixes.map(({ value }) => value);
    const defaultPrefix =
        prefixes.find(({ isDefault }) => isDefault)?.value ?? '';
    const saved = entry.photoNumbers;
    const missing = mayAddNumbers ? Math.max(0, count - saved.length) : 0;

    /** What a field holds; a prefix removed meanwhile counts as none (D2-39). */
    function input(
        key: string,
        from: PhotoNumberInput,
        options: string[],
    ): PhotoNumberInput {
        const prefix = typed[key]?.prefix ?? from.prefix;

        return {
            prefix: options.includes(prefix) ? prefix : '',
            number: typed[key]?.number ?? from.number,
        };
    }

    const fields = [
        ...saved.map((number) => {
            const key = savedKey(number.id);
            // The prefix it was saved with stays its own choice (D2-59 g).
            const options = current.includes(number.prefix)
                ? current
                : [number.prefix, ...current];
            const now = input(key, number, options);

            return {
                key,
                savedId: number.id,
                prefixes: options,
                disabled: !number.canCorrect,
                changed:
                    now.prefix !== number.prefix ||
                    now.number !== number.number,
                ...now,
            };
        }),
        ...Array.from({ length: missing }, (_, index) => {
            const key = `added-${index}`;
            const now = input(
                key,
                { prefix: defaultPrefix, number: '' },
                current,
            );

            return {
                key,
                savedId: null,
                prefixes: current,
                disabled: !entry.canAddNumbers,
                changed: now.number !== '',
                ...now,
            };
        }),
    ];

    const slots = fields.map((field): NumberSlot => {
        const { key, prefix, number, changed } = field;
        const full = prefix + number;
        const wrong = changed
            ? photoNumberError({ prefix, number })
            : undefined;
        const emptied = field.savedId !== null && number === '';
        const serverPrefix = serverErrors[`${key}.prefix`];
        const error = emptied
            ? t('edit_entry.numbers.emptied')
            : wrong === undefined
              ? (serverPrefix ?? serverErrors[`${key}.number`])
              : t(`entries.validation.${wrong}`);

        return {
            ...field,
            error,
            prefixInvalid:
                wrong === 'prefix' ||
                (wrong === undefined && serverPrefix !== undefined),
            // Only under a number corrected or added here (D2-50).
            duplicate:
                changed &&
                error === undefined &&
                (photoNumbersToday.includes(full) ||
                    fields.some(
                        (other) =>
                            other.key !== key &&
                            other.number !== '' &&
                            other.prefix + other.number === full,
                    )),
        };
    });

    function change(
        key: string,
        part: 'prefix' | 'number',
        value: string,
    ): void {
        setTyped((all) => ({ ...all, [key]: { ...all[key], [part]: value } }));
    }

    return { slots, change };
}
