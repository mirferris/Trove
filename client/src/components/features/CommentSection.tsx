import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Trash2 } from 'lucide-react';
import { productsApi } from '../../api';
import type { Comment } from '../../types';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface CommentSectionProps {
  userProductId: string;
}

export default function CommentSection({ userProductId }: CommentSectionProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: ['comments', userProductId],
    queryFn: () => productsApi.getComments(userProductId).then((r) => r.data),
  });

  const addComment = useMutation({
    mutationFn: (data: { content: string; parentId?: string }) =>
      productsApi.addComment(userProductId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', userProductId] });
      queryClient.invalidateQueries({ queryKey: ['userProducts'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      setText('');
      setReplyTo(null);
    },
    onError: () => toast.error('Failed to post comment'),
  });

  const deleteComment = useMutation({
    mutationFn: (commentId: string) => productsApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', userProductId] });
    },
    onError: () => toast.error('Failed to delete comment'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment.mutate({ content: text.trim(), parentId: replyTo ?? undefined });
  };

  return (
    <div className="p-4 space-y-3">
      {isLoading ? (
        <div className="flex justify-center py-2"><Spinner size="sm" /></div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-1">No comments yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={user?.id}
              onReply={(id) => setReplyTo(id)}
              onDelete={(id) => deleteComment.mutate(id)}
            />
          ))}
        </div>
      )}

      {user && (
        <form onSubmit={handleSubmit} className="flex gap-2 items-start pt-1">
          <Avatar src={user.avatarUrl} name={user.displayName} size="sm" />
          <div className="flex-1 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={replyTo ? 'Write a reply...' : 'Add a comment...'}
              className="input text-sm py-2"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={!text.trim() || addComment.isPending}
              className="btn-primary px-3 py-2 flex-shrink-0"
            >
              <Send size={14} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function CommentItem({
  comment,
  currentUserId,
  onReply,
  onDelete,
}: {
  comment: Comment;
  currentUserId?: string;
  onReply: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 group">
      <Avatar src={comment.user.avatarUrl} name={comment.user.displayName} size="sm" />
      <div className="flex-1 min-w-0">
        <div className="bg-gray-50 rounded-xl px-3 py-2">
          <span className="font-semibold text-xs text-gray-900">{comment.user.displayName} </span>
          <span className="text-sm text-gray-700">{comment.content}</span>
        </div>
        <div className="flex items-center gap-3 mt-1 px-1">
          <span className="text-xs text-gray-400">
            {new Date(comment.createdAt).toLocaleDateString()}
          </span>
          <button
            onClick={() => onReply(comment.id)}
            className="text-xs text-gray-400 hover:text-haze-600 transition-colors"
          >
            Reply
          </button>
          {currentUserId === comment.userId && (
            <button
              onClick={() => onDelete(comment.id)}
              className="text-xs text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-1"
            >
              <Trash2 size={10} />
            </button>
          )}
        </div>

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2 pl-2 border-l-2 border-gray-100">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                currentUserId={currentUserId}
                onReply={onReply}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
