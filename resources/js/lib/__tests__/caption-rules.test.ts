import { describe, expect, it } from 'vite-plus/test';
import type { Caption } from '@/lib/caption-rules';
import {
    captionErrors,
    emptyCaption,
    photoNumberError,
} from '@/lib/caption-rules';

/*
 * The form's mirror of the server rules (PRD 01 D1-10 – D1-15; PRD 02 D2-49;
 * T-010). The server checks the same cases in CreateEntryTest.
 */
const caption = (overrides: Partial<Caption>): Caption => ({
    ...emptyCaption,
    name: 'يوسف أحمد',
    ...overrides,
});

describe('caption rules', () => {
    it.each([
        'يوسف أحمد عبد الرحمن',
        'آمنة إبراهيم مؤمن',
        'ڤيڤيان چيهان پاكينام گمال',
    ])('accepts the name %s', (name) => {
        expect(captionErrors(caption({ name }), true)).toEqual({});
    });

    it.each([
        'Youssef',
        'يُوسُف',
        'يوســف',
        'م. يوسف',
        'يوسف-أحمد',
        'يوسف 2',
        'يوسف ٣',
    ])('refuses the name %s', (name) => {
        expect(captionErrors(caption({ name }), false).name).toBe('name');
    });

    it('asks for the name only once "حفظ" was pressed', () => {
        expect(
            captionErrors(caption({ name: '  ' }), false).name,
        ).toBeUndefined();
        expect(captionErrors(caption({ name: '  ' }), true).name).toBe(
            'name_required',
        );
    });

    it.each([
        'KG2',
        'kg2',
        'KG.2 (أ)',
        '10:30',
        '2026/2027',
        '12\\5\\2010',
        '12-5-2010',
        'الصف الثالث، فصل_ب',
        'a, b',
    ])('accepts the extra info %s', (extra) => {
        expect(
            captionErrors(caption({ extra_1: extra, extra_2: extra }), true),
        ).toEqual({});
    });

    it('refuses Arabic digits in extra info with their own message', () => {
        expect(
            captionErrors(
                caption({ extra_1: 'الصف ٣', extra_2: 'دفعة ۲۰۲۶' }),
                false,
            ),
        ).toEqual({ extra_1: 'english_digits', extra_2: 'english_digits' });
    });

    it.each(['#', '@home', 'نعم!', 'تجربة؟', 'يُوسُف', '"KG2"'])(
        'refuses the extra info %s',
        (extra) => {
            expect(
                captionErrors(caption({ extra_1: extra }), false).extra_1,
            ).toBe('extra');
        },
    );

    it.each(['01012345678', '01112345678', '01212345678', '01512345678'])(
        'accepts the mobile %s',
        (mobile) => {
            expect(captionErrors(caption({ mobile }), true)).toEqual({});
        },
    );

    it.each(['0101234', '01312345678', '02012345678', '010123456789'])(
        'refuses the mobile %s once saved',
        (mobile) => {
            expect(captionErrors(caption({ mobile }), true).mobile).toBe(
                'mobile',
            );
        },
    );

    it('waits for the whole mobile before saying it is wrong', () => {
        expect(
            captionErrors(caption({ mobile: '0101' }), false).mobile,
        ).toBeUndefined();
        expect(
            captionErrors(caption({ mobile: '01312345678' }), false).mobile,
        ).toBe('mobile');
    });

    it('refuses Arabic digits in the mobile at once', () => {
        expect(captionErrors(caption({ mobile: '٠١٠' }), false).mobile).toBe(
            'english_digits',
        );
    });
});

describe('photo number rule', () => {
    it('says nothing about an empty field', () => {
        expect(photoNumberError({ prefix: '', number: '' })).toBeUndefined();
    });

    it('accepts English digits as typed', () => {
        expect(
            photoNumberError({ prefix: 'IMG_', number: '0045' }),
        ).toBeUndefined();
    });

    it.each(['٠٤٨٢', 'A45', '04 82'])(
        'refuses the number part %s',
        (number) => {
            expect(photoNumberError({ prefix: 'IMG_', number })).toBe(
                'english_digits',
            );
        },
    );

    it('asks for the prefix', () => {
        expect(photoNumberError({ prefix: '', number: '0482' })).toBe('prefix');
    });
});
