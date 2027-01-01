import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    text?: string;
    item?: string;
}

function Button({
    text,
    item,
    className,
    children,
    type = 'button',
    ...buttonProps
}: ButtonProps) {
    return (
        <button
            {...buttonProps}
            type={type}
            className={`${styles.button} ${className ?? ''} ${item ?? ''}`}
        >
            {children ?? text}
        </button>
    );
}

export default Button;