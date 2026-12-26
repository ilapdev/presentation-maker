export function formatEdited(value: string) {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) return 'Edited recently';

    return `Edited ${date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })}`;
}
