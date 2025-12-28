# Cloudflare R2 Setup Guide (8GB Image Catalog)

To host your 8GB of images for free/low cost, Cloudflare R2 is the best choice.

## 1. Create your R2 Bucket
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Navigate to **R2** > **Create Bucket**.
3. Name it (e.g., `product-catalog-images`).

## 2. Enable Public Access
1. Inside your bucket, go to the **Settings** tab.
2. Scroll to **Public Access**.
3. Enable **R2.dev Subdomain** (free) or connect a custom domain.
4. Copy your Public URL (e.g., `https://pub-xxxxxx.r2.dev`).

## 3. Upload Images
Since you have 8,000 images, do **not** use the web uploader. Use **rclone** or **Wrangler**:

### Option A: Using Wrangler (Recommended)
1. Install Wrangler: `npm install -g wrangler`
2. Authenticate: `wrangler login`
3. Upload directory: 
   `wrangler r2 object bulk-put product-catalog-images --file ./path-to-your-images`

## 4. Link to Web Portal
In the `lib/data.ts` or during your CSV import, map your images like this:
`image_url = "https://[your-subdomain].r2.dev/" + [Code (CM)] + ".jpg"`

## Cost Note
Cloudflare R2 has a generous free tier:
- **10GB storage** (Your 8GB fits!)
- **Class A operations** (Uploads): 1 million/month
- **Class B operations** (Views): 10 million/month
- **Zero Egress fees**: You don't pay for bandwidth.
