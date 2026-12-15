export function formatCommentTime(createdAt?: string): string {
    if (!createdAt) {
        return '';
    }

    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const seconds = Math.floor(
        (Date.now() - date.getTime()) / 1000
    );

    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (seconds < 60) {
        return 'Just now';
    }

    const formatter = new Intl.RelativeTimeFormat('en', {
        numeric: 'always'
    });

    if (minutes < 60) {
        return formatter.format(-minutes, 'minute');
    }

    if (hours < 24) {
        return formatter.format(-hours, 'hour');
    }

    if (days < 7) {
        return formatter.format(-days, 'day');
    }

    if (days < 30) {
        return formatter.format(-weeks, 'week');
    }

    if (days < 365) {
        return formatter.format(-months, 'month');
    }

    return formatter.format(-years, 'year');
}