import { useEffect, useRef, useState } from 'react';
import styles from './Select.module.css';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import dropdownIcon from '../../assets/images/Dropdown.svg';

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
    const [search, setSearch] = useState('');

    const selectRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                event.target instanceof Node &&
                selectRef.current &&
                !selectRef.current.contains(event.target)
            ) {
                closeSelect();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                closeSelect();
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const filteredOptions = options.filter(option =>
        option.toLowerCase().includes(search.toLowerCase())
    );

    function closeSelect() {
        setIsOpen(false);
        setSearch('');
    }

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

                                {value === option && (
                                    <span className={styles.check}>
                                        ✓
                                    </span>
                                )}
                            </Button>
                        ))}

                        {filteredOptions.length === 0 && (
                            <div className={styles.empty}>
                                Ничего не найдено
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Select;