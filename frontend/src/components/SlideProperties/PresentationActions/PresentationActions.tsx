
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch } from '../../../store/hooks';
import {
    setActiveSlide,
    setPreviewMode
} from '../../../store/slices/presentationSlice';
import Button from '../../Button/Button';
import ShareButton from '../../ShareButton/ShareButton';
import UserProfile from '../../UserProfile/UserProfile';
import playIcon from '../../../assets/images/play_p.svg';
import chevronIcon from '../../../assets/images/Play_down.svg';
import styles from './PresentationActions.module.css';
import actions from './PresentationActions.module.css';

type PresentationActionsProps = {
    presentation: {
        id: string;
        slides: { id: string }[];
    };
};

function PresentationActions({ presentation }: PresentationActionsProps) {
    const dispatch = useAppDispatch();
    const menuRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        function handleMouseDown(event: MouseEvent) {
            if (!menuRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    function startPresentation(fromBeginning: boolean) {
        setIsOpen(false);

        if (fromBeginning && presentation.slides.length > 0) {
            dispatch(setActiveSlide(presentation.slides[0]!.id));
        }

        dispatch(setPreviewMode(true));
    }

    return (
        <div className={styles.header}>
            <UserProfile />

            <div className={styles.presentationActions}>
                <div ref={menuRef} className={actions.play}>
                    <Button
                        className={styles.playButton}
                        title="Present"
                        onClick={() => startPresentation(false)}
                    >
                        <img src={playIcon} alt="" className={styles.playImage} />
                    </Button>

                    <Button
                        title="Play options"
                        aria-label="Play options"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <img src={chevronIcon} alt="" className={styles.playChevron} />
                    </Button>

                    {isOpen && (
                        <div className={actions.menu}>
                            <Button
                                text="From beginning"
                                onClick={() => startPresentation(true)}
                            />
                            <Button
                                text="From current slide"
                                onClick={() => startPresentation(false)}
                            />
                        </div>
                    )}
                </div>

                <ShareButton
                    key={presentation.id}
                    id={presentation.id}
                    className={styles.shareButton}
                />
            </div>
        </div>
    );
}

export default PresentationActions;
