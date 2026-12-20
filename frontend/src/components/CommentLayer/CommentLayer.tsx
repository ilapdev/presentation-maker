import styles from './CommentLayer.module.css';
import CommentPin from '../CommentPin/CommentPin';
import CommentPopup from '../CommentPopup/CommentPopup';
import { useComments } from './hooks/useComments';

type CommentLayerProps = {
    presentationId: string;
    slideId: string;
    user: {
        id: string;
        email: string;
    } | null;
};

function CommentLayer({
    presentationId,
    slideId,
    user
}: CommentLayerProps) {
    const {
        layerRef,
        activeTool,
        slideComments,
        movingId,
        handleDragStart,
        activeComment,
        replies,
        position,
        text,
        setText,
        saving,
        handleLayerClick,
        handleAddComment,
        handleAddReply,
        handleOpenComment,
        handleCloseComment,
        handleRemoveComment,
        handleResolveComment
    } = useComments(presentationId, slideId, user);

    return (
        <div
            ref={layerRef}
            className={`${styles.layer} ${activeTool === 'comment' ? styles.commentMode : ''}`}
            onClick={handleLayerClick}
        >
            {slideComments.map(comment => (
                <CommentPin
                    key={comment.id}
                    x={comment.x}
                    y={comment.y}
                    authorEmail={comment.authorEmail}
                    dragging={movingId === comment.id}
                    onDragStart={user?.id === comment.userId && !saving
                        ? event => handleDragStart(event, comment)
                        : undefined}
                    previewText={comment.text}
                    createdAt={comment.createdAt}
                    isActive={activeComment?.id === comment.id}
                    onClick={() => handleOpenComment(comment.id)}
                />
            ))}

            {position && user && (
                <>
                    <CommentPin
                        x={position.x}
                        y={position.y}
                        authorEmail={user.email}
                        isDraft
                        onClick={handleCloseComment}
                    />

                    <CommentPopup
                        x={position.x}
                        y={position.y}
                        text={text}
                        saving={saving}
                        onTextChange={setText}
                        onSubmit={handleAddComment}
                        onClose={handleCloseComment}
                        onRemove={() => {}}
                        onResolve={() => {}}
                    />
                </>
            )}

            {activeComment && !position && (
                <CommentPopup
                    key={activeComment.id}
                    x={activeComment.x}
                    y={activeComment.y}
                    text={text}
                    comment={activeComment}
                    replies={replies}
                    authorEmail={user?.email}
                    currentUserId={user?.id}
                    saving={saving}
                    onTextChange={setText}
                    onSubmit={handleAddReply}
                    onClose={handleCloseComment}
                    onRemove={handleRemoveComment}
                    onResolve={() =>
                        handleResolveComment(activeComment.id)
                    }
                />
            )}
        </div>
    );
}

export default CommentLayer;
