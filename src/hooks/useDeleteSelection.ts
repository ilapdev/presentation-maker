import { useEffect } from 'react';

type UseDeleteSelectionProps = {
    selectedObjectId: string[];
    activeSlideIndex: number;
    onDelete: () => void;
};

export function useDeleteSelection({
    selectedObjectId,
    activeSlideIndex,
    onDelete
}: UseDeleteSelectionProps) {
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Delete' && event.key !== 'Backspace') return;

            const target = event.target;

            if (
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                (target instanceof HTMLElement && target.isContentEditable)
            ) {
                return;
            }

            if (selectedObjectId.length === 0) return;

            event.preventDefault();
            onDelete();
        }

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedObjectId, activeSlideIndex, onDelete]);
}
