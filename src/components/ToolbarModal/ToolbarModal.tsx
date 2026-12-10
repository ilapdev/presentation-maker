import styles from './ToolbarModal.module.css';
import Button from '../Button/Button';
import { useState } from 'react';
import {
    useAppDispatch,
    useAppSelector
} from '../../store/hooks';
import {
    addTextObject,
    clearSelection
} from '../../store/slices/presentationSlice';
import { setActiveTool } from '../../store/slices/editorSlice';
import type { EditorTool } from '../../store/slices/editorSlice';
import { getActiveTool } from '../../store/slices/selectors';

type ToolbarModalProps = {
    onAddImage: () => void;
    onSavePdf: () => void;
    onLogout: () => void;
};

function ToolbarModal({
    onAddImage,
    onLogout
}: ToolbarModalProps) {
    const dispatch = useAppDispatch();

    const activeTool = useAppSelector(getActiveTool);

    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const activeIndex = activeTool === 'move' ? 0 : 1;

    function selectTool(tool: EditorTool) {
        dispatch(setActiveTool(tool));

        if (tool === 'comment') {
            dispatch(clearSelection());
        }
    }

    function addTextToCurrentSlide() {
        selectTool('move');

        dispatch(addTextObject({
            content: 'Введите текст',
            x: 100,
            y: 100,
            width: 300,
            height: 100,
            fontFamily: 'Inter',
            fontSize: 32,
            fontColor: '#000000',
            fontWeight: 400,
            textAlign: 'center'
        }));
    }

    function addImageToCurrentSlide() {
        selectTool('move');
        onAddImage();
    }

    const tools = [
        {
            name: 'Move',
            shortcut: '',
            item: styles.Move,
            onClick: () => selectTool('move')
        },
        {
            name: 'Comment',
            shortcut: '',
            item: styles.Comment,
            onClick: () => selectTool('comment')
        },
        {
            name: 'Text',
            shortcut: '',
            item: styles.Text,
            onClick: addTextToCurrentSlide
        },
        {
            name: 'Image',
            shortcut: '',
            item: styles.Image,
            onClick: addImageToCurrentSlide
        },
        {
            name: 'Logout',
            shortcut: '',
            item: styles.Logout,
            onClick: onLogout
        }
    ];

    const currentIndex = hoverIndex ?? activeIndex;
    const currentTool = tools[currentIndex];

    return (
        <div
            className={styles.modalTools}
            onMouseLeave={() => setHoverIndex(null)}
        >
            <div
                className={styles.indicator}
                style={{
                    transform: `translateX(${currentIndex * 44}px)`
                }}
            />

            {tools.map((tool, index) => (
                <div
                    key={tool.name}
                    className={styles.tool}
                    onMouseEnter={() => setHoverIndex(index)}
                >
                    <Button
                        item={tool.item}
                        onClick={tool.onClick}
                    />
                </div>
            ))}

            <div
                className={`${styles.tooltip} ${
                    hoverIndex !== null ? styles.tooltipVisible : ''
                }`}
                style={{
                    left: `${28 + currentIndex * 44}px`
                }}
            >
                <span>{currentTool?.name}</span>

                {currentTool?.shortcut && (
                    <span className={styles.shortcut}>
                        {currentTool.shortcut}
                    </span>
                )}
            </div>
        </div>
    );
}

export default ToolbarModal;