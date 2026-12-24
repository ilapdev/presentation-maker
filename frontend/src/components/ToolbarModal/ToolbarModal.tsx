import styles from './ToolbarModal.module.css';
import Button from '../Button/Button';
import { useState } from 'react';
import {
    useAppDispatch,
    useAppSelector
} from '../../store/hooks';
import {
    clearSelection
} from '../../store/slices/presentationSlice';
import { setActiveTool } from '../../store/slices/editorSlice';
import type { EditorTool } from '../../store/slices/editorSlice';
import { getActiveTool } from '../../store/slices/selectors';
import { rememberTextClick } from '../TextPlacement/TextPlacement';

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

    const activeIndex = activeTool === 'move' ? 0 : activeTool === 'comment' ? 1 : 2;

    function selectTool(tool: EditorTool) {
        dispatch(setActiveTool(tool));

        if (tool !== 'move') {
            dispatch(clearSelection());
        }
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
            onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
                rememberTextClick(event);
                selectTool('text');
            }
        },
        {
            name: 'Image',
            shortcut: '',
            item: styles.Image,
            onClick: addImageToCurrentSlide
        },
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