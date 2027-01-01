import { useEffect, useState } from 'react';

function isValidHex(value: string): boolean {
    return /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value);
}

function useHexColor(color: string, resetKey: unknown) {
    const [hex, setHex] = useState(color);

    useEffect(() => {
        setHex(previousHex => {
            const isSameColor =
                previousHex.toLowerCase() === color.toLowerCase();

            if (isValidHex(previousHex) && isSameColor) {
                return previousHex;
            }

            return color;
        });
    }, [color, resetKey]);

    return {
        hex,
        setHex
    };
}

export default useHexColor;