import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { PrintControl } from '@/components/entries/print-control';
import {
    PartlyPrinted,
    PrintStatusBadge,
} from '@/components/entries/print-status-badge';
import { PrintedPhotosDialog } from '@/components/entries/printed-photos-dialog';
import { showLanguage } from '@/lib/i18n';

/*
 * The print status badge, control and photo dialog (T-025; PRD 02 D2-9,
 * D2-32, D2-42, D2-53, D2-55; DS-39).
 */

type Entry = App.DataTransferObjects.Output.PrintStatusData;

type VisitOptions = {
    onFlash: (flash: {
        printStatus?: App.DataTransferObjects.Output.PrintStatusChangedData;
    }) => void;
    onSuccess: () => void;
    onError: (errors: Record<string, string>) => void;
    onHttpException: () => boolean | void;
    onNetworkError: () => boolean | void;
    onFinish: () => void;
};

const inertia = vi.hoisted(() => ({ put: vi.fn() }));
const toast = vi.hoisted(() => ({ error: vi.fn() }));

vi.mock('@inertiajs/react', () => ({ router: inertia }));
vi.mock('sonner', () => ({ toast }));

/** An entry whose photos have these statuses: true is printed. */
function entry(printed: boolean[], photosExpected = printed.length): Entry {
    const photosPrinted = printed.filter(Boolean).length;

    return {
        entryId: 7,
        version: 4,
        status: photosPrinted === photosExpected ? 'printed' : 'not_printed',
        photosPrinted,
        photosExpected,
        photos: printed.map((isPrinted, index) => ({
            id: index + 1,
            fullNumber: `IMG_000${index + 1}`,
            status: isPrinted ? 'printed' : 'not_printed',
        })),
    };
}

/** A screen that uses the control and the dialog. */
function Screen({ shown }: { shown: Entry }) {
    const [choosing, setChoosing] = useState<Entry>();

    return (
        <>
            <PrintControl entry={shown} onChoosePhotos={setChoosing} />
            {choosing !== undefined && (
                <PrintedPhotosDialog
                    entry={choosing}
                    name="مريم خالد"
                    onClose={() => setChoosing(undefined)}
                />
            )}
        </>
    );
}

const control = () => screen.getByTestId('print-control');
const dialog = () => screen.queryByTestId('printed-photos-dialog');
const boxes = () => screen.getAllByRole('checkbox');
const saveButton = () => screen.getByTestId('printed-photos-save');
const ticks = () =>
    boxes().map((box) => box.getAttribute('aria-checked') === 'true');

function open(shown: Entry): void {
    render(<Screen shown={shown} />);
    fireEvent.click(control());
}

function visit(): VisitOptions {
    return inertia.put.mock.lastCall?.[2] as VisitOptions;
}

// jsdom has no ResizeObserver, which a checkbox inside a form uses.
vi.stubGlobal(
    'ResizeObserver',
    class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    },
);

beforeEach(() => {
    showLanguage('ar');
    inertia.put.mockClear();
    toast.error.mockClear();
});

describe('badge', () => {
    it.each([
        ['ar', 'printed', 'تمت الطباعة', 'bg-status-printed'],
        ['ar', 'not_printed', 'لم تُطبع', 'bg-status-not-printed'],
        ['en', 'printed', 'Printed', 'bg-status-printed'],
        ['en', 'not_printed', 'Not printed', 'bg-status-not-printed'],
    ] as const)('shows in %s %s', (language, status, text, color) => {
        showLanguage(language);
        render(<PrintStatusBadge status={status} />);

        expect(screen.getByTestId('print-status-badge')).toHaveTextContent(
            text,
        );
        expect(screen.getByTestId('print-status-badge')).toHaveClass(color);
    });

    it('counts the printed photos out of all the photos, also those with no number yet', () => {
        const { rerender } = render(
            <PartlyPrinted entry={entry([true, false, false])} />,
        );
        expect(screen.getByTestId('partly-printed')).toHaveTextContent(
            'طُبع 1 من 3',
        );

        rerender(<PartlyPrinted entry={entry([true, true], 4)} />);
        expect(screen.getByTestId('partly-printed')).toHaveTextContent(
            'طُبع 2 من 4',
        );
    });

    it.each([
        ['none is printed', entry([false, false])],
        ['all are printed', entry([true, true])],
    ])('shows no count when %s', (_when, shown) => {
        render(<PartlyPrinted entry={shown} />);

        expect(screen.queryByTestId('partly-printed')).toBeNull();
    });
});

