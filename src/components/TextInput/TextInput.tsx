import type {
    CSSProperties,
    MouseEvent,
    FocusEvent,
    KeyboardEvent
} from 'react';
import styles from './TextInput.module.css';

type TextInputProps = {
    value: string | number;
    onChange?: (value: string) => void;
    placeholder?: string;
    className?: string;
    stylesCSS?: CSSProperties;
    onClick?: (event: MouseEvent<HTMLInputElement>) => void;
    onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
    onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    type?: string;
    min?: number;
    max?: number;
};

function TextInput({
    value,
    onChange,
    placeholder,
    className,
    stylesCSS,
    onClick,
    onFocus,
    onBlur,
    onKeyDown,
    type,
    min,
    max
}: TextInputProps) {
    return (
        <input
            className={className
                ? `${styles.input} ${styles[className]}`
                : styles.input
            }
            placeholder={placeholder}
            value={value}
            style={stylesCSS}
            onClick={onClick}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            onChange={event => onChange?.(event.target.value)}
            type={type}
            min={min}
            max={max}
        />
    );
}

export default TextInput;