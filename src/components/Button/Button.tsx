import styles from './Button.module.css';
import type { ReactNode } from 'react';

type ButtonProps = {
    text?: string
    item?: string
    onClick?: () => void
    className?: string
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
    children?: ReactNode
    title?: string
}

function Button({
    text,
    item,
    onClick,
    className,
    disabled,
    type = 'button',
    children,
    title
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`${styles.buttonClass} ${className ?? ''} ${item ?? ''}`}
            onClick={onClick}
            disabled={disabled}
            title={title}
        >
            {children ?? text}
        </button>
    );
}

export default Button;