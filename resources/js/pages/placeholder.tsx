import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import Heading from '@/components/heading';
import type { Screen } from '@/lib/navigation';
import { menuItemOf } from '@/lib/navigation';

type Props = {
    screen: Screen;
};

/**
 * A screen whose feature task is not built yet: its title and a short line
 * (design-system.md DS-25). Each feature task replaces it (architecture.md §4).
 */
export default function Placeholder({ screen }: Props) {
    const { t } = useTranslation();
    const item = menuItemOf(screen);
    const title = item ? t(`navigation.screens.${item.label}`) : '';

    return (
        <>
            <Head title={title} />
            <div className="p-4" data-test="placeholder">
                <Heading
                    title={title}
                    description={t('navigation.placeholder')}
                />
            </div>
        </>
    );
}
