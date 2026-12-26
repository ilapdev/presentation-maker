import { useState } from 'react';
import type { MouseEvent } from 'react';
import styles from './ToolbarModal.module.css';
import Button from '../Button/Button';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearSelection } from '../../store/slices/presentationSlice';
import {
    setActiveTool,
    setTextToolOrigin
} from '../../store/slices/editorSlice';
import type { EditorTool } from '../../store/slices/editorSlice';
import { getActiveTool } from '../../store/slices/selectors';

const TOOL_SIZE = 44;
const TOOLBAR_PADDING = 28; 

type ToolbarModalProps = {
    onAddImage: () => void;
    onSavePdf: () => void;
    onLogout: () => void;
};

function ToolbarModal({ onAddImage }: ToolbarModalProps) {
    const dispatch = useAppDispatch();
    const activeTool = useAppSelector(getActiveTool);
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);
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
            onClick: (event: MouseEvent<HTMLButtonElement>) => {
                dispatch(setTextToolOrigin({
                    x: event.clientX,
                    y: event.clientY
                }));
                selectTool('text');
            }
        },
        {
            name: 'Image',
            shortcut: '',
            item: styles.Image,
            onClick: addImageToCurrentSlide
        }
    ];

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

    const activeIndex = Math.max(
        0,
        tools.findIndex(tool => {
            const names: Record<EditorTool, string> = {
                move: 'Move',
                comment: 'Comment',
                text: 'Text'
            };
            return tool.name === names[activeTool];
        })
    );

    const currentIndex = hoverIndex ?? activeIndex;
    const currentTool = tools[currentIndex];

    return (
        <div
            className={styles.modalTools}
            onMouseLeave={() => setHoverIndex(null)}
        >
            <div
                className={styles.indicator}
                style={{ transform: `translateX(${currentIndex * TOOL_SIZE}px)` }}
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
                style={{ left: `${TOOLBAR_PADDING + currentIndex * TOOL_SIZE}px` }}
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
