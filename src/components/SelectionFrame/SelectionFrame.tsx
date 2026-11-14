import styles from './SelectionFrame.module.css';

type SelectionFrameProps = {
    x: number;
    y: number;
    width: number;
    height: number;
    onResizeMouseDown?: (event: React.MouseEvent<HTMLDivElement>) => void;
};

function SelectionFrame({
    x,
    y,
    width,
    height,
    onResizeMouseDown
}: SelectionFrameProps) {
    return (
        <div
            data-selection-frame
            className={styles.selectionFrame}
            style={{
                left: `${x}px`,
                top: `${y}px`,
                width: `${width}px`,
                height: `${height}px`
            }}
        >
            <div
                className={styles.resizeHandle}
                onMouseDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onResizeMouseDown?.(event);
                }}
            />
        </div>
    );
}

export default SelectionFrame;
