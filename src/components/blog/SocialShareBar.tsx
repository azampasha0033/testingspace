import { Facebook, Twitter, Linkedin, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface SocialShareBarProps {
  url: string;
  title: string;
}

export default function SocialShareBar({ url, title }: SocialShareBarProps) {
  const { toast } = useToast();

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
  };

  const shareOnTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
  };

  const shareOnWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copied!",
      description: "The article link has been copied to your clipboard."
    });
  };

  return (
    <div className="fixed left-8 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3 z-50">
      <Button
        className="rounded-full shadow-2xl hover:scale-110 transition-all bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white"
        size="icon"
        onClick={shareOnFacebook}
        title="Share on Facebook"
      >
        <Facebook className="h-4 w-4" />
      </Button>
      <Button
        className="rounded-full shadow-2xl hover:scale-110 transition-all bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white"
        size="icon"
        onClick={shareOnTwitter}
        title="Share on Twitter"
      >
        <Twitter className="h-4 w-4" />
      </Button>
      <Button
        className="rounded-full shadow-2xl hover:scale-110 transition-all bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white"
        size="icon"
        onClick={shareOnLinkedIn}
        title="Share on LinkedIn"
      >
        <Linkedin className="h-4 w-4" />
      </Button>
      <Button
        className="rounded-full shadow-2xl hover:scale-110 transition-all bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white"
        size="icon"
        onClick={shareOnWhatsApp}
        title="Share on WhatsApp"
      >
        <Share2 className="h-4 w-4" />
      </Button>
      <Button
        className="rounded-full shadow-2xl hover:scale-110 transition-all bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white"
        size="icon"
        onClick={copyLink}
        title="Copy link"
      >
        <Share2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
