import { setLayoutProps, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

/**
 * Shows the page's title as the header breadcrumb, for pages whose title
 * depends on their props (design-system.md DS-29). Inertia resets layout
 * props on every visit.
 *
 * @param parent Optional: the page before it, as a link (T-014).
 */
export function usePageTitleBreadcrumb(
    title: string,
    parent?: { title: string; href: string },
): void {
    const { url } = usePage();
    const parentTitle = parent?.title;
    const parentHref = parent?.href;

    useEffect(() => {
        const page = { title, href: url };

        setLayoutProps({
            breadcrumbs:
                parentTitle === undefined || parentHref === undefined
                    ? [page]
                    : [{ title: parentTitle, href: parentHref }, page],
        });
    }, [title, url, parentTitle, parentHref]);
}
