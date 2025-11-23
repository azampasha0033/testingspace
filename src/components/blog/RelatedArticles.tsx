import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { useBlogs } from '@/hooks/useBlogs';

interface RelatedArticlesProps {
  currentSlug: string;
  categories: string[];
}

export default function RelatedArticles({ currentSlug, categories }: RelatedArticlesProps) {
  const { blogs } = useBlogs();

  // Get published blogs excluding current one
  const relatedBlogs = blogs
    .filter(blog => 
      blog.status === 'published' && 
      blog.slug !== currentSlug &&
      blog.categories.some(cat => categories.includes(cat))
    )
    .slice(0, 4);

  if (relatedBlogs.length === 0) return null;

  return (
    <section className="mt-16 pt-16 border-t-2 relative">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#25D366] to-[#128C7E]" />
      <h3 className="text-3xl font-poppins font-bold mb-8 bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent">Related Articles</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {relatedBlogs.map((blog) => (
          <Link key={blog._id} to={`/blog/${blog.slug}`}>
            <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group border-0 shadow-lg">
              {blog.thumbnail && (
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={blog.thumbnail} 
                    alt={blog.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardContent className="p-5">
                <h4 className="font-poppins font-bold text-base line-clamp-2 group-hover:text-[#25D366] transition-colors">
                  {blog.title}
                </h4>
                <p className="text-sm text-muted-foreground mt-2 font-roboto font-medium">
                  {new Date(blog.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
