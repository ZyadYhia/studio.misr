import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

type Props = {
    count: number;
    /** «عدد الصور» never goes below it (PRD 01 D1-25, PRD 02 D2-44). */
    min: number;
    /** The text under the label. */
    hint: string;
    labelId: string;
    disabled?: boolean;
    onChange: (count: number) => void;
};

/**
 * «عدد الصور» with its − and + buttons, no maximum (PRD 01 D1-29). Used on
 * the customer form (T-010) and the edit screen (T-014).
 */
export function PhotoStepper({
    count,
    min,
    hint,
    labelId,
    disabled = false,
    onChange,
}: Props) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
                <span id={labelId} className="entry-label">
                    {t('entries.count.label')}
                </span>
                <span className="entry-hint">{hint}</span>
            </div>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    className="size-control has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5"
                    aria-label={t('entries.count.less')}
                    disabled={disabled || count <= min}
                    onClick={() => onChange(count - 1)}
                    data-test="photo-count-less"
                >
                    <Minus aria-hidden="true" />
                </Button>
                <output
                    aria-live="polite"
                    className="min-w-14 text-center text-[1.5em] font-bold tabular-nums"
                    data-test="photo-count-value"
                >
                    {count}
                </output>
                <Button
                    type="button"
                    variant="outline"
                    className="size-control has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5"
                    aria-label={t('entries.count.more')}
                    disabled={disabled}
                    onClick={() => onChange(count + 1)}
                    data-test="photo-count-more"
                >
                    <Plus aria-hidden="true" />
                </Button>
            </div>
        </div>
    );
}
