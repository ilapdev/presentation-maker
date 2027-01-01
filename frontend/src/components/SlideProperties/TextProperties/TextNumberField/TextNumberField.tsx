import { useEffect, useState } from 'react';

import styles from '../TextProperties.module.css';

type TextNumberFieldProps = {
    objectId: string;
    value: string;
    label: string;
    iconClassName: string | undefined;
    className?: string;
    onCommit: (value: string) => void;
    
};

function TextNumberField({
    objectId,
    value,
    label,
    iconClassName,
    className,
    onCommit
}: TextNumberFieldProps) {
    const [inputValue, setInputValue] = useState(value);

    useEffect(() => {
        setInputValue(value);
    }, [objectId, value]);

    function handleBlur() {
        onCommit(inputValue);
        setInputValue(value);
    }

    return (
        <div
            className={`${styles.propertyInput} ${className ?? ''}`}
        >
            <span className={iconClassName} aria-hidden="true" />

            <input
                aria-label={label}
                value={inputValue}
                onChange={event => {
                    setInputValue(event.currentTarget.value);
                }}
                onBlur={handleBlur}
                onKeyDown={event => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        event.currentTarget.blur();
                    }
                }}
            />
        </div>
    );
}

export default TextNumberField;