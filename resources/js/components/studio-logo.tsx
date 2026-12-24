import { cva } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';
import logo from '../../images/misr-studio-logo.png';
import { cn } from '@/lib/utils';

/**
 * The logo's box at each place it shows (design-system.md DS-2), and the
 * white badge's radius and inner padding in dark (DS-19).
 */
const studioLogoVariants = cva('shrink-0 object-contain dark:bg-white', {
    variants: {
        size: {
            // Sidebar header and phone menu sheet: 36 × 46 px.
            sidebar: 'h-11.5 w-9 dark:rounded-md dark:p-0.5',
            // "عميل" tablet header: 48 × 62 px.
            tablet: 'h-[62px] w-12 dark:rounded-lg dark:p-[3px]',
            // Login card: 88 × 112 px.
            login: 'h-28 w-22 dark:rounded-lg dark:p-1.5',
        },
    },
});

/**
 * The studio's logo (design-system.md DS-2), bundled with the app so it shows
 * offline on the LAN. The same file in light and dark; in dark it sits on a
 * white rounded badge, since the top of the hair can't be seen on the dark
 * background (DS-19). `size` picks the place's box. Its alt text is «Misr
 * Studio» in both languages (`navigation.logo_alt`).
 */
export default function StudioLogo({
    size,
}: {
    size: 'sidebar' | 'tablet' | 'login';
}) {
    const { t } = useTranslation();

    return (
        <img
            src={logo}
            alt={t('navigation.logo_alt')}
            className={cn(studioLogoVariants({ size }))}
            data-test="studio-logo"
        />
    );
}
