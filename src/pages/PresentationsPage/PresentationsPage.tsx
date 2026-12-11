import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './PresentationsPage.module.css';
import usePresentations from '../../hooks/usePresentations';
import { useImportJson } from '../../hooks/useImportJson';
import { useAppDispatch } from '../../store/hooks';
import { createPresentationAsync } from '../../store/slices/serverSlice';
import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import SlidePreview from '../../components/SlidePreview/SlidePreview';
import importIcon from '../../assets/images/import-json.svg';
import createIcon from '../../assets/images/new-presentation.svg';
import slidesIcon from '../../assets/images/slides-count.svg';
import menuIcon from '../../assets/images/presentation-menu.svg';

function PresentationsPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

    const {
        presentations,
        loading,
        creating,
        error,
        loadPresentations,
        handleCreate,
        handleDelete
    } = usePresentations();

    const {
        fileInputRef,
        importing,
        openFilePicker,
        handleFileChange
    } = useImportJson(async (presentation) => {
        const created = await dispatch(
            createPresentationAsync(presentation)
        ).unwrap();

        navigate(`/editor/${created.id}`);
    });

    useEffect(() => {
        const handleClick = () => {
            setActiveMenuId(null);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setActiveMenuId(null);
            }
        };

        document.addEventListener('click', handleClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('click', handleClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    if (loading) {
        return <Loader />;
    }

    return (
        <div className={styles.container}>
            <header className={styles.topbar}>
                <span className={styles.brand}>
                    Presentation Maker
                </span>
            </header>

            <main className={styles.library}>
                <div className={styles.header}>
                    <div className={styles.heading}>
                        <h1>My presentations</h1>

                        <span className={styles.totalCount}>
                            {presentations.length}{' '}
                            {presentations.length === 1
                                ? 'presentation'
                                : 'presentations'}
                        </span>
                    </div>

                    <div className={styles.headerActions}>
                        <Button
                            className={styles.importButton}
                            onClick={openFilePicker}
                            disabled={importing || creating}
                        >
                            <img src={importIcon} alt="" />

                            <span>
                                {importing ? 'Importing...' : 'Import JSON'}
                            </span>
                        </Button>

                        <Button
                            className={styles.createButton}
                            onClick={handleCreate}
                            disabled={creating || importing}
                        >
                            <img src={createIcon} alt="" />

                            <span>
                                {creating ? 'Creating...' : 'New presentation'}
                            </span>
                        </Button>
                    </div>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    hidden
                />

                {error && (
                    <div className={styles.error}>
                        <span>{error}</span>

                        <Button
                            className={styles.retryButton}
                            text="Retry"
                            onClick={loadPresentations}
                        />
                    </div>
                )}

                {presentations.length > 0 ? (
                    <div className={styles.grid}>
                        {presentations.map(presentation => (
                            <article
                                key={presentation.id}
                                className={styles.card}
                            >
                                <Link
                                    to={`/editor/${presentation.id}`}
                                    className={styles.preview}
                                    aria-label={`Open ${presentation.name}`}
                                >
                                    {presentation.firstSlide ? (
                                        <SlidePreview
                                            slide={presentation.firstSlide}
                                            size="gallery"
                                            readOnly
                                        />
                                    ) : (
                                        <div className={styles.previewSlide} />
                                    )}
                                </Link>

                                <div className={styles.cardContent}>
                                    <div className={styles.cardInfo}>
                                        <Link
                                            to={`/editor/${presentation.id}`}
                                            className={styles.name}
                                        >
                                            {presentation.name}
                                        </Link>

                                        <span className={styles.description}>
                                            <img src={slidesIcon} alt="" />

                                            {presentation.slideCount}{' '}
                                            {presentation.slideCount === 1
                                                ? 'slide'
                                                : 'slides'}
                                        </span>
                                    </div>

                                    <div className={styles.cardActions}>
                                        <Button
                                            className={`${styles.menuButton} ${
                                                activeMenuId === presentation.id
                                                    ? styles.activeMenuButton
                                                    : ''
                                            }`}
                                            title="Presentation actions"
                                            onClick={event => {
                                                event.stopPropagation();

                                                setActiveMenuId(previous =>
                                                    previous === presentation.id
                                                        ? null
                                                        : presentation.id
                                                );
                                            }}
                                        >
                                            <img src={menuIcon} alt="" />
                                        </Button>

                                        {activeMenuId === presentation.id && (
                                            <div
                                                className={styles.cardMenu}
                                                onClick={event => {
                                                    event.stopPropagation();
                                                }}
                                            >
                                                <Link
                                                    to={`/editor/${presentation.id}`}
                                                    className={styles.menuItem}
                                                    onClick={() => setActiveMenuId(null)}
                                                >
                                                    Open
                                                </Link>

                                                <Link
                                                    to={`/view/${presentation.id}`}
                                                    className={styles.menuItem}
                                                    onClick={() => setActiveMenuId(null)}
                                                >
                                                    View
                                                </Link>

                                                <div className={styles.divider} />

                                                <Button
                                                    className={`${styles.menuItem} ${styles.deleteButton}`}
                                                    text="Delete"
                                                    onClick={() => {
                                                        setActiveMenuId(null);

                                                        const confirmed = window.confirm(
                                                            'Delete this presentation?'
                                                        );

                                                        if (confirmed) {
                                                            handleDelete(presentation.id);
                                                        }
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : !error && (
                    <div className={styles.emptyState}>
                        <h2>No presentations yet</h2>

                        <p>Create your first presentation to get started.</p>

                        <Button
                            className={styles.createButton}
                            onClick={handleCreate}
                            disabled={creating || importing}
                        >
                            <img src={createIcon} alt="" />
                            <span>New presentation</span>
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default PresentationsPage;