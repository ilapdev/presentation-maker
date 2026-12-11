import styles from './Loader.module.css';

function Loader() {
    return (
        <div
            className={styles.container}
            role="status"
            aria-label="Loading"
        >
            <div className={styles.content}>
                <span className={styles.logo}>
                    Maker
                </span>

                <div className={styles.track}>
                    <div className={styles.progress} />
                </div>
            </div>
        </div>
    );
}

export default Loader;