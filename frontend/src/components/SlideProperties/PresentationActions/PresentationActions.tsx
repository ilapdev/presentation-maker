import { useAppDispatch } from '../../../store/hooks';
import { setPreviewMode } from '../../../store/slices/presentationSlice';
import Button from '../../Button/Button';
import ShareButton from '../../ShareButton/ShareButton';
import UserProfile from '../../UserProfile/UserProfile';
import playIcon from '../../../assets/images/play_p.svg';
import styles from './PresentationActions.module.css';

type PresentationActionsProps = {
    presentation: {
        id: string;
        slides: { id: string }[];
    };
};

function PresentationActions({
    presentation
}: PresentationActionsProps) {
    const dispatch = useAppDispatch();

    function startPresentation() {
        if (presentation.slides.length === 0) return;

        dispatch(setPreviewMode(true));
    }

    return (
        <div className={styles.header}>
            <UserProfile />

            <div className={styles.presentationActions}>
                <Button
                    className={styles.playButton}
                    title="Present"
                    aria-label="Present from current slide"
                    disabled={presentation.slides.length === 0}
                    onClick={startPresentation}
                >
                    <img
                        src={playIcon}
                        alt=""
                        className={styles.playImage}
                    />
                </Button>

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