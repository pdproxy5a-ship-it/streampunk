import { NextResponse } from 'next/server';

// Simple in-memory cache for demo
let musicCache = {
  tracks: [],
  lastUpdated: null,
  isCrawling: false
};

// Initial demo tracks
const initialTracks = [
  {
    id: '1',
    title: 'Neon Dreams',
    artist: 'Synthwave Collective',
    url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
    source: 'FreeMusicArchive',
    genre: 'electronic',
    duration: '3:45',
    popularity: 95
  },
  {
    id: '2',
    title: 'Lofi Coding Session',
    artist: 'Chill Beats',
    url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/FASSounds/Chill_Lofi/FASSounds_-_Chill_Lofi.mp3',
    source: 'FreeMusicArchive',
    genre: 'lofi',
    duration: '2:15',
    popularity: 88
  },
  {
    id: '3',
    title: 'Cyber City',
    artist: 'Future Sounds',
    url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Ghostrifter_Official/Inspiring_Upbeat/Ghostrifter_Official_-_Digital_Dreams.mp3',
    source: 'FreeMusicArchive',
    genre: 'electronic',
    duration: '2:45',
    popularity: 92
  },
  {
    id: '4',
    title: 'Local Forecast',
    artist: 'Kevin MacLeod',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Local%20Forecast%20-%20Elevator.mp3',
    source: 'Incompetech',
    genre: 'elevator',
    duration: '1:45',
    popularity: 85
  },
  {
    id: '5',
    title: 'Space Exploration',
    artist: 'Cosmic Drone',
    url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Scott_Buckley/Chrysalis/Scott_Buckley_-_05_-_A_Starry_Eyed_Constellation.mp3',
    source: 'FreeMusicArchive',
    genre: 'ambient',
    duration: '7:20',
    popularity: 89
  }
];

// Initialize with demo tracks if empty
if (musicCache.tracks.length === 0) {
  musicCache.tracks = initialTracks;
  musicCache.lastUpdated = new Date().toISOString();
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  if (action === 'crawl') {
    return await handleCrawl();
  } else if (action === 'status') {
    return NextResponse.json({
      totalTracks: musicCache.tracks.length,
      lastUpdated: musicCache.lastUpdated,
      isCrawling: musicCache.isCrawling
    });
  }
  
  return NextResponse.json(musicCache.tracks);
}

async function handleCrawl() {
  if (musicCache.isCrawling) {
    return NextResponse.json({ 
      message: 'Crawl already in progress', 
      tracks: musicCache.tracks 
    });
  }

  musicCache.isCrawling = true;
  
  try {
    // Simulate web crawling by adding new demo tracks
    const newTracks = await simulateCrawl();
    
    // Merge with existing tracks, remove duplicates
    const allTracks = [...musicCache.tracks, ...newTracks];
    const uniqueTracks = removeDuplicates(allTracks);
    
    musicCache.tracks = uniqueTracks;
    musicCache.lastUpdated = new Date().toISOString();
    musicCache.isCrawling = false;
    
    return NextResponse.json({
      message: 'Crawl completed successfully',
      newTracks: newTracks.length,
      totalTracks: uniqueTracks.length,
      tracks: uniqueTracks
    });
    
  } catch (error) {
    musicCache.isCrawling = false;
    return NextResponse.json({ 
      error: 'Crawl failed', 
      message: error.message 
    }, { status: 500 });
  }
}

async function simulateCrawl() {
  // Simulate finding new tracks
  const newTracks = [
    {
      id: `crawl-${Date.now()}-1`,
      title: 'Digital Revolution',
      artist: 'Tech Beats',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/patchwork_urban/Urban_Culture/patchwork_urban_-_01_-_Urban_Culture.mp3',
      source: 'FreeMusicArchive',
      genre: 'electronic',
      duration: '4:20',
      popularity: 87,
      crawledAt: new Date().toISOString()
    },
    {
      id: `crawl-${Date.now()}-2`,
      title: 'Morning Coffee',
      artist: 'Jazz Collective',
      url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Beauty_Flow/Best_of_2019/Beauty_Flow_-_01_-_Jazzy_Abstract_Beat.mp3',
      source: 'FreeMusicArchive',
      genre: 'jazz',
      duration: '3:45',
      popularity: 84,
      crawledAt: new Date().toISOString()
    },
    {
      id: `crawl-${Date.now()}-3`,
      title: 'Monkeys Spinning Monkeys',
      artist: 'Kevin MacLeod',
      url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3',
      source: 'Incompetech',
      genre: 'funny',
      duration: '2:08',
      popularity: 91,
      crawledAt: new Date().toISOString()
    }
  ];
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return newTracks;
}

function removeDuplicates(tracks) {
  const seen = new Set();
  return tracks.filter(track => {
    const key = `${track.url}-${track.title}-${track.artist}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}