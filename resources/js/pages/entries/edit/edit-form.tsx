import { router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CaptionFields } from '@/components/entries/caption-fields';
import { CheckBanner } from '@/components/entries/check-banner';
import { ConfirmEntryDialog } from '@/components/entries/confirm-entry-dialog';
import { SaveFailedAlert } from '@/components/entries/form-alerts';
import { PhotoNumberSlot } from '@/components/entries/photo-number-slot';
import { Button } from '@/components/ui/button';
import type { Caption, CaptionField } from '@/lib/caption-rules';
import { captionErrors } from '@/lib/caption-rules';
import { update } from '@/routes/entries';
import { CountAndPrint } from './count-and-print';
import { LeaveDialog } from './leave-dialog';
import type { Abilities, EditedEntry, Outcome, Prefix } from './types';
import type { NumberSlot } from './use-number-slots';
import { savedKey, useNumberSlots } from './use-number-slots';

type Props = Abilities & {
    entry: EditedEntry;
    prefixes: Prefix[];
    photoNumbersToday: string[];
    backUrl: string;
    saving: boolean;
    onSaving: (saving: boolean) => void;
    /** The save reached the server and the page has the entry as it is now. */
    onOutcome: (outcome: Outcome) => void;
};

const FIELDS = ['name', 'extra_1', 'extra_2', 'mobile'] as const;

/**
 * The fields of the edit screen. It starts from the entry it is given and
 * keeps what is typed; the page gives it a new key to start again from
 * another version (PRD 02 D2-59 e). Only what changed is sent, in one save.
 */
