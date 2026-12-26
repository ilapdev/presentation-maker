import { useEffect, useState } from 'react';

function isFullHex(value: string): boolean {
    return /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value);
}

function useHexColor(color: string, resetKey: unknown) {
    const [hex, setHex] = useState(color);

    useEffect(() => {
        setHex(prev => {
            if (
                isFullHex(prev) &&
                prev.toLowerCase() === color.toLowerCase()
            ) {
                return prev;
            }

            return color;
        });
    }, [color, resetKey]);

    return { hex, setHex };
}

export default useHexColor;
