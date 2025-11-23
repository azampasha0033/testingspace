import { API_CONFIG } from '@/config/api';

export interface Comment {
  _id: string;
  blogId: string;
  name: string;
  email: string;
  content: string;
  parentCommentId?: string | null;
  status: 'pending' | 'approved' | 'spam';
  createdAt: string;
  updatedAt: string;
  replies?: Comment[];
}

export interface CreateCommentDto {
  blogId: string;
  name: string;
  email: string;
  content: string;
  parentCommentId?: string | null;
}

export interface UpdateCommentDto {
  status?: 'pending' | 'approved' | 'spam';
  content?: string;
}

const getHeaders = () => ({
  ...API_CONFIG.COMMON_HEADERS,
});

export const commentService = {
  // Create a new comment
  async createComment(data: CreateCommentDto): Promise<Comment> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create comment');
    }

    const result = await response.json();
    return result.comment;
  },

  // Get all comments for a blog post
  async getCommentsByBlogId(blogId: string): Promise<Comment[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments/${blogId}`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch comments');
    }

    const result = await response.json();
    return result.comments || [];
  },

  // Get replies for a specific comment
  async getRepliesByCommentId(commentId: string): Promise<Comment[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments/replies/${commentId}`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch replies');
    }

    const result = await response.json();
    return result.replies || [];
  },

  // Update comment status
  async updateCommentStatus(commentId: string, status: 'pending' | 'approved' | 'spam'): Promise<Comment> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments/update-status/${commentId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error('Failed to update comment');
    }

    const result = await response.json();
    return result.comment;
  },

  // Update comment content (owner only)
  async updateCommentContent(commentId: string, content: string): Promise<Comment> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments/update-content/${commentId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      throw new Error('Failed to update comment content');
    }

    const result = await response.json();
    return result.comment;
  },

  // Delete a comment
  async deleteComment(commentId: string): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogcomments/${commentId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete comment');
    }
  },
};
