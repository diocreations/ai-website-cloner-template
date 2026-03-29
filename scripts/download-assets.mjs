import { mkdir, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const BASE = 'https://www.webild.io';

const assets = [
  // Brand
  ['/brand/logo.svg', 'public/brand/logo.svg'],
  ['/brand/logowhite.svg', 'public/brand/logowhite.svg'],
  ['/brand/webildlogonew.png', 'public/brand/webildlogonew.png'],
  // Hero background
  ['/images/bgtest2.webp', 'public/images/bgtest2.webp'],
  ['/images/og-image.webp', 'public/images/og-image.webp'],
  // Favicon
  ['/favicon.ico', 'public/favicon.ico'],
  // Template thumbnails (landscape)
  ['/templates/skincare.webp', 'public/templates/skincare.webp'],
  ['/templates/aiagents.webp', 'public/templates/aiagents.webp'],
  ['/templates/luxurytravel.webp', 'public/templates/luxurytravel.webp'],
  ['/templates/businesscoach.webp', 'public/templates/businesscoach.webp'],
  // Template thumbnails (square)
  ['/templates/skincare-square.webp', 'public/templates/skincare-square.webp'],
  ['/templates/aiagents-square.webp', 'public/templates/aiagents-square.webp'],
  ['/templates/luxurytravel-square.webp', 'public/templates/luxurytravel-square.webp'],
  ['/templates/businesscoach-square.webp', 'public/templates/businesscoach-square.webp'],
  ['/templates/personaltrainer-square.webp', 'public/templates/personaltrainer-square.webp'],
  ['/templates/dentist-square.webp', 'public/templates/dentist-square.webp'],
  ['/templates/skincareluxury-square.webp', 'public/templates/skincareluxury-square.webp'],
  ['/templates/italianrestaurant-square.webp', 'public/templates/italianrestaurant-square.webp'],
  // How It Works flow cards
  ['/landing/flow/flowcard1.webp', 'public/landing/flow/flowcard1.webp'],
  ['/landing/flow/flowcard2.webp', 'public/landing/flow/flowcard2.webp'],
  ['/landing/flow/flowcard3.webp', 'public/landing/flow/flowcard3.webp'],
  // Business (Power Your Business) cards
  ['/landing/business/businesscard1.webp', 'public/landing/business/businesscard1.webp'],
  ['/landing/business/businesscard2.webp', 'public/landing/business/businesscard2.webp'],
  ['/landing/business/businesscard3.webp', 'public/landing/business/businesscard3.webp'],
  ['/landing/business/businesscard4.webp', 'public/landing/business/businesscard4.webp'],
  // Brand section
  ['/landing/brand/brand1.webp', 'public/landing/brand/brand1.webp'],
  ['/landing/brand/brand2.webp', 'public/landing/brand/brand2.webp'],
  // Features/Scale section
  ['/landing/features/features1.webp', 'public/landing/features/features1.webp'],
  ['/landing/features/features2.webp', 'public/landing/features/features2.webp'],
];

async function downloadAsset([urlPath, localPath]) {
  const url = urlPath.startsWith('http') ? urlPath : BASE + urlPath;
  const fullPath = path.join(process.cwd(), localPath);
  const dir = path.dirname(fullPath);

  if (!existsSync(dir)) await mkdir(dir, { recursive: true });

  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`SKIP ${url} -> ${res.status}`);
      return;
    }
    const buf = await res.arrayBuffer();
    await writeFile(fullPath, Buffer.from(buf));
    console.log(`OK   ${localPath}`);
  } catch (e) {
    console.error(`ERR  ${localPath}: ${e.message}`);
  }
}

// Batch downloads 4 at a time
async function downloadAll() {
  const batchSize = 4;
  for (let i = 0; i < assets.length; i += batchSize) {
    const batch = assets.slice(i, i + batchSize);
    await Promise.all(batch.map(downloadAsset));
  }
  console.log('Done!');
}

downloadAll();
