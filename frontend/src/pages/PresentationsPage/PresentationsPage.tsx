import { Link, useNavigate } from 'react-router-dom';
import styles from './PresentationsPage.module.css';
import usePresentations from './hooks/usePresentations';
import { useImportJson } from '../../hooks/useImportJson';
import { useMenus } from './hooks/useMenus';
import { usePresentationList } from './hooks/usePresentationList';
import { useProfileModal } from './hooks/useProfileModal';
import { useUser } from './hooks/useUser';
import { useAppDispatch } from '../../store/hooks';
import { createPresentationAsync } from '../../store/slices/serverSlice';
import Button from '../../components/Button/Button';
import TextInput from '../../components/TextInput/TextInput';
import Loader from '../../components/Loader/Loader';
import SlidePreview from '../../components/SlidePreview/SlidePreview';
import { formatEdited } from '../../functions/format';
import fileIcon from '../../assets/images/FileSlides.svg';
import searchIcon from '../../assets/images/Search.svg';
import moreIcon from '../../assets/images/MoreActions.svg';
import gridIcon from '../../assets/images/ShowAsGrid.svg';
import listIcon from '../../assets/images/ShowAsList.svg';

function PresentationsPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { email, userName, initial, handleLogout } = useUser();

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

    const { menu, toggleMenu, closeMenu } = useMenus();

    const {
        isOpen: showProfile,
        open: openProfile,
        close: closeProfile
    } = useProfileModal();

    const {
        search,
        setSearch,
        listView,
        setListView,
        oldestFirst,
        toggleSort,
        visible: visiblePresentations
    } = usePresentationList(presentations);

    const isBusy = creating || importing;

    function handleImport() {
        closeMenu();
        openFilePicker();
    }

    function handleOpenProfile() {
        closeMenu();
        openProfile();
    }

    function deletePresentation(id: string) {
        closeMenu();

        if (window.confirm('Delete this presentation?')) {
            void handleDelete(id);
        }
    }

    function renderAccountMenu(id: string) {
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
                    disabled={isBusy}
                />

                <Button
                    className={styles.menuItem}
                    text="My profile"
                    onClick={handleOpenProfile}
                />

                <Button
                    className={styles.menuItem}
                    text="Log out"
                    onClick={handleLogout}
                />
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.sidebar}>
                <div className={styles.account}>
                    <div className={styles.avatar}>
                        {initial}
                    </div>

                    <div className={styles.workspace} title={email}>
                        {userName}
                    </div>

                    <div className={styles.accountMenu}>
                        <Button
                            className={styles.iconButton}
                            title="Account menu"
                            onClick={event =>
                                toggleMenu(event, 'account')
                            }
                        >
                            <img src={moreIcon} alt="" />
                        </Button>

                        {renderAccountMenu('account')}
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
                    <Button
                        className={`${styles.navButton} ${styles.active}`}
                    >
                        <img src={fileIcon} alt="" />
                        <span>Drafts</span>
                    </Button>
                </div>
            </div>

            <div className={styles.library}>
                <div className={styles.topbar}>
                    <div className={styles.pageTitle}>
                        Drafts
                    </div>

                    <div className={styles.topActions}>
                        <Button
                            className={styles.pill}
                            onClick={handleCreate}
                            disabled={isBusy}
                        >
                            <img src={fileIcon} alt="" />

                            <span>
                                {creating
                                    ? 'Creating…'
                                    : 'New presentation'}
                            </span>
                        </Button>

                        <div className={styles.menuAnchor}>
                            <Button
                                className={styles.pill}
                                onClick={event =>
                                    toggleMenu(event, 'topbar')
                                }
                            >
                                <span>More</span>
                                <img src={moreIcon} alt="" />
                            </Button>

                            {renderAccountMenu('topbar')}
                        </div>
                    </div>
                </div>

                <div className={styles.toolbar}>
                    <Button
                        className={styles.sortButton}
                        text={
                            oldestFirst
                                ? 'Oldest first'
                                : 'Last modified'
                        }
                        onClick={toggleSort}
                    />

                    <Button
                        className={`${styles.iconButton} ${
                            !listView ? styles.selectedView : ''
                        }`}
                        title="Show as grid"
                        onClick={() => setListView(false)}
                    >
                        <img src={gridIcon} alt="" />
                    </Button>

                    <Button
                        className={`${styles.iconButton} ${
                            listView ? styles.selectedView : ''
                        }`}
                        title="Show as list"
                        onClick={() => setListView(true)}
                    >
                        <img src={listIcon} alt="" />
                    </Button>
                </div>

                {error && (
                    <div className={styles.error}>
                        <span>{error}</span>

                        <Button
                            className={styles.pill}
                            text="Retry"
                            onClick={loadPresentations}
                        />
                    </div>
                )}

                {loading ? (
                    <Loader />
                ) : (
                    <div
                        className={`${styles.grid} ${
                            listView ? styles.list : ''
                        }`}
                    >
                        {visiblePresentations.map(presentation => (
                            <div
                                key={presentation.id}
                                className={styles.card}
                            >
                                <Link
                                    to={`/editor/${presentation.id}`}
                                    className={styles.preview}
                                >
                                    {presentation.firstSlide ? (
                                        <SlidePreview
                                            slide={presentation.firstSlide}
                                            size="gallery"
                                            readOnly
                                        />
                                    ) : (
                                        <div
                                            className={styles.blankSlide}
                                        />
                                    )}
                                </Link>

                                <div className={styles.cardContent}>
                                    <img
                                        className={styles.fileIcon}
                                        src={fileIcon}
                                        alt=""
                                    />

                                    <div className={styles.cardInfo}>
                                        <Link
                                            to={`/editor/${presentation.id}`}
                                            className={styles.name}
                                            title={presentation.name}
                                        >
                                            {presentation.name}
                                        </Link>

                                        <div className={styles.edited}>
                                            {formatEdited(
                                                presentation.updated_at
                                            )}
                                        </div>
                                    </div>

                                    <div className={styles.menuAnchor}>
                                        <Button
                                            className={styles.iconButton}
                                            title="Presentation actions"
                                            onClick={event =>
                                                toggleMenu(
                                                    event,
                                                    presentation.id
                                                )
                                            }
                                        >
                                            <img
                                                src={moreIcon}
                                                alt=""
                                            />
                                        </Button>

                                        {menu === presentation.id && (
                                            <div
                                                className={styles.menu}
                                                onClick={event =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <Link
                                                    to={`/editor/${presentation.id}`}
                                                    className={
                                                        styles.menuItem
                                                    }
                                                >
                                                    Open
                                                </Link>

                                                <Link
                                                    to={`/view/${presentation.id}`}
                                                    className={
                                                        styles.menuItem
                                                    }
                                                >
                                                    View
                                                </Link>

                                                <Button
                                                    className={`${styles.menuItem} ${styles.deleteButton}`}
                                                    text="Delete"
                                                    onClick={() =>
                                                        deletePresentation(
                                                            presentation.id
                                                        )
                                                    }
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading &&
                    !error &&
                    visiblePresentations.length === 0 && (
                        <div className={styles.emptyState}>
                            {search.trim()
                                ? 'No presentations found'
                                : 'No presentations yet'}
                        </div>
                    )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                hidden
            />

            {showProfile && (
                <div
                    className={styles.overlay}
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closeProfile();
                        }
                    }}
                >
                    <div className={styles.profile}>
                        <div className={styles.profileHeader}>
                            <div className={styles.profileTitle}>
                                My profile
                            </div>

                            <Button
                                className={styles.pill}
                                text="Done"
                                onClick={closeProfile}
                            />
                        </div>

                        <div className={styles.avatar}>
                            {initial}
                        </div>

                        <div className={styles.profileName}>
                            {userName}
                        </div>

                        <div>{email}</div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PresentationsPage;