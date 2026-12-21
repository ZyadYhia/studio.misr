import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { showLanguage } from '@/lib/i18n';
import PhotoNumberPrefixes from '@/pages/settings/photo-number-prefixes/index';

type Prefix = App.DataTransferObjects.Output.PhotoNumberPrefixData;

const inertia = vi.hoisted(() => ({
    errors: {} as Record<string, string>,
    formErrors: {} as Record<string, string>,
    router: { delete: vi.fn(), put: vi.fn() },
    post: vi.fn(),
    patch: vi.fn(),
}));

const useLiveReload = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/use-live-reload', () => ({ useLiveReload }));

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    setLayoutProps: vi.fn(),
    router: inertia.router,
    usePage: () => ({
        url: '/settings/photo-number-prefixes',
        props: { errors: inertia.errors },
    }),
    useForm: <T extends Record<string, string>>(initial: T) => {
        const [data, setData] = useState(initial);

        return {
            data,
            setData: (key: keyof T, value: string) =>
                setData((current) => ({ ...current, [key]: value })),
            errors: inertia.formErrors,
            processing: false,
            post: inertia.post,
            patch: inertia.patch,
            reset: () => setData(initial),
        };
    },
}));

const prefixes: Prefix[] = [
    { id: 1, value: 'IMG_', isDefault: true },
    { id: 2, value: 'DSC_', isDefault: false },
    { id: 3, value: '_MG_', isDefault: false },
];

