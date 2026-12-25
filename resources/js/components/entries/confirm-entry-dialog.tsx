import { Check, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Caption, CaptionField } from '@/lib/caption-rules';
import { cn } from '@/lib/utils';

type Props = {
    open: boolean;
    /** One caption, or one per photo with a different caption per photo. */
    captions: Caption[];
    /** Titles each block «الصورة 1», «الصورة 2», … (D1-35). */
    perPhoto: boolean;
    /** The tablet's larger sizes (DS-11). */
    tablet?: boolean;
    saving?: boolean;
    onBack: () => void;
    onConfirm: () => void;
};

const ROWS: {
    field: CaptionField;
    label: string;
    dir: 'rtl' | 'ltr' | 'auto';
}[] = [
    { field: 'name', label: 'entries.fields.name', dir: 'auto' },
    { field: 'mobile', label: 'entries.fields.mobile', dir: 'ltr' },
    { field: 'extra_1', label: 'entries.fields.extra_1', dir: 'auto' },
    { field: 'extra_2', label: 'entries.fields.extra_2', dir: 'auto' },
];

/**
 * «راجع البيانات قبل الحفظ»: a text summary of what was typed before it is
 * saved, name, mobile, extra info 1 and 2, empty ones hidden, nothing else
 * (PRD 01 D1-33 – D1-35, D1-37; design-system.md DS-23). «رجوع للتعديل»
 * closes it and keeps everything typed; «تأكيد» saves. Used on the customer
 * form (T-010) and the edit screen (T-014).
 */
export function ConfirmEntryDialog({
    open,
    captions,
    perPhoto,
    tablet = false,
    saving = false,
    onBack,
    onConfirm,
}: Props) {
    const { t } = useTranslation();

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => {
                // Not while the save runs: going back would lose what is
                // typed when it lands (D1-34).
                if (!next && !saving) {
                    onBack();
                }
            }}
        >
            <AlertDialogContent
                // Rendered outside the tablet layout, so it sets the tablet
                // sizes itself (DS-11, DS-23). Above the overlay (z-50): opened
                // again while it still fades out, the overlay is added after
                // it and would cover the buttons.
                className={cn(
                    'z-51 max-h-[calc(100svh-2rem)] overflow-auto rounded-[14px] bg-card text-control',
                    tablet
                        ? 'size-tablet gap-5 p-8 data-[size=default]:sm:max-w-[640px]'
                        : 'gap-4 p-6 data-[size=default]:sm:max-w-[520px]',
                )}
                data-test="confirm-dialog"
            >
                <AlertDialogHeader className="gap-1.5 text-start sm:text-start">
                    <AlertDialogTitle className="text-[1.25em] leading-snug font-semibold">
                        {t('entries.confirm.title')}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-control">
                        {t('entries.confirm.description')}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {captions.map((caption, index) => (
                    <div
                        key={index}
                        className="flex flex-col gap-2 rounded-[10px] bg-muted px-4 py-3.5"
                        data-test="confirm-block"
                    >
                        {perPhoto && (
                            <strong>
                                {t('entries.photo', { number: index + 1 })}
                            </strong>
                        )}
                        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                            {ROWS.filter(
                                ({ field }) => caption[field].trim() !== '',
                            ).map(({ field, label, dir }) => (
                                <div key={field} className="contents">
                                    <dt className="text-muted-foreground">
                                        {t(label)}
                                    </dt>
                                    <dd
                                        dir={dir}
                                        className="m-0 text-start font-semibold"
                                        data-test={`confirm-${field}`}
                                    >
                                        {caption[field]}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                ))}

                <AlertDialogFooter className="flex-row flex-wrap justify-end gap-2 sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        className="[.size-tablet_&]:px-6"
                        onClick={onBack}
                        disabled={saving}
                        data-test="confirm-back"
                    >
                        <Pencil aria-hidden="true" />
                        {t('entries.confirm.back')}
                    </Button>
                    <Button
                        type="button"
                        className="[.size-tablet_&]:px-6"
                        onClick={onConfirm}
                        disabled={saving}
                        data-test="confirm-save"
                    >
                        <Check aria-hidden="true" />
                        {t('entries.confirm.confirm')}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
