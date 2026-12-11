import styles from './Button.module.css';
import type {
    ReactNode,
    CSSProperties,
    MouseEvent
} from 'react';

type ButtonProps = {
    text?: string;
    item?: string;
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    className?: string;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    children?: ReactNode;
    title?: string;
    style?: CSSProperties;
};

function Button({
    text,
    item,
    onClick,
    className,
    disabled,
    type = 'button',
    children,
    title,
    style
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`${styles.buttonClass} ${className ?? ''} ${item ?? ''}`}
            onClick={onClick}
            disabled={disabled}
            title={title}
            style={style}
        >
            {children ?? text}
        </button>
    );
}

export default Button;