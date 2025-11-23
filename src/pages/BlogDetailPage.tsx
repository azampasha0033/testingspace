import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBlogBySlug } from '@/hooks/useBlogs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Clock, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';
import SocialShareBar from '@/components/blog/SocialShareBar';
import RelatedArticles from '@/components/blog/RelatedArticles';
import CommentSection from '@/components/blog/CommentSection';
import { useToast } from '@/hooks/use-toast';

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: blog, isLoading, error } = useBlogBySlug(slug || '');
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-roboto">
        <p className="text-muted-foreground">Loading blog...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex items-center justify-center font-roboto">
        <div className="text-center">
          <h2 className="text-2xl font-bold font-poppins mb-4">Blog Not Found</h2>
          <Link to="/blog">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const articleUrl = `https://www.chatasbot.com/blog/${blog.slug}`;
  const readingTime = blog.meta?.find(m => m.key === 'reading_time')?.value || '5 min';
  
  // Ensure absolute URL for og:image
  const getAbsoluteImageUrl = (url: string | undefined) => {
    if (!url) return 'https://www.chatasbot.com/og-default.jpg';
    if (url.startsWith('http')) return url;
    return `https://www.chatasbot.com${url}`;
  };

  const ogImageUrl = getAbsoluteImageUrl(blog.thumbnail);

  // JSON-LD Structured Data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": blog.seoTitle || blog.title,
    "description": blog.seoDescription || blog.excerpt,
    "image": ogImageUrl,
    "author": {
      "@type": "Person",
      "name": blog.authorName || "Muhammad Hamza Saleemi",
      "url": blog.authorUrl || "https://www.facebook.com/M.MuhammadHamzaSaleemi/"
    },
    "publisher": {
      "@type": "Organization",
      "name": "ChatasBot",
      "logo": {
        "@type": "ImageObject",
        "url": "https://chatasbot.com/assets/chatasbot-logo.png"
      },
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+44 7877 180793",
          "contactType": "Customer Support",
          "areaServed": "Worldwide",
          "availableLanguage": ["English"]
        }
      ],
      "sameAs": [
        "https://www.facebook.com/ChatasBot",
        "https://www.linkedin.com/company/chatasbot",
        "https://www.instagram.com/chatasbot",
        "https://x.com/ChatasBot",
        "https://wa.me/447877180793"
      ]
    },
    "datePublished": blog.createdAt,
    "dateModified": blog.updatedAt || blog.createdAt,
    "url": articleUrl,
    "keywords": blog.seoKeywords?.join(', ') || blog.tags?.join(', '),
    "articleSection": blog.categories.join(', '),
    "wordCount": blog.content ? blog.content.split(' ').length : 0
  };

  const shareOnMobile = (platform: string) => {
    const encodedUrl = encodeURIComponent(articleUrl);
    const encodedTitle = encodeURIComponent(blog.title);
    
    let shareUrl = '';
    switch(platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
        break;
    }
    
    if (shareUrl) window.open(shareUrl, '_blank');
  };

  return (
    <>
      <Helmet>
        <title>{blog.seoTitle || blog.title}</title>
        <meta name="description" content={blog.seoDescription || blog.excerpt} />
        {blog.seoKeywords && blog.seoKeywords.length > 0 && (
          <meta name="keywords" content={blog.seoKeywords.join(', ')} />
        )}
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={articleUrl} />
        <meta property="og:title" content={blog.seoTitle || blog.title} />
        <meta property="og:description" content={blog.seoDescription || blog.excerpt} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:image:secure_url" content={ogImageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={blog.title} />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:locale" content="en_US" />
        
        {/* Article specific tags */}
        <meta property="article:published_time" content={blog.createdAt} />
        {blog.updatedAt && <meta property="article:modified_time" content={blog.updatedAt} />}
        <meta property="article:author" content="ChatasBot Team" />
        {blog.categories.map((cat, idx) => (
          <meta key={idx} property="article:section" content={cat} />
        ))}
        {blog.tags?.map((tag, idx) => (
          <meta key={idx} property="article:tag" content={tag} />
        ))}
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:creator" content="@chatasbot" />
        <meta name="twitter:title" content={blog.seoTitle || blog.title} />
        <meta name="twitter:description" content={blog.seoDescription || blog.excerpt} />
        <meta name="twitter:image" content={ogImageUrl} />
        <meta name="twitter:image:alt" content={blog.title} />
        
        <link rel="canonical" href={articleUrl} />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background font-roboto">
        {/* Shared Header with Promo Banner */}
        <SharedHeader />

        {/* Sticky Social Share Bar */}
        <SocialShareBar url={articleUrl} title={blog.title} />

        {/* Blog Content */}
        <article className="py-8 md:py-12 px-4">
          <div className="container mx-auto max-w-4xl">
            <Link to="/blog">
              <Button className="mb-6 md:mb-8 font-roboto bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#25D366] text-white shadow-lg">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>

            {/* Featured Image */}
            {blog.thumbnail && (
              <div className="aspect-video md:aspect-[21/9] overflow-hidden rounded-xl md:rounded-2xl mb-6 md:mb-12 shadow-xl">
                <img 
                  src={blog.thumbnail} 
                  alt={blog.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap gap-2 mb-6">
              {blog.categories.map((cat, idx) => (
                <Badge key={idx} className="font-roboto bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white border-0 text-base px-4 py-1">
                  {cat}
                </Badge>
              ))}
            </div>

            {/* Title */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold font-poppins mb-6 md:mb-8 leading-tight bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent">
              {blog.title}
            </h1>
            
            {/* Author & Meta */}
            <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8 pb-6 md:pb-8 border-b-2 relative">
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#25D366] to-[#128C7E]" />
              <Avatar className="h-10 w-10 md:h-14 md:w-14 ring-2 md:ring-4 ring-[#25D366] ring-offset-2">
                <AvatarFallback className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white font-poppins text-sm md:text-lg">
                  CB
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-bold font-poppins text-base md:text-lg">ChatasBot Team</p>
                <div className="flex items-center gap-2 md:gap-3 text-xs md:text-sm text-muted-foreground font-roboto font-medium flex-wrap">
                  <span className="whitespace-nowrap">
                    {new Date(blog.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <Clock className="h-3 w-3" />
                    {readingTime} read
                  </span>
                </div>
              </div>
              
              {/* Mobile Share Buttons */}
              <div className="flex lg:hidden gap-1.5 md:gap-2">
                <Button
                  className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white h-8 w-8 md:h-10 md:w-10"
                  size="icon"
                  onClick={() => shareOnMobile('facebook')}
                  title="Share on Facebook"
                >
                  <Facebook className="h-3 w-3 md:h-4 md:w-4" />
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white h-8 w-8 md:h-10 md:w-10"
                  size="icon"
                  onClick={() => shareOnMobile('twitter')}
                  title="Share on Twitter"
                >
                  <Twitter className="h-3 w-3 md:h-4 md:w-4" />
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white h-8 w-8 md:h-10 md:w-10"
                  size="icon"
                  onClick={() => shareOnMobile('linkedin')}
                  title="Share on LinkedIn"
                >
                  <Linkedin className="h-3 w-3 md:h-4 md:w-4" />
                </Button>
                <Button
                  className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white h-8 w-8 md:h-10 md:w-10"
                  size="icon"
                  onClick={() => shareOnMobile('whatsapp')}
                  title="Share on WhatsApp"
                >
                  <Share2 className="h-3 w-3 md:h-4 md:w-4" />
                </Button>
              </div>
            </div>

            {/* Excerpt */}
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground mb-8 md:mb-12 pb-6 md:pb-8 border-b font-roboto leading-relaxed italic">
              {blog.excerpt}
            </p>

            {/* Content - Medium-style typography with green gradient accents */}
            <div 
              className="prose prose-base md:prose-lg dark:prose-invert max-w-none
                prose-headings:font-poppins prose-headings:font-bold
                [&>h2]:bg-gradient-to-r [&>h2]:from-[#25D366] [&>h2]:to-[#128C7E] [&>h2]:bg-clip-text [&>h2]:text-transparent prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-8 md:prose-h2:mt-12 prose-h2:mb-4 md:prose-h2:mb-6
                prose-h3:text-xl md:prose-h3:text-2xl prose-h3:mt-6 md:prose-h3:mt-8 prose-h3:mb-3 md:prose-h3:mb-4
                prose-p:font-roboto prose-p:text-base md:prose-p:text-lg prose-p:leading-[1.8] prose-p:mb-4 md:prose-p:mb-6
                [&_p]:whitespace-pre-wrap [&_p:empty]:block [&_p:empty]:h-6
                [&_a]:bg-gradient-to-r [&_a]:from-[#25D366] [&_a]:to-[#128C7E] [&_a]:bg-clip-text [&_a]:text-transparent [&_a]:no-underline hover:[&_a]:underline [&_a]:font-semibold
                prose-blockquote:border-l-4 prose-blockquote:bg-gradient-to-r prose-blockquote:from-[#25D366]/10 prose-blockquote:to-[#128C7E]/10 prose-blockquote:py-3 md:prose-blockquote:py-4 prose-blockquote:px-4 md:prose-blockquote:px-6 prose-blockquote:my-6 md:prose-blockquote:my-8 prose-blockquote:italic [&>blockquote]:border-l-[#25D366]
                prose-img:rounded-lg md:prose-img:rounded-xl prose-img:shadow-xl md:prose-img:shadow-2xl prose-img:my-6 md:prose-img:my-8
                prose-ul:my-4 md:prose-ul:my-6 prose-li:my-1 md:prose-li:my-2
                [&>strong]:bg-gradient-to-r [&>strong]:from-[#25D366] [&>strong]:to-[#128C7E] [&>strong]:bg-clip-text [&>strong]:text-transparent prose-strong:font-semibold"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t">
                <h3 className="text-sm font-semibold font-poppins mb-3">Tags:</h3>
                <div className="flex flex-wrap gap-2">
                  {blog.tags.map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="font-roboto text-xs md:text-sm">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Related Articles */}
            <RelatedArticles currentSlug={blog.slug} categories={blog.categories} />

            {/* Comment Section */}
            <CommentSection blogId={blog._id} />
          </div>
        </article>

        {/* Footer */}
        <SharedFooter />
      </div>
    </>
  );
}
