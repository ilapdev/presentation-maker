import styles from './CommentPin.module.css';
import commentIcon from '../../assets/images/Commentpin.svg';

type CommentPinProps = {
    x: number;
    y: number;
    authorEmail: string;
    isActive?: boolean;
    isDraft?: boolean;
    onClick: () => void;
};

function CommentPin({
    x,
    y,
    authorEmail,
    isActive = false,
    isDraft = false,
    onClick
}: CommentPinProps) {
    return (
        <button
            type="button"
            className={`${styles.pin} ${
                isActive ? styles.active : ''
            } ${isDraft ? styles.draft : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`
            }}
            onClick={(event) => {
                event.stopPropagation();
                onClick();
            }}
        >
            <img
                className={styles.icon}
                src={commentIcon}
                alt=""
            />

            {!isDraft && (
                <span className={styles.avatar}>
                    {authorEmail.charAt(0).toUpperCase()}
                </span>
            )}
        </button>
    );
}

export default CommentPin;