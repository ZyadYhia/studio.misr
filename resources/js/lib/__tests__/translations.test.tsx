/// <reference types="node" />

import { execFileSync } from 'node:child_process';
import { render, screen } from '@testing-library/react';
import type { Resource } from 'i18next';
import { createInstance } from 'i18next';
import {
    I18nextProvider,
    initReactI18next,
    useTranslation,
} from 'react-i18next';
import { describe, expect, it } from 'vite-plus/test';

/*
 * A string written in lang/ar/*.php with :name and a plural shows correctly in
 * a React component (TDR-013, T-005). The fixture files are converted by the
 * same command the build runs.
 */
const resources = JSON.parse(
    execFileSync(
        'php',
        ['artisan', 'translations:export', '--path=tests/Fixtures/lang'],
        { encoding: 'utf8' },
    ),
) as Resource;

function Greeting({ count }: { count: number }) {
    const { t } = useTranslation();

    return (
        <>
            <p>{t('greetings.welcome', { name: 'منى' })}</p>
            <p>{t('greetings.photos', { count })}</p>
        </>
    );
}

async function renderIn(language: 'ar' | 'en', count: number): Promise<void> {
    const i18n = createInstance();

    await i18n.use(initReactI18next).init({
        resources,
        lng: language,
        fallbackLng: 'ar',
        interpolation: { escapeValue: false },
    });

    render(
        <I18nextProvider i18n={i18n}>
            <Greeting count={count} />
        </I18nextProvider>,
    );
}

describe('translations from Laravel lang files', () => {
    it('fills :name placeholders', async () => {
        await renderIn('ar', 1);

        expect(screen.getByText('أهلاً منى')).toBeVisible();
    });

    it.each([
        [0, 'لا توجد صور'],
        [1, 'صورة واحدة'],
        [2, 'صورتان'],
        [3, '3 صور'],
        [10, '10 صور'],
        [11, '11 صورة'],
        [100, '100 صورة'],
    ])('shows the Arabic plural form for %i photos', async (count, text) => {
        await renderIn('ar', count);

        expect(screen.getByText(text)).toBeVisible();
    });

    it.each([
        [1, '1 photo'],
        [2, '2 photos'],
    ])('shows the English plural form for %i photos', async (count, text) => {
        await renderIn('en', count);

        expect(screen.getByText(text)).toBeVisible();
        expect(screen.getByText('Welcome منى')).toBeVisible();
    });
});
