import { Head, router, usePage } from '@inertiajs/react';
import { Check, CircleCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckBanner } from '@/components/entries/check-banner';
import { ConfirmEntryDialog } from '@/components/entries/confirm-entry-dialog';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useResetLanguage } from '@/hooks/use-language';
import { useLiveReload } from '@/hooks/use-live-reload';
import { useNewDayReload } from '@/hooks/use-new-day-reload';
import { usePageTitleBreadcrumb } from '@/hooks/use-page-title-breadcrumb';
import type {
    Caption,
    CaptionField,
    PhotoNumberInput,
} from '@/lib/caption-rules';
import {
    captionErrors,
    emptyCaption,
    photoNumberError,
} from '@/lib/caption-rules';
import { cn } from '@/lib/utils';
import { store } from '@/routes/entries';
import { CaptionCard } from './caption-card';
import { PhotoCount } from './photo-count';
import type { Props, Slot } from './types';

/** The post-save message stays this long (PRD 01 D1-31). */
const MESSAGE_MS = 5000;

type SlotValue = { prefix?: string; number: string };

/**
 * The customer form (PRD 01; design: Tablet and EntryForm artboards, T-010).
 *
 * The same page on the tablet ("عميل", the tablet layout) and on the staff
 * PC. "حفظ" checks the data and opens the confirmation modal; "تأكيد" saves,
 * clears the form at once and shows the thank-you for 5 seconds; "إلغاء"
 * clears it. On the tablet both put the screen back in Arabic (D1-24). The
 * server checks every rule again (StoreEntryRequest).
 */
