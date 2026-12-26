import { router } from '@inertiajs/react';
import { Check, TriangleAlert } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DuplicateNumberWarning } from '@/components/entries/duplicate-number-warning';
import { FieldError } from '@/components/entries/field-error';
import { PhotoNumberField } from '@/components/photo-number-field';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage } from '@/hooks/use-language';
import { photoNumberError } from '@/lib/caption-rules';
import { store } from '@/routes/entries/photo-numbers';
import { dayText, mobileText } from './day';
import type { WaitingEntry } from './types';

/** What was typed in one field; no prefix means the default one. */
type Typed = { prefix?: string; number: string };

type Props = {
    entry: WaitingEntry;
    prefixes: App.DataTransferObjects.Output.PhotoNumberPrefixData[];
    photoNumbersToday: string[];
    /** Someone else changed the entry: its latest numbers (D2-54). */
    onEntryChange: (entry: WaitingEntry) => void;
    onClose: () => void;
};

/**
 * «إضافة رقم الصورة»: one field per photo still missing its number; any of
 * them can be left for later (PRD 02 D2-1, D2-3, D2-14 – D2-16, D2-26,
 * D2-39, D2-49, D2-50, D2-54; design: Waiting artboard).
 */
export function AddNumbersDialog({
    entry,
    prefixes,
    photoNumbersToday,
    onEntryChange,
    onClose,
}: Props) {
    const { t } = useTranslation();
    const { language } = useLanguage();
    const [typed, setTyped] = useState<Record<number, Typed>>({});
    const [serverErrors, setServerErrors] = useState<Record<string, string>>(
        {},
    );
    const [saveFailed, setSaveFailed] = useState(false);
    const [saving, setSaving] = useState(false);

    const added = entry.photoNumbers.length;
    const prefixValues = prefixes.map((prefix) => prefix.value);
    const defaultPrefix =
        prefixes.find((prefix) => prefix.isDefault)?.value ?? '';

    const inputs = Array.from(
        { length: Math.max(0, entry.photosExpected - added) },
        (_, index) => {
            const chosen = typed[index]?.prefix ?? defaultPrefix;

            return {
                index,
                // A prefix removed in Settings meanwhile counts as none, so
                // the field asks for one again (D2-39).
                prefix: prefixValues.includes(chosen) ? chosen : '',
                number: typed[index]?.number ?? '',
            };
        },
    );
    const filled = inputs.filter(({ number }) => number !== '');

    const slots = inputs.map((input) => {
        const { index, prefix, number } = input;
        const key = photoNumberError(input);
        const full = prefix + number;
        const serverPrefix = serverErrors[`${index}.prefix`];
        const error =
            key === undefined
                ? (serverPrefix ?? serverErrors[`${index}.number`])
                : t(`entries.validation.${key}`);

        return {
            ...input,
            full,
            error,
            prefixInvalid:
                key === 'prefix' ||
                (key === undefined && serverPrefix !== undefined),
            // Used today, or typed in another field here (D2-50).
            duplicate:
                number !== '' &&
                error === undefined &&
                (photoNumbersToday.includes(full) ||
                    filled.some(
                        (other) =>
                            other.index !== index &&
                            other.prefix + other.number === full,
                    )),
        };
    });

    function change(index: number, changes: Partial<Typed>): void {
        setServerErrors({});
        setTyped((current) => ({
            ...current,
            [index]: {
                ...current[index],
                number: current[index]?.number ?? '',
                ...changes,
            },
        }));
    }

    /** Someone else added numbers: the fields left are the latest ones. */
    function showLatest(latest: WaitingEntry): void {
        // A number they already added is dropped; the rest keep their order.
        const kept = filled.filter(
            ({ prefix, number }) =>
                !latest.photoNumbers.includes(prefix + number),
        );

        setTyped(
            Object.fromEntries(
                kept.map(({ prefix, number }, index) => [
                    index,
                    { prefix, number },
                ]),
            ),
        );
        onEntryChange(latest);
    }

    function save(event: FormEvent): void {
        event.preventDefault();

        if (
            saving ||
            filled.length === 0 ||
            slots.some((slot) => slot.error !== undefined)
        ) {
            return;
        }

        const failed = (): false => {
            setSaveFailed(true);

            // Handled here: no Inertia error page (D2-54).
            return false;
        };

        setSaveFailed(false);
        setServerErrors({});
        setSaving(true);
        router.post(
            store.url(entry.id),
            {
                photo_numbers: filled.map(({ prefix, number }) => ({
                    prefix,
                    number,
                })),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: onClose,
                onError: (errors) => setServerErrors(onFields(errors, filled)),
                onFlash: ({ waitingEntry }) => {
                    if (waitingEntry !== undefined) {
                        showLatest(waitingEntry);
                    }
                },
                onHttpException: failed,
                onNetworkError: failed,
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) {
                    onClose();
                }
            }}
        >
            <DialogContent
                showCloseButton={false}
                // 72 px from the top, over the design's shade (DS-40).
                overlayClassName="bg-dialog-overlay"
                className="top-18 max-h-[calc(100svh-5.5rem)] translate-y-0 overflow-auto rounded-[14px] bg-card sm:max-w-[520px]"
                data-test="add-numbers-dialog"
            >
                <form
                    onSubmit={save}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <DialogHeader className="gap-1.5 text-start">
                        <DialogTitle className="leading-snug">
                            {t('waiting.dialog.title')}
                        </DialogTitle>
                        <DialogDescription asChild>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                                <span className="font-semibold wrap-anywhere text-foreground">
                                    {entry.name}
                                </span>
                                <span>
                                    {dayText(t, language, entry)}{' '}
                                    <span className="tabular-nums" dir="ltr">
                                        {entry.time}
                                    </span>
                                </span>
                                <span className="tabular-nums" dir="ltr">
                                    {mobileText(entry)}
                                </span>
                            </div>
                        </DialogDescription>
                    </DialogHeader>

                    {serverErrors.photo_numbers !== undefined && (
                        <Alert
                            className="rounded-[10px] border-0 bg-status-duplicate-photo-number text-status-duplicate-photo-number-foreground"
                            data-test="numbers-changed"
                        >
                            <TriangleAlert aria-hidden="true" />
                            <AlertTitle className="line-clamp-none">
                                {serverErrors.photo_numbers}
                            </AlertTitle>
                        </Alert>
                    )}

                    {saveFailed && (
                        <Alert
                            variant="danger"
                            className="rounded-[10px]"
                            data-test="save-failed"
                        >
                            <TriangleAlert aria-hidden="true" />
                            <AlertTitle className="line-clamp-none font-bold">
                                {t('entries.save_failed')}
                            </AlertTitle>
                        </Alert>
                    )}

                    {added > 0 && (
                        <div
                            className="flex flex-wrap items-center gap-1.5 text-sm"
                            data-test="added-numbers"
                        >
                            <span className="text-muted-foreground">
                                {t('waiting.dialog.already')}
                            </span>
                            {entry.photoNumbers.map((number, index) => (
                                <span
                                    key={index}
                                    className="inline-flex h-[26px] items-center rounded-md bg-muted px-2 font-mono text-[13px] font-semibold"
                                    dir="ltr"
                                >
                                    {number}
                                </span>
                            ))}
                        </div>
                    )}

                    {slots.map((slot) => {
                        const id = `add-photo-number-${slot.index}`;

                        return (
                            <div
                                key={slot.index}
                                className="flex min-w-0 flex-col gap-2"
                                data-test="photo-number-slot"
                            >
                                <label htmlFor={id} className="entry-label">
                                    {t('entries.photo_numbers.slot', {
                                        number: added + slot.index + 1,
                                    })}
                                </label>
                                <PhotoNumberField
                                    id={id}
                                    prefixes={prefixValues}
                                    prefix={slot.prefix}
                                    number={slot.number}
                                    invalid={slot.error !== undefined}
                                    prefixInvalid={slot.prefixInvalid}
                                    describedBy={
                                        slot.error === undefined
                                            ? undefined
                                            : `${id}-error`
                                    }
                                    onPrefixChange={(prefix) =>
                                        change(slot.index, { prefix })
                                    }
                                    onNumberChange={(number) =>
                                        change(slot.index, { number })
                                    }
                                />
                                {slot.error !== undefined && (
                                    <FieldError
                                        id={`${id}-error`}
                                        message={slot.error}
                                    />
                                )}
                                {slot.duplicate && (
                                    <DuplicateNumberWarning
                                        number={slot.full}
                                    />
                                )}
                            </div>
                        );
                    })}

                    {slots.length > 0 && (
                        <p className="entry-hint">{t('waiting.dialog.hint')}</p>
                    )}

                    <DialogFooter className="flex-row flex-wrap justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                            data-test="add-cancel"
                        >
                            {t('entries.cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={saving || filled.length === 0}
                            data-test="add-save"
                        >
                            <Check aria-hidden="true" />
                            {t('entries.save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Moves the server's messages onto the fields they belong to. Only typed
 * numbers are sent, so `photo_numbers.1.prefix` is the second typed field,
 * not the second field; it becomes `<field>.prefix`.
 */
function onFields(
    errors: Record<string, string>,
    sent: { index: number }[],
): Record<string, string> {
    return Object.fromEntries(
        Object.entries(errors).map(([key, message]) => {
            const [, position, part] =
                /^photo_numbers\.(\d+)\.(prefix|number)$/.exec(key) ?? [];
            const field = sent[Number(position)];

            return [
                field === undefined ? key : `${field.index}.${part}`,
                message,
            ];
        }),
    );
}