export function EditForm({
    entry,
    prefixes,
    photoNumbersToday,
    backUrl,
    saving,
    onSaving,
    onOutcome,
    canSeeMobile,
    canCorrectNumbers,
    canCorrectAnyNumber,
    mayAddNumbers,
    canChangePrintStatus,
}: Props) {
    const { t } = useTranslation();
    const saved: Caption = {
        name: entry.name,
        extra_1: entry.extra1 ?? '',
        extra_2: entry.extra2 ?? '',
        mobile: entry.mobile ?? '',
    };
    const savedCount = entry.print.photosExpected;
    const savedPrinted = entry.photoNumbers
        .filter(({ status }) => status === 'printed')
        .map(({ id }) => savedKey(id));

    const [caption, setCaption] = useState(saved);
    const [count, setCount] = useState(savedCount);
    /** The fields of the photos marked printed. */
    const [printed, setPrinted] = useState(savedPrinted);
    const [tried, setTried] = useState(false);
    const [serverErrors, setServerErrors] = useState<Record<string, string>>(
        {},
    );
    const [saveFailed, setSaveFailed] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const { slots, change: changeNumber } = useNumberSlots({
        entry,
        count,
        prefixes,
        photoNumbersToday,
        mayAddNumbers,
        serverErrors,
    });

    const changedSlots = slots.filter(({ changed }) => changed);
    const corrected = changedSlots.filter(({ savedId }) => savedId !== null);
    const added = changedSlots.filter(({ savedId }) => savedId === null);
    const dataChanged =
        count !== savedCount ||
        FIELDS.some((field) => caption[field] !== saved[field]);
    const printChanged = entry.photoNumbers.some(
        ({ id }) =>
            printed.includes(savedKey(id)) !==
            savedPrinted.includes(savedKey(id)),
    );
    const changed = dataChanged || printChanged || changedSlots.length > 0;
    // No photo is marked while a number is missing (D2-42); numbers added in
    // this save count.
    const complete = entry.photoNumbers.length + added.length >= count;

    const photos = [
        ...entry.print.photos.map(({ id, fullNumber }) => ({
            key: savedKey(id),
            fullNumber,
        })),
        ...added.map(({ key, prefix, number }) => ({
            key,
            fullNumber: prefix + number,
        })),
    ].map(({ key, fullNumber }) => ({
        key,
        fullNumber,
        printed: printed.includes(key),
        canMark:
            complete || printed.includes(key) || savedPrinted.includes(key),
    }));

    // Data left as it was is not sent, so it never stops a correction.
    const wrong = dataChanged ? captionErrors(caption, tried) : {};
    const errors: Partial<Record<CaptionField, string>> = {};

    for (const field of FIELDS) {
        const key = wrong[field];
        errors[field] =
            key === undefined
                ? serverErrors[`fields.${field}`]
                : t(`entries.validation.${key}`);
    }

    function save(): void {
        setSaveFailed(false);
        setTried(true);

        if (
            (!dataChanged ||
                Object.keys(captionErrors(caption, true)).length === 0) &&
            slots.every(({ error }) => error === undefined)
        ) {
            setConfirming(true);
        }
    }

    function confirm(): void {
        if (saving) {
            return;
        }

        const failed = (): false => {
            setConfirming(false);
            setSaveFailed(true);

            // Handled here: no Inertia error page (PRD 01 D1-38).
            return false;
        };

        const { mobile, ...data } = caption;

        onSaving(true);
        router.put(
            update.url(entry.id),
            {
                version: entry.print.version,
                ...(dataChanged && {
                    fields: {
                        ...data,
                        ...(canSeeMobile && { mobile }),
                        photos_expected: count,
                    },
                }),
                ...(corrected.length > 0 && {
                    corrected: corrected.map(({ savedId, prefix, number }) => ({
                        id: savedId,
                        prefix,
                        number,
                    })),
                }),
                ...(added.length > 0 && {
                    added: added.map(({ key, prefix, number }) => ({
                        prefix,
                        number,
                        ...(printed.includes(key) && { printed: true }),
                    })),
                }),
                ...(printChanged && {
                    printed: entry.photoNumbers
                        .filter(({ id }) => printed.includes(savedKey(id)))
                        .map(({ id }) => id),
                }),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => onOutcome('saved'),
                onError: (refused) => {
                    setConfirming(false);

                    if (refused.changed !== undefined) {
                        onOutcome('changed');
                    } else if (refused.time_over !== undefined) {
                        onOutcome('time_over');
                    } else {
                        setServerErrors(onSlots(refused, corrected, added));
                    }
                },
                onHttpException: failed,
                onNetworkError: failed,
                onFinish: () => onSaving(false),
            },
        );
    }

    return (
        <>
            {saveFailed && <SaveFailedAlert />}

            <CheckBanner />

            <section
                className="flex flex-col gap-5 rounded-xl border bg-card p-5 text-card-foreground shadow-xs"
                data-test="caption"
            >
                <CaptionFields
                    id="caption"
                    caption={caption}
                    errors={errors}
                    withMobile={canSeeMobile}
                    disabled={!entry.canEditData}
                    onChange={(field, value) => {
                        setServerErrors({});
                        setCaption((now) => ({ ...now, [field]: value }));
                    }}
                />

                {(canCorrectNumbers || mayAddNumbers) && slots.length > 0 && (
                    <div
                        className="flex flex-col gap-3 border-t border-dashed pt-4"
                        data-test="photo-numbers"
                    >
                        <div className="flex flex-col gap-0.5">
                            <span className="entry-label">
                                {t('edit_entry.numbers.title')}
                            </span>
                            {canCorrectNumbers && (
                                <span className="entry-hint">
                                    {t(
                                        canCorrectAnyNumber
                                            ? 'edit_entry.numbers.hint_any'
                                            : 'edit_entry.numbers.hint_own',
                                    )}
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {slots.map((slot, index) => (
                                <PhotoNumberSlot
                                    key={slot.key}
                                    slot={slot}
                                    place={index + 1}
                                    prefixes={slot.prefixes}
                                    disabled={slot.disabled}
                                    onChange={(key, part, value) => {
                                        setServerErrors({});
                                        changeNumber(key, part, value);

                                        // No number, no photo to mark.
                                        if (
                                            slot.savedId === null &&
                                            part === 'number' &&
                                            value === ''
                                        ) {
                                            setPrinted((now) =>
                                                now.filter(
                                                    (other) => other !== key,
                                                ),
                                            );
                                        }
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <CountAndPrint
                count={count}
                added={entry.photoNumbers.length}
                countDisabled={!entry.canEditData}
                countError={serverErrors['fields.photos_expected']}
                onCountChange={(value) => {
                    setServerErrors({});
                    setCount(value);
                }}
                photos={canChangePrintStatus ? photos : null}
                printError={serverErrors.printed}
                onPrintedChange={(key, isPrinted) => {
                    setServerErrors({});
                    setPrinted((now) => [
                        ...now.filter((other) => other !== key),
                        ...(isPrinted ? [key] : []),
                    ]);
                }}
            />

            <div className="flex flex-wrap gap-3">
                <Button
                    type="button"
                    className="min-w-40 [&_svg:not([class*='size-'])]:size-5"
                    disabled={!changed || saving}
                    onClick={save}
                    data-test="save"
                >
                    <Check aria-hidden="true" />
                    {t('entries.save')}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className="min-w-30"
                    disabled={saving}
                    onClick={() =>
                        changed ? setLeaving(true) : router.visit(backUrl)
                    }
                    data-test="back"
                >
                    {t('edit_entry.back')}
                </Button>
            </div>

            <ConfirmEntryDialog
                open={confirming}
                captions={[caption]}
                perPhoto={false}
                saving={saving}
                onBack={() => setConfirming(false)}
                onConfirm={confirm}
            />
            <LeaveDialog
                open={leaving}
                onLeave={() => router.visit(backUrl)}
                onStay={() => setLeaving(false)}
            />
        </>
    );
}

/**
 * Moves the server's photo number messages onto their fields: only changed
 * numbers are sent, so `corrected.0.number` is the first of those. Every
 * other message keeps its key.
 */
function onSlots(
    errors: Record<string, string>,
    corrected: NumberSlot[],
    added: NumberSlot[],
): Record<string, string> {
    return Object.fromEntries(
        Object.entries(errors).map(([key, message]) => {
            const match = /^(corrected|added)\.(\d+)\.(prefix|number)$/.exec(
                key,
            );
            const slot =
                match === null
                    ? undefined
                    : (match[1] === 'corrected' ? corrected : added)[
                          Number(match[2])
                      ];

            return [
                match === null || slot === undefined
                    ? key
                    : `${slot.key}.${match[3]}`,
                message,
            ];
        }),
    );
}
