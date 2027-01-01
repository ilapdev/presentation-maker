import Button from '../../Button/Button';
import useCopyMenu from '../hooks/useCopyMenu';

import linkIcon from '../../../assets/images/Links.svg';
import linkIconBlack from '../../../assets/images/Open Link.svg';
import chevronIcon from '../../../assets/images/Dropdown.svg';
import qrIcon from '../../../assets/images/Visual__search.svg';

import styles from '../ShareButton.module.css';

type ShareCopyMenuProps = {
    disabled: boolean;
    copyText: string;
    onCopy: () => void;
    onOpenQr: () => void;
};

function ShareCopyMenu({
    disabled,
    copyText,
    onCopy,
    onOpenQr
}: ShareCopyMenuProps) {
    const {
        isOpen,
        menuRef,
        toggleMenu,
        closeMenu
    } = useCopyMenu();

    function handleCopy() {
        closeMenu();
        onCopy();
    }

    function handleOpenQr() {
        closeMenu();
        onOpenQr();
    }

    return (
        <div
            ref={menuRef}
            className={styles.copyControl}
            onKeyDown={event => {
                if (isOpen && event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();

                    closeMenu();
                }
            }}
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    closeMenu();
                }
            }}
        >
            <Button
                className={styles.copy}
                disabled={disabled}
                aria-expanded={isOpen}
                onClick={toggleMenu}
            >
                <img
                    src={linkIconBlack}
                    alt=""
                    className={styles.icon}
                />

                <span aria-live="polite">
                    {copyText}
                </span>

                <img
                    src={chevronIcon}
                    alt=""
                    className={styles.icon}
                />
            </Button>

            {isOpen && (
                <div className={styles.copyMenu}>
                    <div className={styles.menuLabel}>
                        Copy link to:
                    </div>

                    <Button
                        className={styles.menuItem}
                        onClick={handleCopy}
                    >
                        <img
                            src={linkIcon}
                            alt=""
                            className={styles.icon}
                        />

                        <span>Presentation</span>
                    </Button>

                    <Button
                        className={styles.menuItem}
                        onClick={handleOpenQr}
                    >
                        <img
                            src={qrIcon}
                            alt=""
                            className={styles.icon}
                        />

                        <span>QR code</span>
                    </Button>
                </div>
            )}
        </div>
    );
}

export default ShareCopyMenu;