describe('Settings: photo number prefixes', () => {
    beforeEach(() => {
        showLanguage('ar');
        inertia.errors = {};
        inertia.formErrors = {};
        vi.clearAllMocks();
    });

    it('lists the prefixes with the default badge and the row actions', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        const rows = screen.getAllByTestId('prefix-row');
        expect(rows).toHaveLength(3);
        expect(within(rows[0]).getByTestId('prefix-value')).toHaveTextContent(
            'IMG_',
        );
        expect(within(rows[0]).getByTestId('default-badge')).toHaveTextContent(
            'الافتراضية',
        );
        // The default row has no "make default" action.
        expect(
            within(rows[0]).queryByRole('button', { name: 'تعيين كافتراضية' }),
        ).toBeNull();
        expect(
            within(rows[1]).getByRole('button', { name: 'تعيين كافتراضية' }),
        ).toBeInTheDocument();
        expect(screen.queryByTestId('no-default')).toBeNull();
    });

    it('reloads the prefixes when they change on another screen', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        expect(useLiveReload).toHaveBeenCalledWith(
            'settings',
            ['.prefixes.changed'],
            ['prefixes'],
        );
    });

    it('warns when there is no default prefix', () => {
        render(
            <PhotoNumberPrefixes
                prefixes={prefixes.map((p) => ({ ...p, isDefault: false }))}
            />,
        );

        expect(screen.getByTestId('no-default')).toHaveTextContent(
            'مفيش بادئة افتراضية دلوقتي',
        );
    });

    it('marks a prefix as the default', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(
            within(screen.getAllByTestId('prefix-row')[1]).getByRole('button', {
                name: 'تعيين كافتراضية',
            }),
        );

        expect(inertia.router.put).toHaveBeenCalledWith(
            '/settings/photo-number-prefixes/2/default',
            {},
            expect.anything(),
        );
    });

    it('shows a duplicate prefix as an error and does not send it', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        const input = screen.getByLabelText('إضافة بادئة');
        fireEvent.change(input, { target: { value: 'IMG_' } });

        expect(
            screen.getByText('البادئة دي موجودة بالفعل'),
        ).toBeInTheDocument();
        expect(input).toHaveAttribute('aria-invalid', 'true');

        fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
        expect(inertia.post).not.toHaveBeenCalled();
    });

    it('adds a new prefix and ignores an empty one', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));
        expect(inertia.post).not.toHaveBeenCalled();

        fireEvent.change(screen.getByLabelText('إضافة بادئة'), {
            target: { value: 'PIC_' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'إضافة' }));

        expect(inertia.post).toHaveBeenCalledWith(
            '/settings/photo-number-prefixes',
            expect.anything(),
        );
    });

    it('edits a prefix in its row and shows a duplicate error there', () => {
        inertia.formErrors = { value: 'البادئة دي موجودة بالفعل' };
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(
            within(screen.getAllByTestId('prefix-row')[1]).getByRole('button', {
                name: 'تعديل',
            }),
        );

        const row = screen.getByTestId('edit-row');
        const input = within(row).getByLabelText('تعديل');
        expect(input).toHaveValue('DSC_');
        expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(
            within(row).getByText('البادئة دي موجودة بالفعل'),
        ).toBeInTheDocument();
        expect(
            within(row).getByText('أرقام الصور المحفوظة قبل كده مش هتتغير.'),
        ).toBeInTheDocument();

        fireEvent.change(input, { target: { value: 'PIC_' } });
        fireEvent.click(within(row).getByRole('button', { name: 'حفظ' }));

        expect(inertia.patch).toHaveBeenCalledWith(
            '/settings/photo-number-prefixes/2',
            expect.objectContaining({ errorBag: 'edit' }),
        );
    });

    it('asks before deleting and deletes on confirm', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(
            within(screen.getAllByTestId('prefix-row')[2]).getByRole('button', {
                name: 'حذف',
            }),
        );

        const dialog = screen.getByRole('alertdialog');
        expect(dialog).toHaveTextContent('حذف البادئة _MG_؟');

        fireEvent.click(within(dialog).getByTestId('confirm-delete'));
        expect(inertia.router.delete).toHaveBeenCalledWith(
            '/settings/photo-number-prefixes/3',
            expect.anything(),
        );
    });

    it('sends one delete however often confirm is clicked', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(
            within(screen.getAllByTestId('prefix-row')[2]).getByRole('button', {
                name: 'حذف',
            }),
        );

        const confirm = within(screen.getByRole('alertdialog')).getByTestId(
            'confirm-delete',
        );
        fireEvent.click(confirm);
        fireEvent.click(confirm);

        expect(inertia.router.delete).toHaveBeenCalledTimes(1);
        expect(confirm).toBeDisabled();
    });

    it('closes the dialog when a live reload interrupts the delete', () => {
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        fireEvent.click(
            within(screen.getAllByTestId('prefix-row')[2]).getByRole('button', {
                name: 'حذف',
            }),
        );
        fireEvent.click(
            within(screen.getByRole('alertdialog')).getByTestId(
                'confirm-delete',
            ),
        );

        const [, options] = inertia.router.delete.mock.calls[0] as [
            string,
            { onCancel: () => void },
        ];
        act(() => options.onCancel());

        expect(screen.queryByRole('alertdialog')).toBeNull();
    });

    it('refuses deleting the last prefix without asking', () => {
        render(<PhotoNumberPrefixes prefixes={[prefixes[0]]} />);

        fireEvent.click(screen.getByRole('button', { name: 'حذف' }));

        expect(screen.queryByRole('alertdialog')).toBeNull();
        expect(screen.getByTestId('last-prefix')).toHaveTextContent(
            'لازم تفضل بادئة واحدة على الأقل',
        );
        expect(inertia.router.delete).not.toHaveBeenCalled();
    });

    it('shows the server refusing the last prefix', () => {
        inertia.errors = { last: 'x' };
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        expect(screen.getByTestId('last-prefix')).toBeInTheDocument();
    });

    it('reads left to right in English', () => {
        showLanguage('en');
        render(<PhotoNumberPrefixes prefixes={prefixes} />);

        expect(
            screen.getByRole('heading', { name: 'Photo number prefixes' }),
        ).toBeInTheDocument();
        expect(document.documentElement.dir).toBe('ltr');
    });
});
