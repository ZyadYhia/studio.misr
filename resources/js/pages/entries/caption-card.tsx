import { useTranslation } from 'react-i18next';
import { CaptionFields } from '@/components/entries/caption-fields';
import type { Slot } from '@/components/entries/photo-number-slot';
import { PhotoNumberSlot } from '@/components/entries/photo-number-slot';
import type { Caption, CaptionField } from '@/lib/caption-rules';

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
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-50 text-sm font-bold text-primary dark:bg-brand-950 dark:text-brand-400">
                        {index + 1}
                    </span>
                    <h2 className="text-lg leading-snug font-semibold">
                        {title}
                    </h2>
                </div>
            )}

            <CaptionFields
                id={`caption-${index}`}
                caption={caption}
                errors={errors}
                tablet={tablet}
                onChange={onChange}
            />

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
                        {slots.map((slot, k) => (
                            <PhotoNumberSlot
                                key={slot.key}
                                slot={slot}
                                place={firstSlotNumber + k}
                                prefixes={prefixes}
                                onChange={onSlotChange}
                            />
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
