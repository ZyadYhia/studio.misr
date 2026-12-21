/** A prefix as the camera writes it: monospace, always left to right. */
export function PrefixValue({ value }: { value: string }) {
    return (
        <span
            dir="ltr"
            className="inline-flex h-8 items-center rounded-md bg-muted px-3 font-mono text-base font-semibold"
            data-test="prefix-value"
        >
            {value}
        </span>
    );
}