describe('an entry with one photo', () => {
    it('is marked printed with one press', () => {
        open(entry([false]));

        expect(control()).toHaveTextContent('تمت الطباعة');
        expect(control().querySelector('.lucide-printer')).not.toBeNull();
        expect(dialog()).toBeNull();
        expect(inertia.put).toHaveBeenCalledExactlyOnceWith(
            '/entries/7/print-status',
            { version: 4, printed: [1] },
            expect.anything(),
        );
        expect(control()).toBeDisabled();

        act(() => visit().onFinish());
        expect(control()).toBeEnabled();
    });

    it('is set back with one press', () => {
        open(entry([true]));

        expect(control()).toHaveTextContent('رجوع لـ «لم تُطبع»');
        expect(control().querySelector('.lucide-rotate-ccw')).not.toBeNull();
        expect(dialog()).toBeNull();
        expect(inertia.put.mock.lastCall?.[1]).toEqual({
            version: 4,
            printed: [],
        });
    });

    it.each(['onHttpException', 'onNetworkError'] as const)(
        'shows an error toast when the save fails (%s)',
        (event) => {
            open(entry([false]));

            expect(visit()[event]()).toBe(false);
            expect(toast.error).toHaveBeenCalledExactlyOnceWith(
                'البيانات متحفظتش، حاول تاني',
            );
        },
    );

    it("shows the server's reason when it refuses", () => {
        open(entry([false]));
        visit().onError({ print_status: 'ناقص رقم' });

        expect(toast.error).toHaveBeenCalledExactlyOnceWith('ناقص رقم');
    });
});

describe('the page', () => {
    const result = { saved: false, latest: entry([true, false]) };
    const events: string[] = [];
    const listeners = {
        onChanged: (got: unknown) => events.push(JSON.stringify(got)),
        onSaving: (saving: boolean) => events.push(String(saving)),
    };

    it.each([
        [
            'control',
            () => {
                render(
                    <PrintControl
                        entry={entry([false])}
                        onChoosePhotos={vi.fn()}
                        {...listeners}
                    />,
                );
                fireEvent.click(control());
            },
        ],
        [
            'photo dialog',
            () => {
                render(
                    <PrintedPhotosDialog
                        entry={entry([false, false])}
                        name="مريم خالد"
                        onClose={vi.fn()}
                        {...listeners}
                    />,
                );
                fireEvent.click(saveButton());
            },
        ],
    ])(
        'hears from the %s when a save starts, what it did and when it ends',
        (_name, save) => {
            events.length = 0;
            save();
            act(() => {
                visit().onFlash({});
                visit().onFlash({ printStatus: result });
                visit().onFinish();
            });

            expect(events).toEqual(['true', JSON.stringify(result), 'false']);
        },
    );

    it('can hold the control back while it saves something else', () => {
        render(
            <PrintControl
                entry={entry([false])}
                onChoosePhotos={vi.fn()}
                disabled
            />,
        );

        expect(control()).toBeDisabled();
    });
});

