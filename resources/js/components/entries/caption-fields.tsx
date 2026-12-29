import { useTranslation } from 'react-i18next';
import { FieldError } from '@/components/entries/field-error';
import { Input } from '@/components/ui/input';
import type { Caption, CaptionField } from '@/lib/caption-rules';
import { cn } from '@/lib/utils';

type Props = {
    /** Starts each field's ID. */
    id: string;
    caption: Caption;
    errors: Partial<Record<CaptionField, string>>;
    /** The tablet's single column and larger gaps (DS-11). */
    tablet?: boolean;
    /** Without "See customer mobile" on the edit screen (PRD 02 D2-59 i). */
    withMobile?: boolean;
    disabled?: boolean;
    onChange: (field: CaptionField, value: string) => void;
};

const FIELDS: {
    field: CaptionField;
    label: string;
    placeholder: string;
}[] = [
    { field: 'name', label: 'name', placeholder: 'name_placeholder' },
    { field: 'extra_1', label: 'extra_1', placeholder: 'extra_placeholder' },
    { field: 'extra_2', label: 'extra_2', placeholder: 'extra_placeholder' },
    { field: 'mobile', label: 'mobile', placeholder: 'mobile_placeholder' },
];

/**
 * The caption's fields: name (required), extra info 1 and 2, mobile
 * (optional) (PRD 01 D1-2, D1-16). Used on the customer form (T-010) and the
 * edit screen (T-014).
 */
export function CaptionFields({
    id: prefix,
    caption,
    errors,
    tablet = false,
    withMobile = true,
    disabled = false,
    onChange,
}: Props) {
    const { t } = useTranslation();

    return (
        <div
            className={cn(
                'grid',
                tablet
                    ? 'grid-cols-1 gap-5'
                    : 'grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4',
            )}
        >
            {FIELDS.filter(({ field }) => withMobile || field !== 'mobile').map(
                ({ field, label, placeholder }) => {
                    const id = `${prefix}-${field}`;
                    const error = errors[field];

                    return (
                        <div
                            key={field}
                            className={cn(
                                'flex min-w-0 flex-col gap-2',
                                field === 'name' && !tablet && 'col-span-full',
                            )}
                        >
                            <label htmlFor={id} className="entry-label">
                                {t(`entries.fields.${label}`)}
                                {field === 'name' && (
                                    <span
                                        className="ms-1 text-destructive"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                )}
                                {field === 'mobile' && (
                                    <span className="ms-1 font-normal text-muted-foreground">
                                        {t('entries.fields.optional')}
                                    </span>
                                )}
                            </label>
                            <Input
                                id={id}
                                dir={field === 'mobile' ? 'ltr' : 'rtl'}
                                inputMode={field === 'mobile' ? 'tel' : 'text'}
                                autoComplete="off"
                                value={caption[field]}
                                disabled={disabled}
                                placeholder={t(`entries.fields.${placeholder}`)}
                                aria-invalid={error !== undefined || undefined}
                                aria-required={field === 'name' || undefined}
                                aria-describedby={
                                    error === undefined
                                        ? undefined
                                        : `${id}-error`
                                }
                                className={cn(
                                    field === 'mobile' && 'tabular-nums',
                                )}
                                onChange={(event) =>
                                    onChange(field, event.target.value)
                                }
                                data-test={`field-${field}`}
                            />
                            {error !== undefined && (
                                <FieldError
                                    id={`${id}-error`}
                                    message={error}
                                />
                            )}
                        </div>
                    );
                },
            )}
        </div>
    );
}
