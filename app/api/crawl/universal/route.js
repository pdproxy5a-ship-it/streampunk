import { NextResponse } from 'next/server';
import { UniversalMusicCrawler } from '@/app/lib/universal-crawler';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import path from 'path';

// Persistent storage file
const DATA_FILE = path.join(process.cwd(), 'data', 'music-catalog.json');

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  if (action === 'crawl') {
    return await handleUniversalCrawl();
  } else if (action === 'status') {
    return NextResponse.json(await getCrawlStatus());
  }
  
  // Return current catalog
  const catalog = await loadCatalog();
  return NextResponse.json(catalog.tracks);
}

async function handleUniversalCrawl() {
  try {
    console.log('🚀 Starting universal music crawl...');
    
    const crawler = new UniversalMusicCrawler();
    const newTracks = await crawler.crawlInternet();
    
    // Load existing catalog
    const catalog = await loadCatalog();
    
    // Merge and remove duplicates
    const allTracks = [...catalog.tracks, ...newTracks];
    const uniqueTracks = removeDuplicates(allTracks);
    
    // Update catalog
    catalog.tracks = uniqueTracks;
    catalog.lastCrawl = new Date().toISOString();
    catalog.totalTracks = uniqueTracks.length;
    catalog.crawlCount = (catalog.crawlCount || 0) + 1;
    
    // Save to file
    await saveCatalog(catalog);
    
    // Update HTML index (simulate - in real app this would be dynamic)
    await updateHTMLCatalog(catalog);
    
    console.log(`✅ Universal crawl completed! Total tracks: ${uniqueTracks.length}`);
    
    return NextResponse.json({
      success: true,
      message: 'Universal crawl completed successfully',
      newTracks: newTracks.length,
      totalTracks: uniqueTracks.length,
      lastCrawl: catalog.lastCrawl,
      tracks: uniqueTracks.slice(0, 50) // Return sample
    });
    
  } catch (error) {
    console.error('❌ Universal crawl failed:', error);
    return NextResponse.json({
      success: false,
      error: 'Crawl failed',
      message: error.message
    }, { status: 500 });
  }
}

async function loadCatalog() {
  try {
    if (existsSync(DATA_FILE)) {
      const data = readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.log('No existing catalog found, creating new one...');
  }
  
  // Default catalog
  return {
    tracks: [],
    lastCrawl: null,
    totalTracks: 0,
    crawlCount: 0,
    createdAt: new Date().toISOString()
  };
}

async function saveCatalog(catalog) {
  // Ensure data directory exists
  const dataDir = path.dirname(DATA_FILE);
  if (!existsSync(dataDir)) {
    const fs = await import('fs');
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  writeFileSync(DATA_FILE, JSON.stringify(catalog, null, 2));
  console.log('💾 Catalog saved to:', DATA_FILE);
}

async function updateHTMLCatalog(catalog) {
  // This would update a static HTML file in a real implementation
  // For Next.js, we handle this dynamically in the React components
  console.log('📄 HTML catalog update triggered');
}

async function getCrawlStatus() {
  const catalog = await loadCatalog();
  return {
    totalTracks: catalog.totalTracks,
    lastCrawl: catalog.lastCrawl,
    crawlCount: catalog.crawlCount,
    createdAt: catalog.createdAt
  };
}

function removeDuplicates(tracks) {
  const seen = new Set();
  return tracks.filter(track => {
    const key = track.verified ? track.url : `${track.title}-${track.artist}-${track.source}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}