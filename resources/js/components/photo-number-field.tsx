import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

type Props = {
    id: string;
    prefixes: string[];
    prefix: string;
    number: string;
    /** Shown, but can't be changed (PRD 02 D2-59 b). */
    disabled?: boolean;
    invalid?: boolean;
    prefixInvalid?: boolean;
    describedBy?: string;
    onPrefixChange: (prefix: string) => void;
    onNumberChange: (number: string) => void;
};

/**
 * One photo number: the prefix Select and the number Input joined in one
 * field, always prefix then number, left to right, with one focus ring
 * around both (design-system.md DS-30; PRD 02 D2-16, D2-23). An error is red
 * on the number only, also when the prefix is what is missing. Used on the
 * staff entry form (T-010), adding photo numbers (T-011) and correcting them
 * (T-014).
 */
export function PhotoNumberField({
    id,
    prefixes,
    prefix,
    number,
    disabled = false,
    invalid = false,
    prefixInvalid = false,
    describedBy,
    onPrefixChange,
    onNumberChange,
}: Props) {
    const { t } = useTranslation();

    return (
        <div
            dir="ltr"
            className="flex rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
            data-test="photo-number-field"
        >
            {/* Radix takes the page's direction otherwise: "IMG_" would read
                "_IMG" on an Arabic page. */}
            <Select
                dir="ltr"
                value={prefix}
                disabled={disabled}
                onValueChange={onPrefixChange}
            >
                {/* Filled and above the number, so its error ring isn't drawn
                    inside the list (DS-47). */}
                <SelectTrigger
                    aria-label={t('entries.photo_numbers.prefix')}
                    aria-invalid={prefixInvalid || undefined}
                    className="relative min-w-26 shrink-0 rounded-e-none border-e-0 bg-background font-mono focus-visible:border-input focus-visible:ring-0 aria-invalid:border-input data-placeholder:font-sans data-[placeholder]:text-foreground"
                    data-test="photo-number-prefix"
                >
                    <SelectValue
                        placeholder={t('entries.photo_numbers.prefix')}
                    />
                </SelectTrigger>
                <SelectContent>
                    {prefixes.map((value) => (
                        <SelectItem
                            key={value}
                            value={value}
                            className="font-mono"
                        >
                            {value}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Input
                id={id}
                dir="ltr"
                inputMode="numeric"
                autoComplete="off"
                value={number}
                disabled={disabled}
                placeholder={t('entries.photo_numbers.number')}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                onChange={(event) => onNumberChange(event.target.value)}
                className={cn(
                    'rounded-s-none font-mono placeholder:font-sans focus-visible:ring-0',
                    !invalid && 'focus-visible:border-input',
                )}
                data-test="photo-number-number"
            />
        </div>
    );
}
