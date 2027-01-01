import { useCallback, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';

import useDismiss from './hooks/useSelectDismiss';
import useSearchFilter from './hooks/useSearchFilter';

import dropdownIcon from '../../assets/images/Dropdown.svg';

import styles from './Select.module.css';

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

    const selectRef = useRef<HTMLDivElement>(null);

    const {
        search,
        setSearch,
        filteredOptions,
        resetSearch
    } = useSearchFilter(options);

    const closeSelect = useCallback(() => {
        setIsOpen(false);
        resetSearch();
    }, [resetSearch]);

    useDismiss({
        isActive: isOpen,
        containerRef: selectRef,
        onDismiss: closeSelect
    });

    function toggleSelect() {
        setIsOpen(previous => !previous);
    }

    function focusSelect() {
        selectRef.current
            ?.querySelector<HTMLButtonElement>('button')
            ?.focus();
    }

    function selectOption(option: string) {
        if (disabled) {
            return;
        }

        onChange(option);
        closeSelect();
    }

    function handleCompactKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (isOpen && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();

            closeSelect();
            focusSelect();
        }
    }

    function handleCompactOption(option: string) {
        selectOption(option);
        focusSelect();
    }

    function handleSearchChange(searchText: string) {
        if (!disabled) {
            setSearch(searchText);
        }
    }

    if (compact) {
        return (
            <div
                ref={selectRef}
                className={className}
                onKeyDown={handleCompactKeyDown}
            >
                <Button
                    title={title}
                    disabled={disabled}
                    aria-expanded={isOpen}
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
                    <div role="group" aria-label={title}>
                        {options.map(option => (
                            <Button
                                key={option}
                                text={option}
                                disabled={disabled}
                                onClick={() => handleCompactOption(option)}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={styles.container} ref={selectRef}>
            <Button
                className={`${styles.selectFont} ${className ?? ''}`}
                title={title}
                disabled={disabled}
                aria-expanded={isOpen}
                onClick={toggleSelect}
            >
                <span style={isFont ? { fontFamily: value } : undefined}>
                    {value}
                </span>
            </Button>

            {isOpen && (
                <div className={styles.fontWindow}>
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
                                onChange={handleSearchChange}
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