export default function CreateEntry({
    canAddPhotoNumbers,
    prefixes,
    photoNumbersToday,
}: Props) {
    const { t } = useTranslation();
    const tablet = usePage().props.navigation?.tablet === true;
    const resetLanguage = useResetLanguage();

    const [count, setCount] = useState(1);
    const [mode, setMode] = useState<App.Enums.CaptionMode>('same');
    const [captions, setCaptions] = useState<Caption[]>([emptyCaption]);
    // A photo's mobile follows photo 1's until it is changed there (D1-28).
    const [ownMobile, setOwnMobile] = useState<Record<number, boolean>>({});
    const [slotValues, setSlotValues] = useState<Record<string, SlotValue>>({});
    const [tried, setTried] = useState(false);
    const [serverErrors, setServerErrors] = useState<Record<string, string>>(
        {},
    );
    const [confirming, setConfirming] = useState(false);
    // A new key removes the review dialog at once, with no fade (DS-23).
    const [dialogKey, setDialogKey] = useState(0);
    const [saving, setSaving] = useState(false);
    const [saveFailed, setSaveFailed] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const messageTimer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(messageTimer.current), []);

    const title = t(tablet ? 'entries.tablet.title' : 'entries.staff.title');
    const subtitle = tablet
        ? t('entries.tablet.subtitle')
        : t(
              canAddPhotoNumbers
                  ? 'entries.staff.subtitle'
                  : 'entries.staff.subtitle_no_photo_number',
          );

    usePageTitleBreadcrumb(title);

    const perPhoto = count > 1 && mode === 'different';
    const captionCount = perPhoto ? count : 1;
    const prefixValues = prefixes.map((prefix) => prefix.value);
    const defaultPrefix =
        prefixes.find((prefix) => prefix.isDefault)?.value ?? '';

    const captionAt = (index: number): Caption => {
        const caption = captions[index] ?? emptyCaption;

        if (index > 0 && !ownMobile[index] && caption.mobile === '') {
            return { ...caption, mobile: (captions[0] ?? emptyCaption).mobile };
        }

        return caption;
    };

    const shown = Array.from({ length: captionCount }, (_, index) =>
        captionAt(index),
    );

    // One field per photo on the one caption, or one under each photo (D1-17).
    const slotKeysOf = (index: number): string[] =>
        perPhoto
            ? [`${index}-0`]
            : Array.from({ length: count }, (_, k) => `0-${k}`);

    const slotsOf = (index: number): Slot[] => {
        const keys = slotKeysOf(index);
        const all = Array.from({ length: captionCount }, (_, i) =>
            slotKeysOf(i),
        ).flat();

        return keys.map((key) => {
            const { prefix, number } = slotInput(key);
            const error = photoNumberError({ prefix, number });
            const full = prefix + number;
            const repeated = all.some((other) => {
                const input = slotInput(other);

                return (
                    other !== key &&
                    input.number !== '' &&
                    input.prefix + input.number === full
                );
            });
            // What the server refused on the last save, when the page itself
            // finds nothing (D2-39, D2-49).
            const serverPrefix = serverErrors[`slot:${key}:prefix`];
            const serverNumber = serverErrors[`slot:${key}:number`];

            return {
                key,
                prefix,
                number,
                error:
                    error === undefined
                        ? (serverPrefix ?? serverNumber)
                        : t(`entries.validation.${error}`),
                prefixInvalid:
                    error === 'prefix' ||
                    (error === undefined && serverPrefix !== undefined),
                duplicate:
                    number !== '' &&
                    error === undefined &&
                    serverPrefix === undefined &&
                    serverNumber === undefined &&
                    (photoNumbersToday.includes(full) || repeated),
            };
        });
    };

    /**
     * A field's prefix and number. A prefix removed in Settings while the
     * form is open counts as none, so the field asks for one again (D2-39).
     */
    function slotInput(key: string): PhotoNumberInput {
        const value = slotValues[key];
        const chosen = value?.prefix ?? defaultPrefix;

        return {
            prefix: prefixValues.includes(chosen) ? chosen : '',
            number: value?.number ?? '',
        };
    }

    const errorsOf = (index: number): Partial<Record<CaptionField, string>> => {
        const client = captionErrors(shown[index], tried);
        const errors: Partial<Record<CaptionField, string>> = {};

        for (const field of ['name', 'extra_1', 'extra_2', 'mobile'] as const) {
            const key = client[field];
            errors[field] =
                key === undefined
                    ? serverErrors[`captions.${index}.${field}`]
                    : t(`entries.validation.${key}`);
        }

        return errors;
    };

    function changeCaption(index: number, field: CaptionField, value: string) {
        setServerErrors({});
        setCaptions((current) => {
            const next = Array.from(
                { length: Math.max(current.length, index + 1) },
                (_, i) => current[i] ?? emptyCaption,
            );
            // The stored caption, not captionAt(): a mobile only shown from
            // photo 1 is not copied, so it keeps following it (D1-28).
            next[index] = { ...next[index], [field]: value };

            return next;
        });

        if (field === 'mobile' && index > 0) {
            setOwnMobile((current) => ({ ...current, [index]: true }));
        }
    }

    function changeSlot(key: string, part: 'prefix' | 'number', value: string) {
        setServerErrors({});
        setSlotValues((current) => ({
            ...current,
            [key]: {
                prefix: current[key]?.prefix ?? defaultPrefix,
                number: current[key]?.number ?? '',
                [part]: value,
            },
        }));
    }

    function clear(): void {
        setCount(1);
        setMode('same');
        setCaptions([emptyCaption]);
        setOwnMobile({});
        setSlotValues({});
        setTried(false);
        setServerErrors({});
        setConfirming(false);
        setSaveFailed(false);

        // Ready for the next customer, in Arabic (D1-24).
        if (tablet) {
            resetLanguage();
        }
    }

    function showMessage(text: string): void {
        setMessage(text);
        window.clearTimeout(messageTimer.current);
        messageTimer.current = window.setTimeout(
            () => setMessage(null),
            MESSAGE_MS,
        );
    }

    function save(): void {
        setSaveFailed(false);
        setTried(true);

        const invalid = shown.some((caption, index) => {
            const errors = captionErrors(caption, true);
            const slots = canAddPhotoNumbers ? slotsOf(index) : [];

            return (
                Object.keys(errors).length > 0 ||
                slots.some((slot) => slot.error !== undefined)
            );
        });

        if (!invalid) {
            setConfirming(true);
        }
    }

    function confirm(): void {
        if (saving) {
            return;
        }

        const slots = canAddPhotoNumbers
            ? shown.map((_, index) => slotsOf(index))
            : shown.map(() => []);
        // «شكرًا لك» alone only when every photo got its number; the tablet
        // never types one (D1-20). Kept in the language it was saved in.
        const thanks =
            canAddPhotoNumbers &&
            slots.flat().every((slot) => slot.number !== '');
        const text = t(
            thanks
                ? 'entries.saved.thanks'
                : 'entries.saved.go_to_photographer',
        );

        // Only the typed numbers are sent; the server's messages point at
        // their place in this list (onSlots).
        const sent = slots.map((list) =>
            list.filter((slot) => slot.number !== ''),
        );

        const failed = (): false => {
            setConfirming(false);
            setSaveFailed(true);

            // Handled here: no Inertia error page (D1-38).
            return false;
        };

        setSaving(true);
        router.post(
            store.url(),
            {
                photos: count,
                mode: perPhoto ? 'different' : 'same',
                captions: shown.map((caption, index) => ({
                    name: caption.name,
                    mobile: caption.mobile,
                    extra_1: caption.extra_1,
                    extra_2: caption.extra_2,
                    photo_numbers: sent[index].map(({ prefix, number }) => ({
                        prefix,
                        number,
                    })),
                })),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    clear();
                    // Fading out, it would show the cleared form (DS-23).
                    setDialogKey((key) => key + 1);
                    showMessage(text);
                },
                onError: (errors) => {
                    setConfirming(false);
                    setServerErrors(onSlots(errors, sent));
                },
                onHttpException: failed,
                onNetworkError: failed,
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title={title} />
            {canAddPhotoNumbers && <PhotoNumberLiveUpdates />}

            <div
                className={cn(
                    'mx-auto flex w-full flex-col',
                    tablet
                        ? 'max-w-[760px] gap-6 px-6 pt-8 pb-12'
                        : 'max-w-[900px] gap-5 p-6',
                )}
                data-test="entry-form"
            >
                <div className="flex flex-col gap-1">
                    <h1
                        className={cn(
                            'leading-tight font-bold',
                            tablet ? 'text-[30px]' : 'text-xl md:text-2xl',
                        )}
                    >
                        {title}
                    </h1>
                    <p className="text-muted-foreground">{subtitle}</p>
                </div>

                {message !== null && (
                    <Alert
                        variant="success"
                        role="status"
                        className="items-center gap-x-3 rounded-[10px] text-control has-[>svg]:grid-cols-[calc(var(--spacing)*6)_1fr] [&>svg]:size-6 [&>svg]:translate-y-0 [.size-tablet_&]:px-5 [.size-tablet_&]:py-4"
                        data-test="saved-message"
                    >
                        <CircleCheck aria-hidden="true" />
                        <AlertTitle className="line-clamp-none text-[1.15em] leading-snug font-bold">
                            {/* In its own language's direction, while every
                                line starts next to the icon (DS-37). */}
                            <bdi>{message}</bdi>
                        </AlertTitle>
                    </Alert>
                )}

                {saveFailed && (
                    <Alert
                        variant="danger"
                        className="items-center rounded-[10px] text-control has-[>svg]:grid-cols-[calc(var(--spacing)*5)_1fr] [&>svg]:size-5 [&>svg]:translate-y-0 [.size-tablet_&]:px-5 [.size-tablet_&]:py-4"
                        data-test="save-failed"
                    >
                        <TriangleAlert aria-hidden="true" />
                        <AlertTitle className="line-clamp-none font-bold">
                            {t('entries.save_failed')}
                        </AlertTitle>
                    </Alert>
                )}

                <CheckBanner />

                <PhotoCount
                    count={count}
                    mode={mode}
                    onCountChange={setCount}
                    onModeChange={setMode}
                />

                {shown.map((caption, index) => (
                    <CaptionCard
                        key={index}
                        index={index}
                        caption={caption}
                        errors={errorsOf(index)}
                        perPhoto={perPhoto}
                        tablet={tablet}
                        slots={
                            canAddPhotoNumbers && !tablet
                                ? slotsOf(index)
                                : null
                        }
                        firstSlotNumber={perPhoto ? index + 1 : 1}
                        prefixes={prefixValues}
                        onChange={(field, value) =>
                            changeCaption(index, field, value)
                        }
                        onSlotChange={changeSlot}
                    />
                ))}

                <div className="flex flex-wrap gap-3">
                    <Button
                        type="button"
                        className="min-w-40 [&_svg:not([class*='size-'])]:size-5 [.size-tablet_&]:px-6"
                        onClick={save}
                        data-test="save"
                    >
                        <Check aria-hidden="true" />
                        {t('entries.save')}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className="min-w-30 [.size-tablet_&]:px-6"
                        onClick={clear}
                        data-test="cancel"
                    >
                        {t('entries.cancel')}
                    </Button>
                </div>
            </div>

            <ConfirmEntryDialog
                key={dialogKey}
                open={confirming}
                captions={shown}
                perPhoto={perPhoto}
                tablet={tablet}
                saving={saving}
                onBack={() => setConfirming(false)}
                onConfirm={confirm}
            />
        </>
    );
}

