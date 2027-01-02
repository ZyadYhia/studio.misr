import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { CheckBanner } from '@/components/entries/check-banner';
import { ConfirmEntryDialog } from '@/components/entries/confirm-entry-dialog';
import { emptyCaption } from '@/lib/caption-rules';
import { showLanguage } from '@/lib/i18n';

/*
 * The check banner and the confirmation modal (PRD 01 D1-32 – D1-37;
 * design-system.md DS-22, DS-23; T-010).
 */
describe('check banner', () => {
    beforeEach(() => showLanguage('ar'));

    it('is a bold information note in the page language', () => {
        render(<CheckBanner />);

        const banner = screen.getByTestId('check-banner');
        expect(banner).toHaveAttribute('role', 'note');
        expect(banner).toHaveTextContent(
            'برجاء التأكد من صحة البيانات المدخلة',
        );
        expect(banner.querySelector('.font-bold')).not.toBeNull();
    });

    it('follows the page language', () => {
        showLanguage('en');
        render(<CheckBanner />);

        expect(screen.getByTestId('check-banner')).toHaveTextContent(
            'Please make sure the data you entered is correct.',
        );
    });
});

describe('confirmation modal', () => {
    beforeEach(() => showLanguage('ar'));

    it('shows only the filled fields, nothing else', () => {
        render(
            <ConfirmEntryDialog
                open
                captions={[
                    {
                        ...emptyCaption,
                        name: 'يوسف أحمد',
                        extra_1: 'KG2',
                    },
                ]}
                perPhoto={false}
                onBack={vi.fn()}
                onConfirm={vi.fn()}
            />,
        );

        const dialog = screen.getByTestId('confirm-dialog');
        expect(dialog).toHaveTextContent('راجع البيانات قبل الحفظ');
        expect(screen.getByTestId('confirm-name')).toHaveTextContent(
            'يوسف أحمد',
        );
        expect(screen.getByTestId('confirm-extra_1')).toHaveTextContent('KG2');
        expect(screen.queryByTestId('confirm-mobile')).toBeNull();
        expect(screen.queryByTestId('confirm-extra_2')).toBeNull();
        expect(dialog).not.toHaveTextContent('الصورة 1');
        expect(dialog).not.toHaveTextContent('عدد الصور');
    });

    it.each(['ar', 'en'] as const)(
        'reads every value but the mobile from right to left, also without Arabic letters (T-060, %s)',
        (language) => {
            showLanguage(language);
            render(
                <ConfirmEntryDialog
                    open
                    captions={[
                        {
                            name: 'يوسف أحمد',
                            extra_1: 'KG2',
                            extra_2: '2026/2027',
                            mobile: '01012344821',
                        },
                    ]}
                    perPhoto={false}
                    onBack={vi.fn()}
                    onConfirm={vi.fn()}
                />,
            );

            for (const name of ['name', 'extra_1', 'extra_2']) {
                expect(screen.getByTestId(`confirm-${name}`)).toHaveAttribute(
                    'dir',
                    'rtl',
                );
            }

            expect(screen.getByTestId('confirm-mobile')).toHaveAttribute(
                'dir',
                'ltr',
            );
        },
    );

    it('shows one block per photo, numbered in order', () => {
        render(
            <ConfirmEntryDialog
                open
                captions={[
                    { ...emptyCaption, name: 'يوسف', mobile: '01012344821' },
                    { ...emptyCaption, name: 'مريم', mobile: '01012344821' },
                ]}
                perPhoto
                onBack={vi.fn()}
                onConfirm={vi.fn()}
            />,
        );

        const blocks = screen.getAllByTestId('confirm-block');
        expect(blocks).toHaveLength(2);
        expect(blocks[0]).toHaveTextContent('الصورة 1');
        expect(within(blocks[1]).getByTestId('confirm-name')).toHaveTextContent(
            'مريم',
        );
        expect(
            within(blocks[1]).getByTestId('confirm-mobile'),
        ).toHaveTextContent('01012344821');
    });

    it('goes back without saving, or confirms', () => {
        const onBack = vi.fn();
        const onConfirm = vi.fn();

        render(
            <ConfirmEntryDialog
                open
                captions={[{ ...emptyCaption, name: 'يوسف' }]}
                perPhoto={false}
                onBack={onBack}
                onConfirm={onConfirm}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'رجوع للتعديل' }));
        expect(onBack).toHaveBeenCalledOnce();
        expect(onConfirm).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: 'تأكيد' }));
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    it.each([true, false])(
        'has the tablet sizes on the tablet only (tablet: %s)',
        (tablet) => {
            render(
                <ConfirmEntryDialog
                    open
                    captions={[{ ...emptyCaption, name: 'يوسف' }]}
                    perPhoto={false}
                    tablet={tablet}
                    onBack={vi.fn()}
                    onConfirm={vi.fn()}
                />,
            );

            // It is outside the tablet layout, so it needs its own (DS-23).
            expect(
                screen.getByTestId('confirm-save').closest('.size-tablet') !==
                    null,
            ).toBe(tablet);
        },
    );

    it('stays above its overlay, also when it is opened again while closing', () => {
        render(
            <ConfirmEntryDialog
                open
                captions={[{ ...emptyCaption, name: 'يوسف' }]}
                perPhoto={false}
                onBack={vi.fn()}
                onConfirm={vi.fn()}
            />,
        );

        expect(screen.getByTestId('confirm-dialog')).toHaveClass('z-51');
        expect(screen.getByTestId('confirm-dialog')).not.toHaveClass('z-50');
        expect(
            document.querySelector('[data-slot="alert-dialog-overlay"]'),
        ).toHaveClass('z-50');
    });

    it('moves the keyboard focus into the modal, on back to edit', () => {
        render(
            <ConfirmEntryDialog
                open
                captions={[{ ...emptyCaption, name: 'يوسف' }]}
                perPhoto={false}
                onBack={vi.fn()}
                onConfirm={vi.fn()}
            />,
        );

        expect(screen.getByTestId('confirm-back')).toHaveFocus();
    });

    it('is in English when the page is', () => {
        showLanguage('en');
        render(
            <ConfirmEntryDialog
                open
                captions={[{ ...emptyCaption, name: 'يوسف' }]}
                perPhoto={false}
                onBack={vi.fn()}
                onConfirm={vi.fn()}
            />,
        );

        expect(screen.getByTestId('confirm-dialog')).toHaveTextContent(
            'Check the data before saving',
        );
        expect(
            screen.getByRole('button', { name: 'Back to edit' }),
        ).toBeVisible();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeVisible();
        expect(screen.getByText('Name')).toBeVisible();
    });
});
