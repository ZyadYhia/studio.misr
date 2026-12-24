import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhotoNumberField } from '@/components/photo-number-field';
import { Input } from '@/components/ui/input';
import type { Caption, CaptionField } from '@/lib/caption-rules';
import { cn } from '@/lib/utils';
import type { Slot } from './types';

type Props = {
    /** 0-based place of this caption in the form. */
    index: number;
    caption: Caption;
    errors: Partial<Record<CaptionField, string>>;
    /** «الصورة 1», «الصورة 2», … with a different caption per photo (D1-27). */
    perPhoto: boolean;
    tablet: boolean;
    /** The photo number fields under it; null hides the part (D1-17). */
    slots: Slot[] | null;
    /** The number shown in each field's label, «رقم الصورة n». */
    firstSlotNumber: number;
    prefixes: string[];
    onChange: (field: CaptionField, value: string) => void;
    onSlotChange: (
        key: string,
        part: 'prefix' | 'number',
        value: string,
    ) => void;
};

const FIELDS: {
    field: CaptionField;
    label: string;
    placeholder: string;
}[] = [
    { field: 'name', label: 'name', placeholder: 'name_placeholder' },
    { field: 'extra_1', label: 'extra_1', placeholder: 'extra_placeholder' },
    { field: 'extra_2', label: 'extra_2', placeholder: 'extra_placeholder' },
    { field: 'mobile', label: 'mobile', placeholder: 'mobile_placeholder' },
];

/** A field's red message under it, with the warning icon (DS-34). */
function FieldError({ id, message }: { id: string; message: string }) {
    return (
        <span id={id} className="flex items-center gap-1.5 entry-error">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            {message}
        </span>
    );
}

/**
 * One set of caption fields: name (required), extra info 1 and 2, mobile
 * (optional) (PRD 01 D1-2, D1-16), and on the staff PC the photo number
 * fields under them (D1-17, design-system.md DS-30).
 */
export function CaptionCard({
    index,
    caption,
    errors,
    perPhoto,
    tablet,
    slots,
    firstSlotNumber,
    prefixes,
    onChange,
    onSlotChange,
}: Props) {
    const { t } = useTranslation();
    const title = t('entries.photo', { number: index + 1 });

    return (
        <section
            aria-label={perPhoto ? title : undefined}
            className="flex flex-col gap-5 rounded-xl border bg-card p-5 text-card-foreground shadow-xs"
            data-test="caption"
        >
            {perPhoto && (
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-primary dark:bg-brand-950 dark:text-brand-400">
                        {index + 1}
                    </span>
                    <h2 className="text-lg leading-snug font-semibold">
                        {title}
                    </h2>
                </div>
            )}

            <div
                className={cn(
                    'grid',
                    tablet
                        ? 'grid-cols-1 gap-5'
                        : 'grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4',
                )}
            >
                {FIELDS.map(({ field, label, placeholder }) => {
                    const id = `caption-${index}-${field}`;
                    const error = errors[field];

                    return (
                        <div
                            key={field}
                            className={cn(
                                'flex min-w-0 flex-col gap-2',
                                field === 'name' && !tablet && 'col-span-full',
                            )}
                        >
                            <label htmlFor={id} className="entry-label">
                                {t(`entries.fields.${label}`)}
                                {field === 'name' && (
                                    <span
                                        className="ms-1 text-destructive"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                )}
                                {field === 'mobile' && (
                                    <span className="ms-1 font-normal text-muted-foreground">
                                        {t('entries.fields.optional')}
                                    </span>
                                )}
                            </label>
                            <Input
                                id={id}
                                dir={field === 'mobile' ? 'ltr' : 'rtl'}
                                inputMode={field === 'mobile' ? 'tel' : 'text'}
                                autoComplete="off"
                                value={caption[field]}
                                placeholder={t(`entries.fields.${placeholder}`)}
                                aria-invalid={error !== undefined || undefined}
                                aria-required={field === 'name' || undefined}
                                aria-describedby={
                                    error === undefined
                                        ? undefined
                                        : `${id}-error`
                                }
                                className={cn(
                                    field === 'mobile' && 'tabular-nums',
                                )}
                                onChange={(event) =>
                                    onChange(field, event.target.value)
                                }
                                data-test={`field-${field}`}
                            />
                            {error !== undefined && (
                                <FieldError
                                    id={`${id}-error`}
                                    message={error}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {slots !== null && (
                <div
                    className="flex flex-col gap-3 border-t border-dashed pt-4"
                    data-test="photo-numbers"
                >
                    <div className="flex flex-col gap-0.5">
                        <span className="entry-label">
                            {t('entries.photo_numbers.title')}
                        </span>
                        <span className="entry-hint">
                            {t('entries.photo_numbers.hint')}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {slots.map((slot, k) => {
                            const id = `photo-number-${slot.key}`;
                            const full = slot.prefix + slot.number;

                            return (
                                <div
                                    key={slot.key}
                                    className="flex min-w-0 flex-col gap-2"
                                    data-test="photo-number-slot"
                                >
                                    <label
                                        htmlFor={id}
                                        className="entry-label font-normal"
                                    >
                                        {t('entries.photo_numbers.slot', {
                                            number: firstSlotNumber + k,
                                        })}
                                    </label>
                                    <PhotoNumberField
                                        id={id}
                                        prefixes={prefixes}
                                        prefix={slot.prefix}
                                        number={slot.number}
                                        invalid={slot.error !== undefined}
                                        prefixInvalid={slot.prefixInvalid}
                                        describedBy={
                                            slot.error === undefined
                                                ? undefined
                                                : `${id}-error`
                                        }
                                        onPrefixChange={(value) =>
                                            onSlotChange(
                                                slot.key,
                                                'prefix',
                                                value,
                                            )
                                        }
                                        onNumberChange={(value) =>
                                            onSlotChange(
                                                slot.key,
                                                'number',
                                                value,
                                            )
                                        }
                                    />
                                    {slot.error !== undefined && (
                                        <FieldError
                                            id={`${id}-error`}
                                            message={slot.error}
                                        />
                                    )}
                                    {slot.duplicate && (
                                        <div
                                            role="status"
                                            className="flex items-start gap-3 rounded-[10px] bg-status-duplicate-photo-number px-4 py-3 text-sm text-status-duplicate-photo-number-foreground"
                                            data-test="duplicate-warning"
                                        >
                                            <TriangleAlert
                                                className="mt-0.5 size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                {t(
                                                    'entries.photo_numbers.duplicate',
                                                    { number: full },
                                                )}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </section>
    );
}