/**
 * Keeps the prefixes and today's photo numbers current while the staff form
 * is open, also when a new day starts (TDR-018; PRD 02 D2-50). Rendered only
 * for users with "Add photo number", who may join those channels ("عميل" joins none).
 */
function PhotoNumberLiveUpdates() {
    useLiveReload('settings', ['.prefixes.changed'], ['prefixes']);
    useLiveReload(
        'entries',
        ['.entry.created', '.photo_number.added'],
        ['photoNumbersToday'],
    );
    useNewDayReload(['photoNumbersToday']);

    return null;
}

/**
 * Moves the server's photo number messages onto the fields they belong to.
 * Only typed numbers are sent, so `captions.0.photo_numbers.1.prefix` is the
 * second typed field of caption 1, not its second field; it becomes
 * `slot:<key>:prefix`. Every other message keeps its key.
 */
function onSlots(
    errors: Record<string, string>,
    sent: Slot[][],
): Record<string, string> {
    const mapped: Record<string, string> = {};

    for (const [key, message] of Object.entries(errors)) {
        const match =
            /^captions\.(\d+)\.photo_numbers\.(\d+)\.(prefix|number)$/.exec(
                key,
            );
        const slot =
            match === null
                ? undefined
                : sent[Number(match[1])]?.[Number(match[2])];

        if (match !== null && slot !== undefined) {
            mapped[`slot:${slot.key}:${match[3]}`] = message;
        } else {
            mapped[key] = message;
        }
    }

    return mapped;
}
