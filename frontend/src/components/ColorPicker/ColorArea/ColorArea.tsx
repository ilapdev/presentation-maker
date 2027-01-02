import { useEffect, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import styles from './ColorArea.module.css';

type ColorAreaProps = {
    value: string;
    onChange: (color: string) => void;
};

function hexToHsv(color: string) {
    let hex = color.replace('#', '');

    if (hex.length === 3) {
        hex = hex.split('').map(character => character.repeat(2)).join('');
    }

    const red = parseInt(hex.slice(0, 2), 16) / 255;
    const green = parseInt(hex.slice(2, 4), 16) / 255;
    const blue = parseInt(hex.slice(4, 6), 16) / 255;

    const maximum = Math.max(red, green, blue);
    const minimum = Math.min(red, green, blue);
    const difference = maximum - minimum;

    let hue = 0;

    if (difference > 0) {
        if (maximum === red) {
            hue = 60 * ((green - blue) / difference % 6);
        } else if (maximum === green) {
            hue = 60 * ((blue - red) / difference + 2);
        } else {
            hue = 60 * ((red - green) / difference + 4);
        }
    }

    return {
        hue: (hue + 360) % 360,
        saturation: maximum === 0 ? 0 : difference / maximum,
        brightness: maximum
    };
}

function hsvToHex(
    hue: number,
    saturation: number,
    brightness: number
): string {
    const chroma = brightness * saturation;
    const second = chroma * (1 - Math.abs(hue / 60 % 2 - 1));
    const offset = brightness - chroma;

    let red = 0;
    let green = 0;
    let blue = 0;

    if (hue < 60) {
        red = chroma;
        green = second;
    } else if (hue < 120) {
        red = second;
        green = chroma;
    } else if (hue < 180) {
        green = chroma;
        blue = second;
    } else if (hue < 240) {
        green = second;
        blue = chroma;
    } else if (hue < 300) {
        red = second;
        blue = chroma;
    } else {
        red = chroma;
        blue = second;
    }

    return '#' + [red, green, blue].map(channel =>
        Math.round((channel + offset) * 255)
            .toString(16)
            .padStart(2, '0')
    ).join('').toUpperCase();
}

function clamp(value: number): number {
    return Math.max(0, Math.min(1, value));
}

function ColorArea({ value, onChange }: ColorAreaProps) {
    const color = hexToHsv(value);
    const [hue, setHue] = useState(color.hue);

    useEffect(() => {
        if (color.saturation > 0 && color.brightness > 0) {
            setHue(color.hue);
        }
    }, [color.hue, color.saturation, color.brightness]);

    function changeFromPointer(event: PointerEvent<HTMLDivElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();

        if (!bounds.width || !bounds.height) return;

        const saturation = clamp(
            (event.clientX - bounds.left) / bounds.width
        );

        const brightness = 1 - clamp(
            (event.clientY - bounds.top) / bounds.height
        );

        onChange(hsvToHex(hue, saturation, brightness));
    }

    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || !event.isPrimary) return;

        event.preventDefault();
        event.stopPropagation();

        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);

        changeFromPointer(event);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = event.shiftKey ? 0.1 : 0.01;

        let saturation = color.saturation;
        let brightness = color.brightness;

        switch (event.key) {
            case 'ArrowLeft':
                saturation -= step;
                break;
            case 'ArrowRight':
                saturation += step;
                break;
            case 'ArrowUp':
                brightness += step;
                break;
            case 'ArrowDown':
                brightness -= step;
                break;
            default:
                return;
        }

        event.preventDefault();
        event.stopPropagation();

        onChange(hsvToHex(
            hue,
            clamp(saturation),
            clamp(brightness)
        ));
    }

    return (
        <div className={styles.container}>
            <div
                className={styles.area}
                style={{ backgroundColor: `hsl(${hue} 100% 50%)` }}
                role="group"
                tabIndex={0}
                aria-label="Color saturation and brightness"
                aria-description="Use left and right arrows for saturation, up and down for brightness"
                onPointerDown={handlePointerDown}
                onPointerMove={event => {
                    if (
                        event.currentTarget.hasPointerCapture(event.pointerId)
                    ) {
                        changeFromPointer(event);
                    }
                }}
                onKeyDown={handleKeyDown}
            >
                <span
                    className={styles.marker}
                    style={{
                        left: `${color.saturation * 100}%`,
                        top: `${(1 - color.brightness) * 100}%`,
                        backgroundColor: value
                    }}
                />
            </div>

            <input
                className={styles.hue}
                type="range"
                min={0}
                max={359}
                step={1}
                value={Math.round(hue)}
                aria-label="Color hue"
                onChange={event => {
                    const nextHue = Number(event.currentTarget.value);

                    setHue(nextHue);

                    onChange(hsvToHex(
                        nextHue,
                        color.saturation,
                        color.brightness
                    ));
                }}
            />
        </div>
    );
}

export default ColorArea;