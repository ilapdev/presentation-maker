import styles from './ToolbarModal.module.css';
import Button from '../Button/Button';
import { useState } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { addTextObject } from '../../store/slices/presentationSlice';

type ToolbarModalProps = {
    onAddImage: () => void;
    onSavePdf: () => void;
    onLogout: () => void;
};

function ToolbarModal({
    onAddImage,
    onSavePdf,
    onLogout
}: ToolbarModalProps) {
    const dispatch = useAppDispatch();

    const [activeIndex, setActiveIndex] = useState(0);
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    function addTextToCurrentSlide() {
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

    const tools = [
        {
            name: 'Move',
            shortcut: '',
            item: styles.Move,
            onClick: () => setActiveIndex(0)
        },
        {
            name: 'Comment',
            shortcut: '',
            item: styles.Comment,
            onClick: () => setActiveIndex(1)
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
            onClick: onAddImage
        },
        {
            name: 'Logout',
            shortcut: '',
            item: styles.Logout,
            onClick: onLogout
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