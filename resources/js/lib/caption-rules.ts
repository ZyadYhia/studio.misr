/**
 * The caption and photo number rules, mirrored from the server
 * (App\Http\Requests\Entries\Concerns\ValidatesCaption) so the form shows
 * its messages at once (PRD 01 D1-10 – D1-15; PRD 02 D2-49). The server
 * checks them again on every save. The keys are `entries.validation.*`.
 */

/** ء–غ, ف–ي and ڤ چ پ گ: no "ـ" and no tashkeel (D1-11). */
const ARABIC_LETTERS = 'ء-غف-يڤچپگ';

const ARABIC_DIGITS = /[٠-٩۰-۹]/u;
const NAME = new RegExp(`^[${ARABIC_LETTERS} ]+$`, 'u');
const EXTRA = new RegExp(
    `^[${ARABIC_LETTERS}A-Za-z 0-9/\\\\\\-:.،,()_]+$`,
    'u',
);
const MOBILE = /^01[0125][0-9]{8}$/;
const NUMBER_PART = /^[0-9]+$/;

export type CaptionField = 'name' | 'extra_1' | 'extra_2' | 'mobile';

export type Caption = Record<CaptionField, string>;

export type ValidationKey =
    | 'name_required'
    | 'name'
    | 'extra'
    | 'english_digits'
    | 'mobile'
    | 'prefix';

export type CaptionErrors = Partial<Record<CaptionField, ValidationKey>>;

export const emptyCaption: Caption = {
    name: '',
    extra_1: '',
    extra_2: '',
    mobile: '',
};

/**
 * The messages a caption shows. `tried` is true once "حفظ" was pressed: only
 * then is an empty name, or a mobile still being typed, an error.
 */
export function captionErrors(caption: Caption, tried: boolean): CaptionErrors {
    const errors: CaptionErrors = {};

    if (caption.name.trim() === '') {
        if (tried) {
            errors.name = 'name_required';
        }
    } else if (!NAME.test(caption.name)) {
        errors.name = 'name';
    }

    for (const field of ['extra_1', 'extra_2'] as const) {
        const value = caption[field];

        if (ARABIC_DIGITS.test(value)) {
            errors[field] = 'english_digits';
        } else if (value !== '' && !EXTRA.test(value)) {
            errors[field] = 'extra';
        }
    }

    const mobile = caption.mobile;

    if (ARABIC_DIGITS.test(mobile)) {
        errors.mobile = 'english_digits';
    } else if (
        mobile !== '' &&
        (tried || mobile.length >= 11) &&
        !MOBILE.test(mobile)
    ) {
        errors.mobile = 'mobile';
    }

    return errors;
}

export type PhotoNumberInput = { prefix: string; number: string };

/**
 * A photo number field's message: none while it is empty (it is optional),
 * English digits only, and a prefix must be chosen (D2-39, D2-49).
 */
export function photoNumberError(
    photoNumber: PhotoNumberInput,
): ValidationKey | undefined {
    if (photoNumber.number === '') {
        return undefined;
    }

    if (!NUMBER_PART.test(photoNumber.number)) {
        return 'english_digits';
    }

    return photoNumber.prefix === '' ? 'prefix' : undefined;
}
