/** One full photo number, as the designs show it in a dialog (DS-39, DS-40). */
export function PhotoNumberChip({ number }: { number: string }) {
    return (
        <span
            className="inline-flex h-[26px] items-center rounded-md bg-muted px-2 font-mono text-[13px] font-semibold"
            dir="ltr"
        >
            {number}
        </span>
    );
}
