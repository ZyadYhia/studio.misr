import { useTranslation } from 'react-i18next';
import { FieldError } from '@/components/entries/field-error';
import { PhotoNumberChip } from '@/components/entries/photo-number-chip';
import { PhotoStepper } from '@/components/entries/photo-stepper';
import {
    SegmentedControl,
    SegmentedItem,
} from '@/components/segmented-control';
import { Separator } from '@/components/ui/separator';

/** A photo with its print status as it is on the screen. */
export type PrintedPhoto = {
    /** The key of its photo number's field. */
    key: string;
    fullNumber: string;
    printed: boolean;
    /** Whether it may be marked printed now (D2-42). */
    canMark: boolean;
};

type Props = {
    count: number;
    /** Photo numbers saved: the count never goes below them (D2-44). */
    added: number;
    countDisabled: boolean;
    countError?: string;
    onCountChange: (count: number) => void;
    /**
     * The saved photo numbers, then those typed in this save (D2-42); null
     * hides their print status (D2-59 i).
     */
    photos: PrintedPhoto[] | null;
    printError?: string;
    onPrintedChange: (key: string, printed: boolean) => void;
};

/**
 * «عدد الصور», and the print status of each photo for whoever may change it
 * (PRD 02 D2-35, D2-42, D2-44, D2-53; design-system.md DS-39, DS-44).
 */
export function CountAndPrint({
    count,
    added,
    countDisabled,
    countError,
    onCountChange,
    photos,
    printError,
    onPrintedChange,
}: Props) {
    const { t } = useTranslation();
    const min = Math.max(added, 1);
    const many = photos !== null && photos.length > 1;

    return (
        <section
            aria-labelledby="photo-count-label"
            aria-describedby={
                countError === undefined ? undefined : 'photo-count-error'
            }
            className="flex flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-xs"
            data-test="photo-count"
        >
            <PhotoStepper
                count={count}
                min={min}
                hint={t('edit_entry.count.hint', { number: min })}
                labelId="photo-count-label"
                disabled={countDisabled}
                onChange={onCountChange}
            />
            {countError !== undefined && (
                <FieldError id="photo-count-error" message={countError} />
            )}

            {photos !== null && photos.length > 0 && (
                <>
                    <Separator />
                    <div
                        className="flex flex-col gap-3"
                        data-test="print-statuses"
                    >
                        {many && (
                            <span className="entry-label">
                                {t('edit_entry.print_status')}
                            </span>
                        )}
                        {photos.map(({ key, fullNumber, printed, canMark }) => (
                            <div
                                key={key}
                                className="flex flex-wrap items-center justify-between gap-4"
                            >
                                {many ? (
                                    <PhotoNumberChip number={fullNumber} />
                                ) : (
                                    <span className="entry-label">
                                        {t('edit_entry.print_status')}
                                    </span>
                                )}
                                <SegmentedControl
                                    type="single"
                                    value={printed ? 'printed' : 'not_printed'}
                                    aria-label={t(
                                        'edit_entry.print_status_of',
                                        {
                                            number: fullNumber,
                                        },
                                    )}
                                    aria-describedby={
                                        printError === undefined
                                            ? undefined
                                            : 'print-status-error'
                                    }
                                    onValueChange={(value) => {
                                        if (value !== '') {
                                            onPrintedChange(
                                                key,
                                                value === 'printed',
                                            );
                                        }
                                    }}
                                    data-test="photo-print-status"
                                >
                                    <SegmentedItem
                                        value="not_printed"
                                        data-test="set-not-printed"
                                    >
                                        {t('print_status.not_printed')}
                                    </SegmentedItem>
                                    <SegmentedItem
                                        value="printed"
                                        disabled={!canMark}
                                        data-test="set-printed"
                                    >
                                        {t('print_status.printed')}
                                    </SegmentedItem>
                                </SegmentedControl>
                            </div>
                        ))}
                        {printError !== undefined && (
                            <FieldError
                                id="print-status-error"
                                message={printError}
                            />
                        )}
                    </div>
                </>
            )}
        </section>
    );
}
