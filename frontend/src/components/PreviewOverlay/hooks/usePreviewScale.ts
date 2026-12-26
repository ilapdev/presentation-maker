import { useEffect, useState } from 'react';

const SLIDE_WIDTH = 960;
const SLIDE_HEIGHT = 540;

function usePreviewScale(): number {
    const [scale, setScale] = useState(1);

    useEffect(() => {
        function handleResize() {
            const scaleX = window.innerWidth / SLIDE_WIDTH;
            const scaleY = window.innerHeight / SLIDE_HEIGHT;

            setScale(Math.min(scaleX, scaleY));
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
