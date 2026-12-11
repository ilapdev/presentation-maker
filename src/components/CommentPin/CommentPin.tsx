import styles from './CommentPin.module.css';
import Button from '../Button/Button';

type CommentPinProps = {
    x: number;
    y: number;
    authorEmail: string;
    isActive?: boolean;
    isDraft?: boolean;
    onClick: () => void;
};

function CommentPin({ x, y, authorEmail, isActive = false, isDraft = false, onClick }: CommentPinProps) {
    return (
        <Button
            className={`${styles.pin} ${isDraft ? styles.draft : isActive ? styles.active : ''}`}
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
            onClick={event => {
                event.stopPropagation();
                onClick();
            }}
            title="Comment"
        >
            {!isDraft && <span className={styles.avatar}>{authorEmail.charAt(0).toUpperCase()}</span>}
        </Button>
    );
}

export default CommentPin;
