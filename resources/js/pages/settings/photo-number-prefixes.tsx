import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import { useLiveReload } from '@/hooks/use-live-reload';
import { index as photoNumberPrefixes } from '@/routes/photo-number-prefixes';

type Props = {
    prefixes: App.DataTransferObjects.Output.PhotoNumberPrefixData[];
};

// Reference slice for the layers (T-004). The full settings screen is T-009.
export default function PhotoNumberPrefixes({ prefixes }: Props) {
    // Joins the private settings channel (TDR-018, T-007). T-009 adds the
    // prefix change events that reload the list.
    useLiveReload('settings', [], ['prefixes']);

    return (
        <>
            <Head title="Photo number prefixes" />

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Photo number prefixes"
                    description="The prefixes staff can choose when adding a photo number"
                />

                {prefixes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No prefixes yet.
                    </p>
                ) : (
                    <ul className="divide-y rounded-md border">
                        {prefixes.map((prefix) => (
                            <li
                                key={prefix.id}
                                className="flex items-center justify-between px-4 py-2 text-sm"
                            >
                                <span dir="ltr">{prefix.value}</span>
                                {prefix.isDefault && (
                                    <span className="text-muted-foreground">
                                        Default
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

PhotoNumberPrefixes.layout = {
    breadcrumbs: [
        {
            title: 'Photo number prefixes',
            href: photoNumberPrefixes(),
        },
    ],
};
