import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
import { Button } from '@/components/ui/button';

type Props = {
    count: number;
    mode: App.Enums.CaptionMode;
    onCountChange: (count: number) => void;
    onModeChange: (mode: App.Enums.CaptionMode) => void;
};

/**
 * «عدد الصور»: starts at 1, no maximum (PRD 01 D1-25, D1-29); with more than
 * one photo, the same text for all or a different text per photo (D1-9).
 */
export function PhotoCount({
    count,
    mode,
    onCountChange,
    onModeChange,
}: Props) {
    const { t } = useTranslation();

    return (
        <section
            aria-labelledby="photo-count-label"
            className="flex flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-xs"
            data-test="photo-count"
        >
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <span id="photo-count-label" className="entry-label">
                        {t('entries.count.label')}
                    </span>
                    <span className="entry-hint">
                        {t('entries.count.hint')}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        className="size-control has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5"
                        aria-label={t('entries.count.less')}
                        disabled={count <= 1}
                        onClick={() => onCountChange(count - 1)}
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
                        onClick={() => onCountChange(count + 1)}
                        data-test="photo-count-more"
                    >
                        <Plus aria-hidden="true" />
                    </Button>
                </div>
            </div>

            {count > 1 && (
                <div className="flex flex-col gap-2">
                    <span className="entry-label">
                        {t('entries.mode.label')}
                    </span>
                    <SegmentedControl
                        type="single"
                        full
                        value={mode}
                        aria-label={t('entries.mode.label')}
                        onValueChange={(value) => {
                            if (value !== '') {
                                onModeChange(value as App.Enums.CaptionMode);
                            }
                        }}
                        data-test="caption-mode"
                    >
                        {(['same', 'different'] as const).map((value) => (
                            <SegmentedItem
                                key={value}
                                value={value}
                                className="text-sm [.size-tablet_&]:px-4 [.size-tablet_&]:text-base"
                                data-test={`caption-mode-${value}`}
                            >
                                {t(`entries.mode.${value}`)}
                            </SegmentedItem>
                        ))}
                    </SegmentedControl>
                </div>
            )}
        </section>
    );
}
