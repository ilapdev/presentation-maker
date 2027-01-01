import CommentPin from '../CommentPin/CommentPin';
import CommentPopup from '../CommentPopup/CommentPopup';

import { useComments } from './hooks/useComments';

import styles from './CommentLayer.module.css';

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
    user: currentUser
}: CommentLayerProps) {
    const {
        layerRef,
        activeTool,
        slideComments,
        movingId: movingCommentId,
        handleDragStart,
        activeComment,
        replies,
        position: draftPosition,
        text: commentText,
        setText,
        saving: isSaving,
        handleLayerClick,
        handleAddComment,
        handleAddReply,
        handleOpenComment,
        handleCloseComment,
        handleRemoveComment,
        handleResolveComment
    } = useComments(presentationId, slideId, currentUser);

    const isCommentMode = activeTool === 'comment';

    return (
        <div
            ref={layerRef}
            className={`${styles.layer} ${
                isCommentMode ? styles.commentMode : ''
            }`}
            onClick={handleLayerClick}
        >
            {slideComments.map(comment => {
                const canDrag =
                    currentUser?.id === comment.userId && !isSaving;

                return (
                    <CommentPin
                        key={comment.id}
                        x={comment.x}
                        y={comment.y}
                        authorEmail={comment.authorEmail}
                        dragging={movingCommentId === comment.id}
                        onDragStart={
                            canDrag
                                ? event => handleDragStart(event, comment)
                                : undefined
                        }
                        previewText={comment.text}
                        createdAt={comment.createdAt}
                        isActive={activeComment?.id === comment.id}
                        onClick={() => handleOpenComment(comment.id)}
                    />
                );
            })}

            {draftPosition && currentUser && (
                <>
                    <CommentPin
                        x={draftPosition.x}
                        y={draftPosition.y}
                        authorEmail={currentUser.email}
                        isDraft
                        onClick={handleCloseComment}
                    />

                    <CommentPopup
                        x={draftPosition.x}
                        y={draftPosition.y}
                        text={commentText}
                        saving={isSaving}
                        onTextChange={setText}
                        onSubmit={handleAddComment}
                        onClose={handleCloseComment}
                        onRemove={() => {}}
                        onResolve={() => {}}
                    />
                </>
            )}

            {activeComment && !draftPosition && (
                <CommentPopup
                    key={activeComment.id}
                    x={activeComment.x}
                    y={activeComment.y}
                    text={commentText}
                    comment={activeComment}
                    replies={replies}
                    authorEmail={currentUser?.email}
                    currentUserId={currentUser?.id}
                    saving={isSaving}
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