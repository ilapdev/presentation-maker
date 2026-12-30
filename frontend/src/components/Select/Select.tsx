import { useCallback, useRef, useState } from 'react';
import styles from './Select.module.css';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import dropdownIcon from '../../assets/images/Dropdown.svg';
import useSelectDismiss from './hooks/useSelectDismiss';
import useSearchFilter from './hooks/useSearchFilter';

type SelectProps = {
    value: string;
    options: string[];
    onChange: (value: string) => void;
    className?: string;
    title?: string;
    searchable?: boolean;
    isFont?: boolean;
    compact?: boolean;
    disabled?: boolean;
};

function Select({
    value,
    options,
    onChange,
    className,
    title = 'Fonts',
    searchable = true,
    isFont = true,
    compact = false,
    disabled = false
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const {
        search,
        setSearch,
        filteredOptions,
        resetSearch,
    } = useSearchFilter(options);

    const selectRef = useRef<HTMLDivElement>(null);

    const closeSelect = useCallback(() => {
        setIsOpen(false);
        resetSearch();
    }, [resetSearch]);

    useSelectDismiss({
        isActive: isOpen,
        containerRef: selectRef,
        onDismiss: closeSelect
    });

    function toggleSelect() {
        setIsOpen(previous => !previous);
    }

    function focusSelect() {
        selectRef.current?.querySelector('button')?.focus();
    }

    function selectOption(option: string) {
        if (disabled) return;

        onChange(option);
        closeSelect();
    }
    const [popupPosition, setPopupPosition] = useState({
    left: 0,
    top: 0,
    width: 240,
    height: 469
});

    if (compact) {
        return (
            <div
                ref={selectRef}
                className={className}
                onKeyDown={event => {
                    if (isOpen && event.key === 'Escape') {
                        event.preventDefault();
                        event.stopPropagation();

                        closeSelect();
                        focusSelect();
                    }
                }}
            >
                <Button
                    title={title}
                    disabled={disabled}
                    onClick={toggleSelect}
                >
                    <span>{value}</span>

                    <img
                        src={dropdownIcon}
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                    />
                </Button>

                {isOpen && (
                    <div
                        role="group"
                        aria-label={title}
                    >
                        {options.map(option => (
                            <Button
                                key={option}
                                text={option}
                                disabled={disabled}
                                onClick={() => {
                                    selectOption(option);
                                    focusSelect();
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div
            ref={selectRef}
            className={styles.container}
        >
            <Button
                className={`${styles.selectFont} ${className ?? ''}`}
                title={title}
                disabled={disabled}
                onClick={toggleSelect}
            >
                <span
                    style={isFont ? { fontFamily: value } : undefined}
                >
                    {value}
                </span>
            </Button>

            {isOpen && (
                <div
                    className={styles.fontWindow}

                >
                    <div className={styles.fontHeader}>
                        <span>{title}</span>

                        <Button
                            className={styles.closeButton}
                            title="Close"
                            onClick={closeSelect}
                        />
                    </div>

                    {searchable && (
                        <div className={styles.searchContainer}>
                            <TextInput
                                value={search}
                                placeholder={isFont ? 'Search fonts' : 'Search'}
                                onChange={nextValue => {
                                    if (disabled) return;

                                    setSearch(nextValue);
                                }}
                            />
                        </div>
                    )}


                    <div className={styles.fontList}>
                        {filteredOptions.map(option => (
                            <Button
                                key={option}
                                disabled={disabled}
                                className={`${styles.fontItem} ${
                                    value === option ? styles.activeFont : ''
                                }`}
                                onClick={() => selectOption(option)}
                            >
                                <div className={styles.fontInfo}>
                                    <span
                                        className={styles.fontName}
                                        style={isFont
                                            ? { fontFamily: option }
                                            : undefined
                                        }
                                    >
                                        {option}
                                    </span>
                                </div>
                            </Button>
                        ))}

                        {filteredOptions.length === 0 && (
                            <div className={styles.empty}>
                                No matches found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Select;
