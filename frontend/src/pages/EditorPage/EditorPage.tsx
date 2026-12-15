import styles from './EditorPage.module.css';
import { Link } from 'react-router-dom';
import { App } from '../../components/App/App';
import Loader from '../../components/Loader/Loader';
import useEditor from '../../hooks/useLoadEditor';

function EditorPage() {
    const { loading, error } = useEditor();

    if (error) {
        return (
            <div className={styles.container}>
                <p>{error}</p>

                <Link to="/">
                    Back to presentations
                </Link>
            </div>
        );
    }

    if (loading) {
        return <Loader />;
    }

    return <App />;
}

export default EditorPage;