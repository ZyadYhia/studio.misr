import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useClipboard } from '@/hooks/use-clipboard';

/** How long a button says «تم النسخ», as the Search design does. */
const COPIED_MS = 1800;

/**
 * Copies one field of a result (PRD 02 D2-7, D2-31, D2-57 k). The button
 * pressed last is the one that says «تم النسخ», not every field with the
 * same text.
 *
 * @returns The key of the field just copied, and the copy action, which tells
 *          whether the text was copied.
 */
export function useCopyField(): {
    copied: string | null;
    copyField: (key: string, label: string, text: string) => Promise<boolean>;
} {
    const { t } = useTranslation();
    const [, copy] = useClipboard();
    const [copied, setCopied] = useState<string | null>(null);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const copyField = useCallback(
        async (key: string, label: string, text: string): Promise<boolean> => {
            const done = await copy(text);

            window.clearTimeout(timer.current);
            setCopied(done ? key : null);

            if (!done) {
                toast.error(t('search.copy_failed'), { id: 'copy' });

                return false;
            }

            toast.success(t('search.copied_field', { field: label }), {
                id: 'copy',
                duration: COPIED_MS,
            });
            timer.current = window.setTimeout(() => setCopied(null), COPIED_MS);

            return true;
        },
        [copy, t],
    );

    return { copied, copyField };
}
