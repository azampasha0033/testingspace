# Server-Side Optimization Checklist

## 🔧 Hosting Provider Configuration

### For Vercel Deployment

The `public/vercel.json` file has been created with optimized caching headers. When deploying to Vercel:

1. **Deploy your app**: `vercel --prod`
2. **Headers are automatically applied** from `vercel.json`
3. **Verify headers** using browser DevTools → Network tab
4. **Compression** (Gzip/Brotli) is enabled automatically
5. **HTTP/2** is enabled by default

**Vercel-specific optimizations:**
- Edge Network CDN included
- Automatic asset optimization
- Smart CDN caching
- DDoS protection included

### For Netlify Deployment

The `public/_headers` file has been created with optimized caching headers. When deploying to Netlify:

1. **Deploy your app**: `netlify deploy --prod`
2. **Headers are automatically applied** from `_headers` file
3. **Enable Build Plugins** in Netlify dashboard:
   - Add "Essential Image Optimization" plugin
   - Add "a11y" plugin for accessibility checks
4. **Compression** (Brotli) is enabled by default
5. **HTTP/2** is enabled automatically

**Netlify-specific optimizations:**
- Global CDN included
- Automatic HTTPS
- Asset optimization
- Form handling included

### For Other Hosting Providers

#### Apache (.htaccess)
Create a `.htaccess` file in your public directory:

```apache
# Enable Gzip compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>

# Enable Brotli if available
<IfModule mod_brotli.c>
  AddOutputFilterByType BROTLI_COMPRESS text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>

# Browser Caching
<IfModule mod_expires.c>
  ExpiresActive On
  
  # Images
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/gif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  
  # CSS and JavaScript
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType text/javascript "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  
  # Fonts
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType font/woff "access plus 1 year"
  
  # HTML
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>

# Security Headers
<IfModule mod_headers.c>
  Header set X-Frame-Options "DENY"
  Header set X-Content-Type-Options "nosniff"
  Header set X-XSS-Protection "1; mode=block"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
```

#### Nginx (nginx.conf)
Add to your server block:

```nginx
# Gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

# Brotli compression (if module installed)
brotli on;
brotli_comp_level 6;
brotli_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

# Browser caching
location ~* \.(jpg|jpeg|png|gif|ico|webp|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

location ~* \.(css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

location ~* \.(woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

location ~* \.(html)$ {
    expires 0;
    add_header Cache-Control "public, max-age=0, must-revalidate";
}

# Security headers
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

# Enable HTTP/2
listen 443 ssl http2;
```

## 📊 Performance Testing

### Before Deployment
1. Run production build: `npm run build`
2. Preview locally: `npm run preview`
3. Test with Lighthouse in incognito mode
4. Check bundle size: `npm run analyze` (if configured)

### After Deployment
1. **Google PageSpeed Insights**: https://pagespeed.web.dev/
   - Test both mobile and desktop
   - Aim for scores above 90

2. **GTmetrix**: https://gtmetrix.com/
   - Check detailed performance metrics
   - Review waterfall chart

3. **WebPageTest**: https://www.webpagetest.org/
   - Test from multiple locations
   - Check filmstrip view

4. **Chrome DevTools Lighthouse**
   - Open DevTools → Lighthouse tab
   - Run audit on deployed site
   - Check all categories

### Key Metrics to Monitor

| Metric | Good | Needs Improvement | Poor |
|--------|------|-------------------|------|
| FCP (First Contentful Paint) | 0-1.8s | 1.8-3s | >3s |
| LCP (Largest Contentful Paint) | 0-2.5s | 2.5-4s | >4s |
| CLS (Cumulative Layout Shift) | 0-0.1 | 0.1-0.25 | >0.25 |
| FID (First Input Delay) | 0-100ms | 100-300ms | >300ms |
| TTI (Time to Interactive) | 0-3.8s | 3.8-7.3s | >7.3s |
| TBT (Total Blocking Time) | 0-200ms | 200-600ms | >600ms |

## 🖼️ Image Optimization

### Recommended Tools

1. **Squoosh** (Online): https://squoosh.app/
   - Drag and drop images
   - Compare formats (WebP, AVIF)
   - Adjust quality settings

2. **ImageOptim** (Mac): https://imageoptim.com/
   - Batch optimization
   - Lossless compression
   - Multiple format support

3. **TinyPNG** (Online): https://tinypng.com/
   - PNG and JPEG compression
   - Up to 5MB per image
   - Batch processing

4. **Sharp** (Node.js):
```bash
npm install sharp
```

