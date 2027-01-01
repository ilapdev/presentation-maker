import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import PresentationMenu from '../../PresentationMenu/PresentationMenu';
import { Link } from 'react-router-dom';

import { useAppDispatch } from '../../../store/hooks';

import {
    addSlide,
    updatePresentationName
} from '../../../store/slices/presentationSlice';

import type { Presentation } from '../../../types/presentation';

import styles from '../SlideList.module.css';
import Logo from '../../Logo/Logo';

type SlideListHeaderProps = {
    presentation: Presentation;
    onAddSlideFromTemplate: () => void;
};

function SlideListHeader({
    presentation,
    onAddSlideFromTemplate
}: SlideListHeaderProps) {
    const dispatch = useAppDispatch();

    function handleNameChange(name: string) {
        dispatch(updatePresentationName(name));
    }

    function handleAddSlide() {
        dispatch(addSlide(undefined));
    }

    return (
        <>
            <div className={styles.titleSection}>
                <div className={styles.titleRow}>
                    <Link
                        to="/"
                        className={styles.logoLink}
                        aria-label="На главную"
                        title="На главную"
                    >
                        <Logo width={24} className={styles.panelLogo} />
                    </Link>
                    <TextInput
                        className="title"
                        value={presentation.name}
                        placeholder="Untitled"
                        onChange={handleNameChange}
                    />

                    <PresentationMenu presentation={presentation} />
                </div>

                <div className={styles.subtitle}>
                    Drafts
                </div>
            </div>

            <div className={styles.addSlideSection}>
                <Button
                    item={styles.newSlideBth}
                    text="New Slide"
                    onClick={onAddSlideFromTemplate}
                />

                <Button
                    item={styles.plus}
                    onClick={handleAddSlide}
                />
            </div>
        </>
    );
}

export default SlideListHeader;