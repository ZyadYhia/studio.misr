import type { Ranged } from 'vite-plus/lint/plugins';
import { definePlugin, defineRule } from 'vite-plus/lint/plugins';

/**
 * Physical left/right Tailwind utilities break the Arabic (RTL) screens, so
 * only logical ones are allowed: ms/me, ps/pe, start/end, text-start/end
 * (design-system.md §1, TDR-004, T-005). Matches the utility with any variant
 * prefix (`hover:`, `md:`, `[&>svg]:`), a negative sign or `!`.
 */
const physicalUtility =
    /(?<=^|[\s"'`{(,:])!?-?(?:(?:ml|mr|pl|pr|left|right)-[^\s"'`)}]+|text-(?:left|right)(?=$|[\s"'`)}]))/g;

const logical: Record<string, string> = {
    ml: 'ms',
    mr: 'me',
    pl: 'ps',
    pr: 'pe',
    left: 'start',
    right: 'end',
};

/**
 * Every physical left/right utility in a piece of text, in order.
 */
export function findPhysicalUtilities(text: string): string[] {
    return text.match(physicalUtility) ?? [];
}

function replacementFor(utility: string): string {
    const name = utility.replace(/^!?-?/, '');
    const textAlign = /^text-(left|right)/.exec(name);

    if (textAlign !== null) {
        return `text-${logical[textAlign[1] ?? ''] ?? ''}`;
    }

    const prefix = name.split('-')[0] ?? '';

    return `${logical[prefix] ?? prefix}-…`;
}

const noPhysicalDirectionClasses = defineRule({
    meta: {
        type: 'problem',
        docs: {
            description:
                'Disallow physical left/right Tailwind utilities; use logical ones so RTL works.',
        },
        messages: {
            physical:
                '"{{utility}}" is a physical left/right utility and breaks the Arabic (RTL) layout. Use "{{replacement}}" instead.',
        },
    },
    create(context) {
        const check = (node: Ranged, text: string): void => {
            for (const utility of findPhysicalUtilities(text)) {
                context.report({
                    node,
                    messageId: 'physical',
                    data: { utility, replacement: replacementFor(utility) },
                });
            }
        };

        return {
            Literal(node) {
                if (typeof node.value === 'string') {
                    check(node, node.value);
                }
            },
            TemplateElement(node) {
                check(node, node.value.raw);
            },
        };
    },
});

export default definePlugin({
    meta: { name: 'rtl' },
    rules: { 'no-physical-direction-classes': noPhysicalDirectionClasses },
});
