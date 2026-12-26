import { TriangleAlert } from 'lucide-react';

/** A field's red message under it, with the warning icon (DS-34). */
export function FieldError({ id, message }: { id: string; message: string }) {
    return (
        <span id={id} className="flex items-center gap-1.5 entry-error">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            {message}
        </span>
    );
}
