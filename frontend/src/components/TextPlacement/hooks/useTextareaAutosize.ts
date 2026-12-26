import { useCallback } from 'react';

export function useTextareaAutosize(minHeight: number) {
    return useCallback((element: HTMLTextAreaElement) => {
        element.style.height = `${minHeight}px`;
        element.style.height = `${element.scrollHeight}px`;
    }, [minHeight]);
}