import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { commentService, Comment } from '@/services/commentService';
import { MessageCircle, Reply, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface CommentSectionProps {
  blogId: string;
}

export default function CommentSection({ blogId }: CommentSectionProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    comment: ''
  });
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  useEffect(() => {
    fetchComments();
  }, [blogId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const fetchedComments = await commentService.getCommentsByBlogId(blogId);
      // Only show approved comments
      const approvedComments = fetchedComments.filter(c => c.status === 'approved');
      setComments(approvedComments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent, parentCommentId: string | null = null) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      await commentService.createComment({
        blogId,
        name: formData.name,
        email: formData.email,
        content: formData.comment,
        parentCommentId
      });
      
      toast({
        title: "Comment submitted",
        description: "Your comment is awaiting moderation and will appear shortly."
      });
      
      setFormData({ name: '', email: '', comment: '' });
      setReplyingTo(null);
      
      // Refresh comments
      fetchComments();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit comment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <div key={comment._id} className={`${isReply ? 'ml-8 md:ml-12' : ''} mb-6 p-6 bg-muted/30 rounded-lg border border-border/50`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-poppins font-semibold text-lg">{comment.name}</h4>
          <p className="text-sm text-muted-foreground">
            {format(new Date(comment.createdAt), 'MMM dd, yyyy • hh:mm a')}
          </p>
        </div>
      </div>
      <p className="text-foreground/90 mb-4 font-roboto leading-relaxed">{comment.content}</p>
      {!isReply && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
          className="text-[#25D366] hover:text-[#128C7E]"
        >
          <Reply className="w-4 h-4 mr-2" />
          Reply
        </Button>
      )}
      
      {replyingTo === comment._id && (
        <form onSubmit={(e) => handleSubmit(e, comment._id)} className="mt-4 space-y-4 p-4 bg-background/50 rounded-lg">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor={`reply-name-${comment._id}`} className="font-roboto font-semibold">Name *</Label>
              <Input
                id={`reply-name-${comment._id}`}
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-2 h-10"
              />
            </div>
            <div>
              <Label htmlFor={`reply-email-${comment._id}`} className="font-roboto font-semibold">Email *</Label>
              <Input
                id={`reply-email-${comment._id}`}
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-2 h-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor={`reply-comment-${comment._id}`} className="font-roboto font-semibold">Reply *</Label>
            <Textarea
              id={`reply-comment-${comment._id}`}
              required
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              rows={4}
              className="mt-2 resize-none"
            />
          </div>
          <div className="flex gap-2">
            <Button 
              type="submit" 
              disabled={submitting}
              className="bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white"
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Post Reply
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setReplyingTo(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4">
          {comment.replies.map(reply => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <section className="mt-16 pt-16 border-t-2 relative">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#25D366] to-[#128C7E]" />
      
      {/* Existing Comments */}
      {comments.length > 0 && (
        <div className="mb-12">
          <h3 className="text-3xl font-poppins font-bold mb-6 bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent flex items-center gap-2">
            <MessageCircle className="w-8 h-8" style={{ color: '#25D366' }} />
            Comments ({comments.length})
          </h3>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-[#25D366]" />
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map(comment => renderComment(comment))}
            </div>
          )}
        </div>
      )}
      
      {/* Comment Form */}
      <h3 className="text-3xl font-poppins font-bold mb-6 bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent">
        Leave a Comment
      </h3>
      <form onSubmit={(e) => handleSubmit(e, null)} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="name" className="font-roboto font-semibold">Name *</Label>
            <Input
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-2 h-12 border-2 focus:border-[#25D366] transition-all"
            />
          </div>
          <div>
            <Label htmlFor="email" className="font-roboto font-semibold">Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-2 h-12 border-2 focus:border-[#25D366] transition-all"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="comment" className="font-roboto font-semibold">Comment *</Label>
          <Textarea
            id="comment"
            required
            value={formData.comment}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            rows={6}
            className="mt-2 resize-none border-2 focus:border-[#25D366] transition-all"
          />
        </div>
        <Button 
          type="submit" 
          size="lg" 
          disabled={submitting}
          className="font-roboto bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-lg text-base px-8"
        >
          {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Post Comment
        </Button>
      </form>
    </section>
  );
}
