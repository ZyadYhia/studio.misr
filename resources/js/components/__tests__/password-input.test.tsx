import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import PasswordInput from '@/components/password-input';
import { showLanguage } from '@/lib/i18n';

const field = () => screen.getByLabelText('PIN', { selector: 'input' });

describe('PasswordInput', () => {
    afterEach(() => showLanguage('ar'));

    it('leaves room for the eye button at the start of an LTR field in Arabic', () => {
        showLanguage('ar');
        render(<PasswordInput aria-label="PIN" dir="ltr" />);

        expect(field()).toHaveClass('ps-10');
        expect(field()).not.toHaveClass('pe-10');
    });

    it('leaves room at the end of an LTR field in English', () => {
        showLanguage('en');
        render(<PasswordInput aria-label="PIN" dir="ltr" />);

        expect(field()).toHaveClass('pe-10');
        expect(field()).not.toHaveClass('ps-10');
    });

    it('leaves room at the end of a field that follows the page', () => {
        showLanguage('ar');
        render(<PasswordInput aria-label="PIN" />);

        expect(field()).toHaveClass('pe-10');
    });
});
