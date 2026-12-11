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
    customClassName?: string;
    stylesCSS?: CSSProperties;
    onClick?: (event: MouseEvent<HTMLInputElement>) => void;
    onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
    onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    type?: string;
    min?: number;
    max?: number;
    multiline?: boolean;
    autoFocus?: boolean;
    rows?: number;
};

function TextInput({
    value,
    onChange,
    placeholder,
    className,
    customClassName,
    stylesCSS,
    onClick,
    onFocus,
    onBlur,
    onKeyDown,
    type,
    min,
    max,
    multiline = false,
    autoFocus = false,
    rows = 3
}: TextInputProps) {
    const inputClassName = `
        ${styles.input}
        ${className ? styles[className] ?? '' : ''}
        ${customClassName ?? ''}
    `;

    if (multiline) {
        return (
            <textarea
                className={inputClassName}
                placeholder={placeholder}
                value={value}
                style={stylesCSS}
                autoFocus={autoFocus}
                rows={rows}
                onChange={event => onChange?.(event.target.value)}
            />
        );
    }

    return (
        <input
            className={inputClassName}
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
            autoFocus={autoFocus}
        />
    );
}

export default TextInput;