import type { ComponentPropsWithRef } from 'react';
import styles from './TextInput.module.css';

type TextInputProps = Omit<ComponentPropsWithRef<'input'>, 'onChange'> & {
    onChange?: (value: string) => void;
    customClassName?: string;
    unstyled?: boolean;
};

export default function TextInput({
    className,
    customClassName,
    unstyled = false,
    onChange,
    ...props
}: TextInputProps) {
    const classes = [
        !unstyled && styles.input,
        className && (styles[className] ?? className),
        customClassName
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <input
            {...props}
            className={classes || undefined}
            onChange={onChange && (event => onChange(event.currentTarget.value))}
        />
    );
}

type TextAreaProps = Omit<ComponentPropsWithRef<'textarea'>, 'onChange'> & {
    onChange?: (value: string) => void;
};

export function TextArea({ onChange, ...props }: TextAreaProps) {
    return (
        <textarea
            {...props}
            onChange={onChange && (event => onChange(event.currentTarget.value))}
        />
    );
}
