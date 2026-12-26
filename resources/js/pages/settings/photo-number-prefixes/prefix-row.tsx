import { router } from '@inertiajs/react';
import { Pencil, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { defaultMethod as makeDefault } from '@/routes/photo-number-prefixes';
import { PrefixValue } from './prefix-value';
import type { Prefix } from './types';

type Props = {
    prefix: Prefix;
    onEdit: () => void;
    onDelete: () => void;
};

/**
 * One prefix in the list: its value, the default badge, and the row actions
 * (mark as default, change, remove; D2-22 – D2-26).
 */
export function PrefixRow({ prefix, onEdit, onDelete }: Props) {
    const { t } = useTranslation();

    return (
        <li
            className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0"
            data-test="prefix-row"
        >
            <PrefixValue value={prefix.value} />
            {prefix.isDefault && (
                <Badge
                    variant="outline"
                    className="border-transparent bg-status-printed text-status-printed-foreground"
                    data-test="default-badge"
                >
                    <Star aria-hidden="true" />
                    {t('settings.prefixes.default')}
                </Badge>
            )}
            <div className="ms-auto flex flex-wrap items-center gap-1">
                {!prefix.isDefault && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                            router.put(
                                makeDefault(prefix.id).url,
                                {},
                                { preserveScroll: true },
                            )
                        }
                    >
                        <Star aria-hidden="true" />
                        {t('settings.prefixes.make_default')}
                    </Button>
                )}
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onEdit}
                >
                    <Pencil aria-hidden="true" />
                    {t('settings.prefixes.edit')}
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={onDelete}
                >
                    <Trash2 aria-hidden="true" />
                    {t('settings.prefixes.delete')}
                </Button>
            </div>
        </li>
    );
}
