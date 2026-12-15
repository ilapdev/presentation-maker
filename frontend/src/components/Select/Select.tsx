import { useEffect, useRef, useState } from 'react';
import styles from './Select.module.css';
import Button from '../Button/Button';

type SelectProps = {
    value: string;
    options: string[];
    onChange: (value: string) => void;
    className?: string;
    title?: string;
    searchable?: boolean;
    isFont?: boolean;
};

function Select({
    value,
    options,
    onChange,
    className,
    title = 'Fonts',
    searchable = true,
    isFont = true
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const selectRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                selectRef.current &&
                !selectRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
                setSearch('');
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
                setSearch('');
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

    function selectOption(option: string) {
        onChange(option);
        setIsOpen(false);
        setSearch('');
    }

    return (
        <div className={styles.container} ref={selectRef}>
            <button
                type="button"
                className={`${styles.selectFont} ${className ?? ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span style={isFont ? { fontFamily: value } : undefined}>
                    {value}
                </span>
            </button>

            {isOpen && (
                <div className={styles.fontWindow}>
                    <div className={styles.fontHeader}>
                        <span>{title}</span>
                        <Button
                            className={styles.closeButton}
                            onClick={() => {
                                setIsOpen(false);
                                setSearch('');
                            }}
                        />
                    </div>

                    {searchable && (
                        <div className={styles.searchContainer}>
                            <input
                                type="text"
                                className={styles.searchInput}
                                placeholder={isFont ? 'Search fonts' : 'Search'}
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>
                    )}

                    <div className={styles.fontList}>
                        {filteredOptions.map(option => (
                            <button
                                type="button"
                                key={option}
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
                                    <span className={styles.check}>✓</span>
                                )}
                            </button>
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