```javascript
const sharp = require('sharp');

// Convert to WebP
sharp('input.jpg')
  .webp({ quality: 80 })
  .toFile('output.webp');

// Resize and optimize
sharp('input.jpg')
  .resize(800)
  .webp({ quality: 80 })
  .toFile('output-800w.webp');
```

### Image Optimization Workflow

1. **Resize images** to appropriate dimensions
   - Hero images: max 1920px width
   - Content images: 800-1200px width
   - Thumbnails: 400px width

2. **Convert to WebP** format
   - Use 80% quality for photos
   - Use 90% quality for graphics with text

3. **Provide fallbacks** for older browsers
   ```html
   <picture>
     <source srcset="image.webp" type="image/webp">
     <img src="image.jpg" alt="Description">
   </picture>
   ```

4. **Use responsive images**
   ```html
   <img 
     srcset="image-400w.webp 400w,
             image-800w.webp 800w,
             image-1200w.webp 1200w"
     sizes="(max-width: 768px) 400px,
            (max-width: 1024px) 800px,
            1200px"
     src="image-800w.webp"
     alt="Description"
   >
   ```

## 🚀 CDN Setup

### Using Cloudflare (Free Plan Available)

1. **Sign up** at https://cloudflare.com
2. **Add your domain**
3. **Update nameservers** at your registrar
4. **Enable features**:
   - Auto Minify (HTML, CSS, JS)
   - Brotli compression
   - HTTP/2 and HTTP/3
   - Early Hints
   - Rocket Loader (test carefully)
   - Polish (image optimization)

5. **Page Rules** (optimize):
   - Cache Level: Standard
   - Browser Cache TTL: 1 year for assets
   - Edge Cache TTL: 1 month

### Cloudflare Workers (Optional)

Deploy edge functions for:
- Image optimization on-the-fly
- A/B testing
- Personalization
- API proxying

## 🔒 Security Headers

Already included in `_headers` and `vercel.json`, but verify they're working:

```bash
# Check headers using curl
curl -I https://yourdomain.com

# Should see:
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
# Referrer-Policy: strict-origin-when-cross-origin
```

### Additional Security Headers (Optional)

Consider adding:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

## 📱 Mobile Optimization Checklist

- [ ] Test on real devices (iOS and Android)
- [ ] Verify touch targets are at least 44x44px
- [ ] Check font sizes (minimum 16px to avoid zoom)
- [ ] Test scroll performance
- [ ] Verify forms work well on mobile keyboards
- [ ] Test in slow 3G network conditions
- [ ] Check orientation changes (portrait/landscape)

## 🎯 Quick Wins

### Immediate Actions (5 minutes)

1. ✅ Deploy with caching headers (files created)
2. ✅ Enable compression (automatic on Vercel/Netlify)
3. ✅ Add resource hints (done in index.html)
4. Run Lighthouse audit

### Short Term (1-2 hours)

1. Convert top 10 largest images to WebP
2. Add lazy loading to images using `OptimizedImage` component
3. Test on mobile devices
4. Configure CDN (Cloudflare)

### Medium Term (1 week)

1. Audit and remove unused dependencies
2. Implement code splitting for large routes
3. Set up performance monitoring
4. Create responsive image sets for all images
5. Optimize all images on the site

### Long Term (Ongoing)

1. Regular performance audits (monthly)
2. Monitor Core Web Vitals in Search Console
3. A/B test performance improvements
4. Keep dependencies updated
5. Monitor bundle size growth

## 📈 Monitoring Setup

### Google Search Console

1. **Verify ownership** of your domain
2. **Submit sitemap**: https://yourdomain.com/sitemap.xml
3. **Monitor Core Web Vitals** report
4. **Check Coverage** report for indexing issues

### Analytics

Track these custom events:
- Page load time
- Time to interactive
- Largest contentful paint
- Cumulative layout shift

```javascript
// Example: Send to Google Analytics
window.addEventListener('load', () => {
  const perfData = window.performance.timing;
  const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
  
  // Send to analytics
  gtag('event', 'page_load', {
    value: pageLoadTime,
    event_category: 'Performance'
  });
});
```

## 🎓 Additional Resources

- [Web.dev Performance](https://web.dev/performance/)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
- [Cloudflare Speed](https://www.cloudflare.com/learning/performance/more/)

## ✅ Final Checklist

Before launching optimizations:

- [ ] Backup current site
- [ ] Test thoroughly on staging
- [ ] Run Lighthouse audit before changes
- [ ] Implement optimizations
- [ ] Deploy to production
- [ ] Run Lighthouse audit after changes
- [ ] Monitor for 48 hours
- [ ] Check error logs
- [ ] Verify analytics tracking still works
- [ ] Test all critical user flows
- [ ] Get feedback from real users
