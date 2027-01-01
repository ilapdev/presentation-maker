import type { MouseEvent } from 'react';

import Button from '../Button/Button';

import {
    useAppDispatch,
    useAppSelector
} from '../../store/hooks';

import { clearSelection } from '../../store/slices/presentationSlice';

import {
    setActiveTool,
    setTextToolOrigin
} from '../../store/slices/editorSlice';

import type { EditorTool } from '../../store/slices/editorSlice';
import { getActiveTool } from '../../store/slices/selectors';

import styles from './ToolbarModal.module.css';

type ToolbarModalProps = {
    onAddImage: () => void;
};

function ToolbarModal({ onAddImage }: ToolbarModalProps) {
    const dispatch = useAppDispatch();
    const activeTool = useAppSelector(getActiveTool);

    function selectTool(tool: EditorTool) {
        dispatch(setActiveTool(tool));

        if (tool !== 'move') {
            dispatch(clearSelection());
        }
    }

    function handleTextClick(
        event: MouseEvent<HTMLButtonElement>
    ) {
        dispatch(setTextToolOrigin({
            x: event.clientX,
            y: event.clientY
        }));

        selectTool('text');
    }

    function handleImageClick() {
        selectTool('move');
        onAddImage();
    }

    const tools = [
        {
            id: 'move',
            name: 'Move',
            iconClassName: styles.moveIcon,
            onClick: () => selectTool('move')
        },
        {
            id: 'comment',
            name: 'Comment',
            iconClassName: styles.commentIcon,
            onClick: () => selectTool('comment')
        },
        {
            id: 'text',
            name: 'Text',
            iconClassName: styles.textIcon,
            onClick: handleTextClick
        },
        {
            id: 'image',
            name: 'Image',
            iconClassName: styles.imageIcon,
            onClick: handleImageClick
        }
    ];

    return (
        <div
            className={styles.toolbar}
            role="group"
            aria-label="Инструменты редактора"
        >
            {tools.map(tool => {
                const isActive = tool.id === activeTool;

                return (
                    <div
                        key={tool.id}
                        className={styles.tool}
                    >
                        <Button
                            className={`${styles.toolButton} ${
                                isActive ? styles.activeTool : ''
                            }`}
                            item={tool.iconClassName ?? ''}
                            aria-label={tool.name}
                            aria-pressed={
                                tool.id === 'image'
                                    ? undefined
                                    : isActive
                            }
                            onClick={tool.onClick}
                        />

                        <span
                            className={styles.tooltip}
                            aria-hidden="true"
                        >
                            {tool.name}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export default ToolbarModal;