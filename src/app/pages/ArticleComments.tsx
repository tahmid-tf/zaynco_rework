import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, MessageSquare } from 'lucide-react';
import { Turnstile } from '../components/Turnstile';

type Comment = {
  id: string;
  parentId?: string | null;
  authorName: string;
  commentText: string;
  createdAt: string;
  isAdminReply?: boolean;
};

export function ArticleComments({ articleId }: { articleId: string }) {
  const endpoint = `/api/comments/public/${articleId}`;
  const [comments, setComments] = useState<Comment[]>([]);
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const [siteKey, setSiteKey] = useState('');
  const [token, setToken] = useState('');
  const [widgetAttempt, setWidgetAttempt] = useState(0);
  const messageField = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    fetch(endpoint, { signal })
      .then((response) => response.json())
      .then((data) => {
        if (!signal.aborted && Array.isArray(data)) setComments(data);
      })
      .catch((error) => {
        if (!signal.aborted) console.error(error);
      });

    fetch('/api/settings', { signal })
      .then((response) => response.json())
      .then((data) => {
        if (
          !signal.aborted &&
          (data.turnstileEnabled === '1' || data.turnstileEnabled === 'true')
        ) {
          setSiteKey(data.turnstileSiteKey || import.meta.env.VITE_TURNSTILE_SITE_KEY || '');
        }
      })
      .catch((error) => {
        if (!signal.aborted) console.error(error);
      });

    return () => controller.abort();
  }, [endpoint]);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSubmitting(true);
    setFeedback(undefined);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: fields.get('authorName'),
          authorEmail: fields.get('authorEmail'),
          commentText: fields.get('commentText'),
          parentId: replyTo?.id ?? null,
          turnstileToken: token,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit comment.');
      setFeedback({ text: data.msg || 'Comment submitted.', error: false });
      if (messageField.current) messageField.current.value = '';
      setReplyTo(null);

      if (data.success && data.status === 'approved') {
        void fetch(endpoint)
          .then((result) => result.json())
          .then((updated) => {
            if (Array.isArray(updated)) setComments(updated);
          })
          .catch(console.error);
      }
    } catch (error) {
      setFeedback({
        text: error instanceof Error ? error.message : 'Failed to submit comment.',
        error: true,
      });
    } finally {
      setSubmitting(false);
      if (siteKey) {
        setToken('');
        setWidgetAttempt((attempt) => attempt + 1);
      }
    }
  }

  const rootComments = comments.filter((comment) => !comment.parentId);

  return (
    <details
      className="reader-comments home-rounded"
      onToggle={(event) => {
        if (event.currentTarget.open) setHasOpened(true);
      }}
    >
      <summary>
        <MessageSquare size={20} aria-hidden="true" />
        <span>Comments ({comments.length})</span>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div className="reader-comments-body">
        {rootComments.length === 0 ? (
          <p className="reader-comment-meta">
            No comments yet. Be the first to share your thoughts!
          </p>
        ) : (
          <ul className="reader-comment-list" role="list">
            {rootComments.map((comment) => {
              const replies = comments.filter((reply) => reply.parentId === comment.id);
              return (
                <li key={comment.id}>
                  <CommentEntry
                    comment={comment}
                    onReply={() => {
                      setReplyTo(comment);
                      messageField.current?.focus();
                    }}
                  />
                  {replies.length > 0 && (
                    <ul className="reader-comment-replies" role="list">
                      {replies.map((reply) => (
                        <li key={reply.id}>
                          <CommentEntry comment={reply} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <form className="reader-comment-form" onSubmit={submitComment}>
          <h2>{replyTo ? 'Reply to Comment' : 'Leave a Comment'}</h2>
          {replyTo && (
            <div className="reader-reply-to">
              <p>Replying to {replyTo.authorName}</p>
              <button type="button" className="home-text-link" onClick={() => setReplyTo(null)}>
                Cancel
              </button>
            </div>
          )}
          <div className="reader-comment-fields">
            <label>
              Name
              <input name="authorName" autoComplete="name" placeholder="Your name" required />
            </label>
            <label>
              Email
              <input
                name="authorEmail"
                type="email"
                autoComplete="email"
                placeholder="name@email.com"
                required
              />
            </label>
          </div>
          <label>
            Comment
            <textarea
              name="commentText"
              ref={messageField}
              placeholder="Type your comment..."
              required
              rows={4}
            />
          </label>
          {siteKey && hasOpened && (
            <Turnstile
              key={widgetAttempt}
              siteKey={siteKey}
              onToken={setToken}
              theme="light"
              size="compact"
            />
          )}
          {feedback && (
            <p
              role={feedback.error ? 'alert' : 'status'}
              className={feedback.error ? 'home-form-error' : undefined}
            >
              {feedback.text}
            </p>
          )}
          <button
            type="submit"
            className="home-button home-button-accent"
            disabled={submitting || (!!siteKey && !token)}
          >
            {submitting ? 'Submitting...' : 'Post Comment'}
          </button>
        </form>
      </div>
    </details>
  );
}

function CommentEntry({ comment, onReply }: { comment: Comment; onReply?: () => void }) {
  return (
    <div className="reader-comment-entry">
      <div className="reader-comment-header">
        <div>
          <strong>{comment.authorName}</strong>
          {comment.isAdminReply && <span className="reader-staff">Staff</span>}
          <time className="reader-comment-meta" dateTime={comment.createdAt}>
            {new Date(comment.createdAt).toLocaleDateString()}
          </time>
        </div>
        {onReply && (
          <button type="button" className="home-text-link" onClick={onReply}>
            Reply
          </button>
        )}
      </div>
      <p>{comment.commentText}</p>
    </div>
  );
}
