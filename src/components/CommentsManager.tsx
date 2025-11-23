import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { commentService, Comment } from "@/services/commentService";
import { useToast } from "@/hooks/use-toast";
import { API_CONFIG } from "@/config/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Trash2,
  CheckCircle,
  XCircle,
  MessageSquare,
  ExternalLink,
  Edit,
  Save,
  X as XIcon,
} from "lucide-react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const CommentsManager = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState<string>("");

  useEffect(() => {
    fetchAllComments();
  }, []);

  const fetchAllComments = async () => {
    try {
      setLoading(true);
      // Fetch comments for all blogs (you might need to update the API to support this)
      // For now, we'll need to fetch blog IDs first
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs`, {
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });

      const data = await response.json();
      const blogs = data.blogs || [];

      // Fetch comments for each blog
      const allComments: Comment[] = [];
      for (const blog of blogs) {
        try {
          const blogComments = await commentService.getCommentsByBlogId(blog._id);
          allComments.push(...blogComments);
        } catch (err) {
          console.error(`Error fetching comments for blog ${blog._id}:`, err);
        }
      }

      // Sort by creation date (newest first)
      allComments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setComments(allComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      toast({
        title: "Error",
        description: "Failed to load comments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (commentId: string, status: "approved" | "pending" | "spam") => {
    try {
      setProcessingId(commentId);
      await commentService.updateCommentStatus(commentId, status);

      // Update local state
      setComments((prevComments) =>
        prevComments.map((comment) => (comment._id === commentId ? { ...comment, status } : comment)),
      );

      toast({
        title: "Success",
        description: `Comment ${status === "approved" ? "approved" : status === "spam" ? "marked as spam" : "set to pending"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update comment status",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async () => {
    if (!commentToDelete) return;

    try {
      setProcessingId(commentToDelete);
      await commentService.deleteComment(commentToDelete);

      // Remove from local state
      setComments((prevComments) => prevComments.filter((c) => c._id !== commentToDelete));

      toast({
        title: "Success",
        description: "Comment deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
      setDeleteDialogOpen(false);
      setCommentToDelete(null);
    }
  };

  const handleStartEdit = (comment: Comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editContent.trim()) {
      toast({
        title: "Error",
        description: "Comment content cannot be empty",
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessingId(commentId);
      const updatedComment = await commentService.updateCommentContent(commentId, editContent);

      // Update local state
      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment._id === commentId ? { ...comment, content: updatedComment.content } : comment,
        ),
      );

      toast({
        title: "Success",
        description: "Comment updated successfully",
      });

      setEditingId(null);
      setEditContent("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update comment",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Approved</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
      case "spam":
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Spam</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Comments Management</h2>
          <p className="text-muted-foreground">Manage and moderate blog comments</p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {comments.length} Total
        </Badge>
      </div>

      {comments.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Comments Yet</h3>
              <p className="text-muted-foreground">Comments from your blog posts will appear here</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {comments.map((comment) => (
            <Card key={comment._id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{comment.name}</CardTitle>
                      {getStatusBadge(comment.status)}
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <span>{comment.email}</span>
                      <span>•</span>
                      <span>{format(new Date(comment.createdAt), "MMM dd, yyyy • hh:mm a")}</span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {editingId === comment._id ? (
                  <div className="space-y-4">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                      className="resize-none"
                      placeholder="Edit comment content..."
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleSaveEdit(comment._id)}
                        disabled={processingId === comment._id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {processingId === comment._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancelEdit}
                        disabled={processingId === comment._id}
                      >
                        <XIcon className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-foreground/90 leading-relaxed">{comment.content}</p>

                    {comment.parentCommentId && (
                      <Badge variant="outline" className="gap-1">
                        Reply to another comment
                      </Badge>
                    )}
                  </>
                )}

                <div className="flex items-center gap-2 pt-4 border-t">
                  {editingId !== comment._id && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStartEdit(comment)}
                        disabled={processingId === comment._id}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>

                      {comment.status !== "approved" && (
                        <Button
                          size="sm"
                          variant="default"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleUpdateStatus(comment._id, "approved")}
                          disabled={processingId === comment._id}
                        >
                          {processingId === comment._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </>
                          )}
                        </Button>
                      )}

                      {comment.status !== "spam" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(comment._id, "spam")}
                          disabled={processingId === comment._id}
                        >
                          {processingId === comment._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 mr-2" />
                              Mark as Spam
                            </>
                          )}
                        </Button>
                      )}

                      {comment.status !== "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(comment._id, "pending")}
                          disabled={processingId === comment._id}
                        >
                          Set to Pending
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setCommentToDelete(comment._id);
                          setDeleteDialogOpen(true);
                        }}
                        disabled={processingId === comment._id}
                        className="ml-auto"
                      >
                        {processingId === comment._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </>
                        )}
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the comment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
