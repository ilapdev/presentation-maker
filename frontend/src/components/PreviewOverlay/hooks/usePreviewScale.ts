import { useEffect, useState } from 'react';

import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT
} from '../../../domain/canvas';

function usePreviewScale(): number {
    const [scale, setScale] = useState(1);

    useEffect(() => {
        function handleResize() {
            const widthScale = window.innerWidth / CANVAS_WIDTH;
            const heightScale = window.innerHeight / CANVAS_HEIGHT;

            setScale(Math.min(widthScale, heightScale));
        }

        handleResize();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return scale;
}

export default usePreviewScale;