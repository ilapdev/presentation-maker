import { useEffect, useRef, useState } from 'react';
import styles from './Select.module.css';
import Button from '../Button/Button';

type SelectProps = {
    value: string;
    options: string[];
    onChange: (value: string) => void;
    className?: string;
};

function Select({ value, options, onChange, className }: SelectProps) {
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
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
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

    function selectFont(font: string) {
        onChange(font);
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
                <span style={{ fontFamily: value }}>
                    {value}
                </span>
            </button>

            {isOpen && (
                <div className={styles.fontWindow}>
                    <div className={styles.fontHeader}>
                        <span>Fonts</span>

                        <Button    
                            className={styles.closeButton}
                            onClick={() => setIsOpen(false)}  
                        />
                    </div>

                    <div className={styles.searchContainer}>
                        <input
                            type="text"
                            className={styles.searchInput}
                            placeholder="Search fonts"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <div className={styles.fontList}>
                        {filteredOptions.map(option => (
                            <button
                                type="button"
                                key={option}
                                className={`${styles.fontItem} ${
                                    value === option ? styles.activeFont : ''
                                }`}
                                onClick={() => selectFont(option)}
                            >
                                <div className={styles.fontInfo}>
                                    <span
                                        className={styles.fontName}
                                        style={{ fontFamily: option }}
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
                                Шрифты не найдены
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Select;
