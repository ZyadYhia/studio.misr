import { useCallback } from 'react';

export type GetInitialsFn = (fullName: string) => string;

/**
 * The avatar's letter: the first letter of the name (design-system.md DS-29).
 */
export function useInitials(): GetInitialsFn {
    return useCallback(
        (fullName: string): string =>
            (Array.from(fullName.trim())[0] ?? '').toUpperCase(),
        [],
    );
}
