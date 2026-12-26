import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    text?: string;
    item?: string;
};

function Button({
    text,
    item,
    className,
    children,
    type = 'button',
    ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            className={`${styles.buttonClass} ${className ?? ''} ${item ?? ''}`}
        >
            {children ?? text}
        </button>
    );
}

export default Button;