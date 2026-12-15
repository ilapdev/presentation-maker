import styles from './ViewPage.module.css';
import { Link, useNavigate } from 'react-router-dom';
import PreviewOverlay from '../../components/PreviewOverlay/PreviewOverlay';
import Loader from '../../components/Loader/Loader';
import useEditor from '../../hooks/useLoadEditor';
import { usePdfExport } from '../../hooks/usePdfExport';
import { useAppSelector } from '../../store/hooks';
import { getPresentation } from '../../store/slices/selectors';

function ViewPage() {
    const navigate = useNavigate();

    const { loading, error } = useEditor();
    const { exportToPdf } = usePdfExport();

    const presentation = useAppSelector(getPresentation);

    const handleExit = () => {
        navigate('/');
    };

    const handleExportPdf = () => {
        if (!presentation) return;

        exportToPdf(presentation);
    };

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

    if (loading || !presentation) {
        return <Loader />;
    }

    return (
        <PreviewOverlay
            handleExportPdf={handleExportPdf}
            onExit={handleExit}
        />
    );
}

export default ViewPage;