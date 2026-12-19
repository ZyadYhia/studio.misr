import { setLayoutProps, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

/**
 * Shows the page's title as the header breadcrumb, for pages whose title
 * depends on their props (design-system.md DS-29). Inertia resets layout
 * props on every visit.
 */
export function usePageTitleBreadcrumb(title: string): void {
    const { url } = usePage();

    useEffect(() => {
        setLayoutProps({ breadcrumbs: [{ title, href: url }] });
    }, [title, url]);
}
