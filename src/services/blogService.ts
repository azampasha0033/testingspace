import { API_CONFIG } from '@/config/api';

export interface BlogMeta {
  key: string;
  value: any;
}

export interface BlogSEO {
  title: string;
  description: string;
  keywords: string[];
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  categories: string[];
  tags: string[];
  status: 'draft' | 'published';
  seoTitle: string;
  seoDescription?: string;
  seoKeywords?: string[];
  meta?: BlogMeta[];
  authorId: string;
  authorName?: string;
  authorUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateBlogPayload {
  title: string;
  content: string;
  excerpt: string;
  authorId: string;
  authorName?: string;
  authorUrl?: string;
  thumbnail: string;
  categories: string[];
  tags: string[];
  status?: 'draft' | 'published';
  seo: BlogSEO;
  meta?: BlogMeta[];
}

export interface UpdateBlogPayload {
  title?: string;
  content?: string;
  excerpt?: string;
  authorName?: string;
  authorUrl?: string;
  thumbnail?: string;
  categories?: string[];
  tags?: string[];
  status?: 'draft' | 'published';
  seo?: BlogSEO;
  meta?: BlogMeta[];
}

const getAuthHeaders = () => {
  const jwt = localStorage.getItem('jwt');
  return {
    ...API_CONFIG.COMMON_HEADERS,
    Authorization: `Bearer ${jwt}`,
  };
};

export const blogService = {
  async getAllBlogs(): Promise<Blog[]> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogs`, {
      method: 'GET',
      headers: API_CONFIG.COMMON_HEADERS,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch blogs');
    }

    return data.blogs || [];
  },

  async getBlogBySlug(slug: string): Promise<Blog> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${slug}`, {
      method: 'GET',
      headers: API_CONFIG.COMMON_HEADERS,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch blog');
    }

    return data.blog;
  },

  async createBlog(payload: CreateBlogPayload): Promise<Blog> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogs`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to create blog');
    }

    return data.blog;
  },

  async updateBlog(id: string, payload: UpdateBlogPayload): Promise<Blog> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to update blog');
    }

    return data.blog;
  },

  async deleteBlog(id: string): Promise<void> {
    const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete blog');
    }
  },
};
