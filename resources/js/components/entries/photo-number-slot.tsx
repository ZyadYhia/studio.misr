import { useTranslation } from 'react-i18next';
import { DuplicateNumberWarning } from '@/components/entries/duplicate-number-warning';
import { FieldError } from '@/components/entries/field-error';
import { PhotoNumberField } from '@/components/photo-number-field';
import type { PhotoNumberInput } from '@/lib/caption-rules';

/** A photo number field of a form, with what it shows under it. */
export type Slot = PhotoNumberInput & {
    key: string;
    error?: string;
    /** The prefix is missing or was refused: the Select is marked too. */
    prefixInvalid: boolean;
    duplicate: boolean;
};

type Props = {
    slot: Slot;
    /** «رقم الصورة n». */
    place: number;
    prefixes: string[];
    disabled?: boolean;
    onChange: (key: string, part: 'prefix' | 'number', value: string) => void;
};

/**
 * «رقم الصورة n» with its field, its error and the duplicate-today warning
 * (design-system.md DS-30; PRD 02 D2-3, D2-49, D2-50). Used on the customer
 * form (T-010) and the edit screen (T-014).
 */
export function PhotoNumberSlot({
    slot,
    place,
    prefixes,
    disabled = false,
    onChange,
}: Props) {
    const { t } = useTranslation();
    const id = `photo-number-${slot.key}`;
    const { error } = slot;

    return (
        <div
            className="flex min-w-0 flex-col gap-2"
            data-test="photo-number-slot"
        >
            <label htmlFor={id} className="entry-label font-normal">
                {t('entries.photo_numbers.slot', { number: place })}
            </label>
            <PhotoNumberField
                id={id}
                prefixes={prefixes}
                prefix={slot.prefix}
                number={slot.number}
                disabled={disabled}
                invalid={error !== undefined}
                prefixInvalid={slot.prefixInvalid}
                describedBy={error === undefined ? undefined : `${id}-error`}
                onPrefixChange={(value) => onChange(slot.key, 'prefix', value)}
                onNumberChange={(value) => onChange(slot.key, 'number', value)}
            />
            {error !== undefined && (
                <FieldError id={`${id}-error`} message={error} />
            )}
            {slot.duplicate && (
                <DuplicateNumberWarning number={slot.prefix + slot.number} />
            )}
        </div>
    );
}