describe('an entry with several photos', () => {
    it.each([
        ['none printed', [false, false, false], 'تمت الطباعة', true],
        ['one printed', [true, false, false], 'تمت الطباعة', true],
        ['all printed', [true, true, true], 'رجوع لـ «لم تُطبع»', false],
    ] as const)(
        'opens the dialog with every photo ticked: %s',
        (_when, printed, label, canSave) => {
            open(entry([...printed]));

            expect(control()).toHaveTextContent(label);
            expect(inertia.put).not.toHaveBeenCalled();
            expect(dialog()).toHaveTextContent('إيه الصور اللي اتطبعت؟');
            expect(dialog()).toHaveTextContent('مريم خالد');
            expect(ticks()).toEqual([true, true, true]);
            expect(saveButton().hasAttribute('disabled')).toBe(!canSave);
        },
    );

    it('opens in the middle over the shade of every dialog (DS-41)', () => {
        open(entry([true, false]));

        expect(dialog()).toHaveClass('top-[50%]', 'translate-y-[-50%]');
        expect(
            document.querySelector('[data-slot="dialog-overlay"]'),
        ).toHaveClass('bg-black/50');
    });

    it('shows the number and the saved status of each photo', () => {
        open(entry([true, false]));

        const rows = screen.getAllByTestId('printed-photo');
        expect(within(rows[0]).getByText('IMG_0001')).toBeInTheDocument();
        expect(rows[0]).toHaveTextContent('تمت الطباعة');
        expect(within(rows[1]).getByText('IMG_0002')).toBeInTheDocument();
        expect(rows[1]).toHaveTextContent('لم تُطبع');
        // A screen reader hears both.
        expect(boxes()[0]).toHaveAccessibleName(/IMG_0001.*تمت الطباعة/);
    });

    it('sends the ticked photos and closes once saved', () => {
        open(entry([true, false, false]));
        fireEvent.click(boxes()[0]);
        fireEvent.click(boxes()[2]);
        fireEvent.click(saveButton());

        expect(inertia.put).toHaveBeenCalledExactlyOnceWith(
            '/entries/7/print-status',
            { version: 4, printed: [2] },
            expect.anything(),
        );

        // Also how a change refused for an old version ends: the server sends
        // the latest data and a warning toast (D2-55).
        act(() => visit().onSuccess());
        expect(dialog()).toBeNull();
    });

    it('cannot be saved while the ticks are what is saved', () => {
        open(entry([true, false]));
        fireEvent.click(boxes()[1]);

        expect(saveButton()).toBeDisabled();
        fireEvent.submit(saveButton().closest('form') as HTMLFormElement);
        expect(inertia.put).not.toHaveBeenCalled();
    });

    it('sends nothing when cancelled', () => {
        open(entry([false, false]));
        fireEvent.click(screen.getByTestId('printed-photos-cancel'));

        expect(dialog()).toBeNull();
        expect(inertia.put).not.toHaveBeenCalled();
    });

    it.each(['onHttpException', 'onNetworkError'] as const)(
        'stays open with its ticks when the save fails (%s)',
        (event) => {
            open(entry([false, false]));
            fireEvent.click(boxes()[1]);
            fireEvent.click(saveButton());

            act(() => {
                expect(visit()[event]()).toBe(false);
                visit().onFinish();
            });

            expect(screen.getByTestId('save-failed')).toHaveTextContent(
                'البيانات متحفظتش، حاول تاني',
            );
            expect(ticks()).toEqual([true, false]);
            expect(saveButton()).toBeEnabled();
            expect(toast.error).not.toHaveBeenCalled();
        },
    );

    it('is shown in English', () => {
        showLanguage('en');
        open(entry([true, true]));

        expect(control()).toHaveTextContent('Set back to not printed');
        expect(dialog()).toHaveTextContent('Which photos were printed?');
    });
});

describe('an entry still missing a photo number', () => {
    it('has no control while no photo is printed', () => {
        render(<Screen shown={entry([false, false], 3)} />);

        expect(screen.queryByTestId('print-control')).toBeNull();
    });

    it('only offers setting back its printed photos', () => {
        open(entry([true, false, true], 4));

        expect(control()).toHaveTextContent('رجوع لـ «لم تُطبع»');
        expect(dialog()).toHaveTextContent('لسه ناقصه رقم صورة');
        expect(ticks()).toEqual([true, false, true]);
        expect(boxes()[0]).toBeEnabled();
        expect(boxes()[1]).toBeDisabled();
        expect(saveButton()).toBeDisabled();

        fireEvent.click(boxes()[0]);
        fireEvent.click(saveButton());
        expect(inertia.put.mock.lastCall?.[1]).toEqual({
            version: 4,
            printed: [3],
        });
    });
});
