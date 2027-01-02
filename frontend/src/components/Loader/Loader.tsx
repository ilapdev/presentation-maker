import styles from './Loader.module.css';
import Logo from "../Logo/Logo";

function Loader() {
    return (
        <div
            className={styles.container}
            role="status"
            aria-label="Loading"
        >
            <div className={styles.content}>
                <Logo />

                <div className={styles.track}>
                    <div className={styles.progress} />
                </div>
            </div>
        </div>
    );
}

export default Loader;