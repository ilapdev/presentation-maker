export type SlideComment = {
    id: string;
    presentationId: string;
    slideId: string;
    userId: string;
    authorEmail: string;
    text: string;
    x: number;
    y: number;
    createdAt: string;
    resolved: boolean;
    parentId: string | null;
};