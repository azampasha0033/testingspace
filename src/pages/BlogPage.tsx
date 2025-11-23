import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBlogs } from '@/hooks/useBlogs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Search } from 'lucide-react';
import { SharedHeader } from '@/components/SharedHeader';
import { SharedFooter } from '@/components/SharedFooter';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const POSTS_PER_PAGE = 8;

export default function BlogPage() {
  const { blogs, isLoading } = useBlogs();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const publishedBlogs = blogs.filter(blog => blog.status === 'published');
  
  // Filter blogs based on search
  const filteredBlogs = publishedBlogs.filter(blog =>
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredBlogs.length / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const endIndex = startIndex + POSTS_PER_PAGE;
  const currentBlogs = filteredBlogs.slice(startIndex, endIndex);

  // JSON-LD Schema for Blog List
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "ChatasBot Blog",
    "description": "Expert insights on WhatsApp automation, business messaging, and customer engagement",
    "url": "https://www.chatasbot.com/blog",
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
    "blogPost": publishedBlogs.map(blog => ({
      "@type": "BlogPosting",
      "headline": blog.title,
      "description": blog.excerpt,
      "image": blog.thumbnail,
      "datePublished": blog.createdAt,
      "url": `https://www.chatasbot.com/blog/${blog.slug}`,
      "author": {
        "@type": "Organization",
        "name": "ChatasBot"
      }
    }))
  };

  // Breadcrumb Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.chatasbot.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://chatasbot.com/blog"
      }
    ]
  };

  return (
    <>
      <Helmet>
        <title>Blog - ChatasBot | WhatsApp Automation Insights</title>
        <meta name="description" content="Discover expert tips, guides, and insights on WhatsApp automation, business messaging, and customer engagement strategies." />
        <meta name="keywords" content="WhatsApp automation, business messaging, customer engagement, chatbot tips, WhatsApp marketing" />
        <link rel="canonical" href="https://chatasbot.com/blog" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="ChatasBot" />
        <meta property="og:title" content="Blog - ChatasBot | WhatsApp Automation Insights" />
        <meta property="og:description" content="Expert insights on WhatsApp automation, business messaging, and customer engagement" />
        <meta property="og:url" content="https://www.chatasbot.com/blog" />
        <meta property="og:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@chatasbot" />
        <meta name="twitter:title" content="Blog - ChatasBot" />
        <meta name="twitter:description" content="Expert insights on WhatsApp automation, business messaging, and customer engagement" />
        <meta name="twitter:image" content="https://chatasbot.com/assets/chatasbot-logo.png" />
        
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background font-roboto">
        {/* Shared Header with Promo Banner */}
        <SharedHeader />

        {/* Hero Section */}
        <section className="relative py-24 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#25D366]/5 via-white to-[#128C7E]/5" />
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -right-10 w-96 h-96 bg-[#25D366]/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-[#128C7E]/10 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>
          <div className="container mx-auto max-w-4xl text-center relative z-10">
            <h1 className="text-5xl md:text-7xl font-bold font-poppins mb-6 animate-fade-in">
              <span className="bg-gradient-to-r from-[#25D366] to-[#128C7E] bg-clip-text text-transparent">
                Latest Articles
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-700 mb-10 font-roboto animate-fade-in font-medium" style={{ animationDelay: '0.1s' }}>
              In-depth articles on WhatsApp automation, business messaging, and customer engagement
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="search"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-12 h-16 text-lg rounded-full shadow-xl border-2 hover:border-[#25D366] focus:border-[#25D366] transition-all bg-white"
              />
            </div>
          </div>
        </section>

        {/* Blog Grid */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-7xl">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground font-roboto">Loading blogs...</p>
              </div>
            ) : currentBlogs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground font-roboto">
                  {searchQuery ? 'No articles found matching your search.' : 'No blogs published yet. Check back soon!'}
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {currentBlogs.map((blog, index) => (
                    <Link 
                      key={blog._id}
                      to={`/blog/${blog.slug}`}
                      className="block animate-fade-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-xl border-0 shadow-lg h-full">
                        {blog.thumbnail && (
                          <div className="aspect-[16/9] overflow-hidden bg-muted">
                            <img 
                              src={blog.thumbnail} 
                              alt={blog.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <CardContent className="p-4 md:p-6">
                          <div className="flex flex-wrap gap-2 mb-3">
                            {blog.categories.slice(0, 2).map((cat, idx) => (
                              <Badge key={idx} className="font-roboto bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white border-0 text-xs">
                                {cat}
                              </Badge>
                            ))}
                          </div>
                          <h2 className="text-lg md:text-xl font-bold font-poppins mb-2 line-clamp-2">
                            {blog.title}
                          </h2>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 font-roboto leading-relaxed">
                            {blog.excerpt}
                          </p>
                          <span className="text-xs text-muted-foreground font-roboto font-medium">
                            {new Date(blog.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <PaginationItem key={page}>
                            <PaginationLink
                              onClick={() => setCurrentPage(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        ))}
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Footer */}
        <SharedFooter />
      </div>
    </>
  );
}
