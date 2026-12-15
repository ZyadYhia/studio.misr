import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';

// The settings pages' frame. Its only link, the starter kit's appearance page,
// was replaced by the light/dark toggle in the user menu (DS-21, T-005).
export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="px-4 py-6">
            <Heading title="Settings" description="Manage your settings" />

            <div className="flex-1 md:max-w-2xl">
                <section className="max-w-xl space-y-12">{children}</section>
            </div>
        </div>
    );
}
