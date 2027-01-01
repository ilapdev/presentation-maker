import type {
    ChangeEvent,
    ComponentPropsWithRef
} from 'react';

import styles from './TextInput.module.css';

type TextInputProps = Omit<
    ComponentPropsWithRef<'input'>,
    'onChange'
> & {
    onChange?: (value: string) => void;
    customClassName?: string;
    unstyled?: boolean;
};

function TextInput({
    className,
    customClassName,
    unstyled = false,
    onChange,
    ...inputProps
}: TextInputProps) {
    const inputClassNames: string[] = [];

    if (!unstyled && styles.input) {
        inputClassNames.push(styles.input);
    }

    if (className) {
        const selectedClassName = styles[className] ?? className;

        inputClassNames.push(selectedClassName);
    }

    if (customClassName) {
        inputClassNames.push(customClassName);
    }

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        onChange?.(event.currentTarget.value);
    }

    return (
        <input
            {...inputProps}
            className={inputClassNames.join(' ') || undefined}
            onChange={onChange ? handleChange : undefined}
        />
    );
}

type TextAreaProps = Omit<
    ComponentPropsWithRef<'textarea'>,
    'onChange'
> & {
    onChange?: (value: string) => void;
};

export function TextArea({
    onChange,
    ...textAreaProps
}: TextAreaProps) {
    function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
        onChange?.(event.currentTarget.value);
    }

    return (
        <textarea
            {...textAreaProps}
            onChange={onChange ? handleChange : undefined}
        />
    );
}

export default TextInput;