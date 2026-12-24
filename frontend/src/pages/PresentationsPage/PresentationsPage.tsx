import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './PresentationsPage.module.css';
import usePresentations from './hooks/usePresentations';
import { useImportJson } from '../../hooks/useImportJson';
import { useAppDispatch } from '../../store/hooks';
import { createPresentationAsync } from '../../store/slices/serverSlice';
import { getUser, logout } from '../../services/auth';
import Button from '../../components/Button/Button';
import TextInput from '../../components/TextInput/TextInput';
import Loader from '../../components/Loader/Loader';
import SlidePreview from '../../components/SlidePreview/SlidePreview';
import fileIcon from '../../assets/images/FileSlides.svg';
import searchIcon from '../../assets/images/Search.svg';
import recentIcon from '../../assets/images/ThisFile.svg';
import moreIcon from '../../assets/images/MoreActions.svg';
import gridIcon from '../../assets/images/ShowAsGrid.svg';
import listIcon from '../../assets/images/ShowAsList.svg';

function formatEdited(value: string) {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) return 'Edited recently';

    return `Edited ${date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })}`;
}

function PresentationsPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = getUser();
    const userName = user?.email.split('@')[0] ?? 'My';
    const initial = user?.email.charAt(0).toUpperCase() ?? '?';

    const [page, setPage] = useState<'Recents' | 'Drafts'>('Drafts');
    const [search, setSearch] = useState('');
    const [listView, setListView] = useState(false);
    const [oldestFirst, setOldestFirst] = useState(false);
    const [menu, setMenu] = useState<string | null>(null);
    const [showProfile, setShowProfile] = useState(false);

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
    } = useImportJson(async presentation => {
        const created = await dispatch(
            createPresentationAsync(presentation)
        ).unwrap();

        navigate(`/editor/${created.id}`);
    });

    useEffect(() => {
        function closeMenu() {
            setMenu(null);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMenu(null);
                setShowProfile(false);
            }
        }

        document.addEventListener('click', closeMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('click', closeMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    function toggleMenu(event: React.MouseEvent<HTMLButtonElement>, id: string) {
        event.stopPropagation();
        setMenu(previous => previous === id ? null : id);
    }

    function handleImport() {
        setMenu(null);
        openFilePicker();
    }

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    function renderMenu(id: string) {
        if (menu !== id) return null;

        return (
            <div
                className={styles.menu}
                onClick={event => event.stopPropagation()}
            >
                <Button
                    className={styles.menuItem}
                    text="Import JSON"
                    onClick={handleImport}
                    disabled={creating || importing}
                />

                <Button
                    className={styles.menuItem}
                    text="My profile"
                    onClick={() => {
                        setMenu(null);
                        setShowProfile(true);
                    }}
                />

                <Button
                    className={styles.menuItem}
                    text="Log out"
                    onClick={handleLogout}
                />
            </div>
        );
    }

    const visiblePresentations = presentations
        .filter(presentation => presentation.name.toLowerCase().includes(
            search.trim().toLowerCase()
        ))
        .sort((first, second) => {
            const difference = Date.parse(second.updated_at)
                - Date.parse(first.updated_at);

            return oldestFirst ? -difference : difference;
        });

    return (
        <div className={styles.container}>
            <div className={styles.sidebar}>
                <div className={styles.account}>
                    <span className={styles.avatar}>{initial}</span>
                    <span className={styles.workspace} title={user?.email}>
                        {userName}вЂ™s workspace
                    </span>

                    <div className={styles.menuAnchor}>
                        <Button
                            className={styles.iconButton}
                            title="Account menu"
                            onClick={event => toggleMenu(event, 'account')}
                        >
                            <img src={moreIcon} alt="Account menu" />
                        </Button>
                        {renderMenu('account')}
                    </div>
                </div>

                <div className={styles.search}>
                    <img src={searchIcon} alt="" />
                    <TextInput
                        value={search}
                        onChange={setSearch}
                        placeholder="Search"
                        customClassName={styles.searchInput}
                    />
                </div>

                <div className={styles.navigation}>
                    {(['Recents', 'Drafts'] as const).map(item => (
                        <Button
                            key={item}
                            className={`${styles.navButton} ${
                                page === item ? styles.active : ''
                            }`}
                            onClick={() => {
                                setPage(item);
                                setOldestFirst(false);
                            }}
                        >
                            <img src={item === 'Recents' ? recentIcon : fileIcon} alt="" />
                            <span>{item}</span>
                        </Button>
                    ))}

                    <div className={styles.menuAnchor}>
                        <Button
                            className={styles.navButton}
                            onClick={event => toggleMenu(event, 'sidebar')}
                        >
                            <img src={moreIcon} alt="" />
                            <span>More</span>
                        </Button>
                        {renderMenu('sidebar')}
                    </div>
                </div>
            </div>

            <div className={styles.library}>
                <div className={styles.topbar}>
                    <span>{page}</span>

                    <div className={styles.topActions}>
                        <Button
                            className={styles.pill}
                            onClick={handleCreate}
                            disabled={creating || importing}
                        >
                            <img src={fileIcon} alt="" />
                            <span>{creating ? 'CreatingвЂ¦' : 'New presentation'}</span>
                        </Button>

                        <div className={styles.menuAnchor}>
                            <Button
                                className={styles.pill}
                                onClick={event => toggleMenu(event, 'topbar')}
                            >
                                <span>More</span>
                                <img src={moreIcon} alt="" />
                            </Button>
                            {renderMenu('topbar')}
                        </div>
                    </div>
                </div>

                <div className={styles.toolbar}>
                    <span>All files</span>
                    <Button
                        className={styles.sortButton}
                        text={oldestFirst ? 'Oldest first' : 'Last modified'}
                        onClick={() => setOldestFirst(previous => !previous)}
                    />
                    <Button
                        className={`${styles.iconButton} ${!listView ? styles.selectedView : ''}`}
                        title="Show as grid"
                        onClick={() => setListView(false)}
                    >
                        <img src={gridIcon} alt="Show as grid" />
                    </Button>
                    <Button
                        className={`${styles.iconButton} ${listView ? styles.selectedView : ''}`}
                        title="Show as list"
                        onClick={() => setListView(true)}
                    >
                        <img src={listIcon} alt="Show as list" />
                    </Button>
                </div>

                {error && (
                    <div className={styles.error} role="alert">
                        <span>{error}</span>
                        <Button text="Retry" onClick={loadPresentations} />
                    </div>
                )}

                {loading ? <Loader /> : (
                    <div className={`${styles.grid} ${listView ? styles.list : ''}`}>
                        {visiblePresentations.map(presentation => (
                            <div key={presentation.id} className={styles.card}>
                                <Link
                                    to={`/editor/${presentation.id}`}
                                    className={styles.preview}
                                    aria-label={`Open ${presentation.name}`}
                                >
                                    {presentation.firstSlide ? (
                                        <SlidePreview slide={presentation.firstSlide} size="gallery" readOnly />
                                    ) : <div className={styles.blankSlide} />}
                                </Link>

                                <div className={styles.cardContent}>
                                    <img className={styles.fileIcon} src={fileIcon} alt="" />
                                    <div className={styles.cardInfo}>
                                        <Link
                                            to={`/editor/${presentation.id}`}
                                            className={styles.name}
                                            title={presentation.name}
                                        >
                                            {presentation.name}
                                        </Link>
                                        <span className={styles.edited}>
                                            {formatEdited(presentation.updated_at)}
                                        </span>
                                    </div>

                                    <div className={styles.menuAnchor}>
                                        <Button
                                            className={styles.iconButton}
                                            title="Presentation actions"
                                            onClick={event => toggleMenu(event, presentation.id)}
                                        >
                                            <img src={moreIcon} alt="Presentation actions" />
                                        </Button>

                                        {menu === presentation.id && (
                                            <div className={styles.menu} onClick={event => event.stopPropagation()}>
                                                <Link to={`/editor/${presentation.id}`} className={styles.menuItem}>Open</Link>
                                                <Link to={`/view/${presentation.id}`} className={styles.menuItem}>View</Link>
                                                <Button
                                                    className={`${styles.menuItem} ${styles.deleteButton}`}
                                                    text="Delete"
                                                    onClick={() => {
                                                        setMenu(null);

                                                        if (window.confirm('Delete this presentation?')) {
                                                            void handleDelete(presentation.id);
                                                        }
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && !error && visiblePresentations.length === 0 && (
                    <div className={styles.emptyState}>
                        {search.trim() ? 'No presentations found' : 'No presentations yet'}
                    </div>
                )}
            </div>

            <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileChange} hidden />

            {showProfile && (
                <div
                    className={styles.overlay}
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) setShowProfile(false);
                    }}
                >
                    <div className={styles.profile} role="dialog" aria-modal="true" aria-label="My profile">
                        <div className={styles.profileHeader}>
                            <strong>My profile</strong>
                            <Button className={styles.pill} text="Done" onClick={() => setShowProfile(false)} />
                        </div>
                        <span className={styles.avatar}>{initial}</span>
                        <strong>{userName}</strong>
                        <span>{user?.email}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PresentationsPage;
