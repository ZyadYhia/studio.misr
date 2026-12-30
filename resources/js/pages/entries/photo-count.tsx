import { useTranslation } from 'react-i18next';
import { PhotoStepper } from '@/components/entries/photo-stepper';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';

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
            <PhotoStepper
                count={count}
                min={1}
                hint={t('entries.count.hint')}
                labelId="photo-count-label"
                onChange={onCountChange}
            />

            {count > 1 && (
                <div className="flex flex-col gap-2">
                    <span className="entry-label">
                        {t('entries.mode.label')}
                    </span>
                    <SegmentedControl
                        type="single"
                        full
                        // The options sit one under the other when they
                        // don't fit side by side (DS-45).
                        className="h-auto flex-wrap gap-y-0"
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
                                className="h-[calc(var(--control-height)-var(--spacing)*2)]"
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
