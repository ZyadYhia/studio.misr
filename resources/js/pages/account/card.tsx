import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

/** A card of "My account settings": a title row over its fields (design). */
export function AccountCard({
    id,
    title,
    description,
    children,
}: {
    id: string;
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section
            aria-labelledby={id}
            className="rounded-xl border bg-card text-card-foreground shadow-xs"
            data-test={id}
        >
            <div className="flex flex-col gap-0.5 border-b px-5 py-4">
                <h2 id={id} className="text-base font-semibold">
                    {title}
                </h2>
                {description !== undefined && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            <div className="flex flex-col gap-4 p-5">{children}</div>
        </section>
    );
}

/** The "Saved" line next to a card's button, after a save (design). */
export function SavedNote({ children }: { children: string }) {
    return (
        <span
            role="status"
            className="inline-flex items-center gap-1.5 text-sm text-saved"
        >
            <CircleCheck className="size-4" aria-hidden="true" />
            {children}
        </span>
    );
}
