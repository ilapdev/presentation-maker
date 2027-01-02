import { useId, useRef, useState } from 'react';
import Button from '../../../Button/Button';
import useDismiss from '../../hooks/useDismiss';
import dropdownIcon from '../../../../assets/images/Dropdown.svg';
import styles from '../../ColorPicker.module.css';

type GradientType = 'linear' | 'radial';

type GradientTypeSelectProps = {
    value: GradientType;
    onChange: (value: GradientType) => void;
};

const options: { value: GradientType; label: string }[] = [
    { value: 'linear', label: 'Linear' },
    { value: 'radial', label: 'Radial' }
];

function GradientTypeSelect({
    value,
    onChange
}: GradientTypeSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const optionsId = useId();

    useDismiss({
        isActive: isOpen,
        containerRef,
        onDismiss: () => setIsOpen(false)
    });

    function closeAndFocus() {
        setIsOpen(false);

        containerRef.current
            ?.querySelector<HTMLButtonElement>('button')
            ?.focus({ preventScroll: true });
    }

    return (
        <div
            ref={containerRef}
            className={styles.gradientSelect}
            onKeyDown={event => {
                if (event.key !== 'Escape' || !isOpen) return;

                event.preventDefault();
                event.stopPropagation();
                closeAndFocus();
            }}
        >
            <Button
                className={styles.gradientSelectTrigger}
                aria-label="Gradient type"
                aria-expanded={isOpen}
                aria-controls={isOpen ? optionsId : undefined}
                onClick={() => setIsOpen(previous => !previous)}
            >
                <span>{value === 'linear' ? 'Linear' : 'Radial'}</span>

                <img
                    src={dropdownIcon}
                    alt=""
                    width={24}
                    height={24}
                />
            </Button>

            {isOpen && (
                <div
                    id={optionsId}
                    className={styles.gradientSelectOptions}
                    role="group"
                    aria-label="Gradient type options"
                >
                    {options.map(option => (
                        <Button
                            key={option.value}
                            className={styles.gradientSelectOption}
                            aria-pressed={value === option.value}
                            onClick={() => {
                                onChange(option.value);
                                closeAndFocus();
                            }}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default GradientTypeSelect;