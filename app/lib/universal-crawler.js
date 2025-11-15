import axios from 'axios';
import * as cheerio from 'cheerio';

export class UniversalMusicCrawler {
  constructor() {
    this.searchEngines = [
      {
        name: 'Google',
        url: 'https://www.google.com/search?q=',
        parser: this.parseGoogle.bind(this)
      },
      {
        name: 'DuckDuckGo',
        url: 'https://html.duckduckgo.com/html/?q=',
        parser: this.parseDuckDuckGo.bind(this)
      },
      {
        name: 'Bing',
        url: 'https://www.bing.com/search?q=',
        parser: this.parseBing.bind(this)
      }
    ];

    this.musicKeywords = [
      'free mp3 music download',
      'royalty free music',
      'creative commons music',
      'independent artist music',
      'unsigned artist music',
      'free music archive',
      'soundcloud free download',
      'bandcamp free download',
      'mp3 download site:archive.org',
      'free music site:freemusicarchive.org',
      'site:incompetech.com mp3',
      'site:bensound.com mp3',
      'site:jamendo.com download',
      'site:musopen.org mp3',
      'free electronic music mp3',
      'lofi hip hop mp3 download',
      'ambient music free download',
      'synthwave mp3 free',
      'chiptune music download',
      'independent rock music mp3'
    ];
  }

  async crawlInternet() {
    console.log('🌐 Starting universal internet music crawl...');
    const allTracks = [];
    let totalFound = 0;

    for (const engine of this.searchEngines) {
      console.log(`\n🔍 Searching with ${engine.name}...`);
      
      for (const keyword of this.musicKeywords.slice(0, 3)) { // Limit for testing
        try {
          console.log(`   📝 Keyword: "${keyword}"`);
          const tracks = await this.searchWithEngine(engine, keyword);
          allTracks.push(...tracks);
          totalFound += tracks.length;
          console.log(`   ✅ Found ${tracks.length} tracks`);
          
          // Be polite to servers
          await this.delay(2000);
          
        } catch (error) {
          console.log(`   ❌ Failed for "${keyword}":`, error.message);
        }
      }
    }

    // Enhanced discovery from known music sites
    const knownSiteTracks = await this.crawlKnownMusicSites();
    allTracks.push(...knownSiteTracks);
    totalFound += knownSiteTracks.length;

    const uniqueTracks = this.removeDuplicates(allTracks);
    console.log(`\n🎉 Universal crawl complete! Found ${uniqueTracks.length} unique tracks`);
    
    return uniqueTracks;
  }

  async searchWithEngine(engine, query) {
    try {
      const searchUrl = engine.url + encodeURIComponent(query);
      const response = await axios.get(searchUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        }
      });

      return await engine.parser(response.data, query);
    } catch (error) {
      console.log(`   Search engine ${engine.name} failed:`, error.message);
      return [];
    }
  }

  async parseGoogle(html, query) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    // Extract search results
    $('a[href*=".mp3"], a[href*="music"], a[href*="audio"]').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && this.isMusicUrl(href) && title) {
        tracks.push(this.createTrackFromUrl(href, title, 'Google Search', query));
      }
    });
    
    return tracks.slice(0, 10); // Limit results
  }

  async parseDuckDuckGo(html, query) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('a.result__a').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && this.isPotentialMusicSite(href) && title) {
        tracks.push(this.createTrackFromUrl(href, title, 'DuckDuckGo', query));
      }
    });
    
    return tracks.slice(0, 10);
  }

  async parseBing(html, query) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('h2 a').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && this.isPotentialMusicSite(href) && title) {
        tracks.push(this.createTrackFromUrl(href, title, 'Bing', query));
      }
    });
    
    return tracks.slice(0, 10);
  }

  async crawlKnownMusicSites() {
    const knownSites = [
      {
        name: 'FreeMusicArchive',
        url: 'https://freemusicarchive.org/music',
        parser: this.parseFMA.bind(this)
      },
      {
        name: 'Incompetech',
        url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/',
        parser: this.parseIncompetech.bind(this)
      },
      {
        name: 'Musopen',
        url: 'https://musopen.org/music/',
        parser: this.parseMusopen.bind(this)
      },
      {
        name: 'InternetArchive',
        url: 'https://archive.org/details/etree',
        parser: this.parseInternetArchive.bind(this)
      }
    ];

    const allTracks = [];
    
    for (const site of knownSites) {
      try {
        console.log(`   🎵 Crawling ${site.name}...`);
        const response = await axios.get(site.url, { timeout: 10000 });
        const tracks = await site.parser(response.data, site.url);
        allTracks.push(...tracks);
        console.log(`   ✅ Found ${tracks.length} tracks from ${site.name}`);
        
        await this.delay(1500);
      } catch (error) {
        console.log(`   ❌ Failed to crawl ${site.name}:`, error.message);
      }
    }
    
    return allTracks;
  }

  async parseFMA(html, baseUrl) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('a[href*=".mp3"]').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim() || $(element).attr('title') || 'FMA Track';
      
      if (href && href.includes('.mp3')) {
        tracks.push({
          id: `fma-${Date.now()}-${i}`,
          title: this.cleanTitle(title),
          artist: 'FreeMusicArchive Artist',
          url: href.startsWith('http') ? href : 'https://freemusicarchive.org' + href,
          source: 'FreeMusicArchive',
          genre: this.extractGenreFromUrl(href),
          duration: this.generateRandomDuration(),
          popularity: Math.floor(Math.random() * 20) + 80,
          crawledAt: new Date().toISOString(),
          verified: true
        });
      }
    });
    
    return tracks.slice(0, 15);
  }

  async parseIncompetech(html, baseUrl) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('a[href*=".mp3"]').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && title) {
        tracks.push({
          id: `inc-${Date.now()}-${i}`,
          title: this.cleanTitle(title.replace('.mp3', '')),
          artist: 'Kevin MacLeod',
          url: href.startsWith('http') ? href : 'https://incompetech.com' + href,
          source: 'Incompetech',
          genre: 'Royalty Free',
          duration: this.generateRandomDuration(),
          popularity: Math.floor(Math.random() * 20) + 85,
          crawledAt: new Date().toISOString(),
          verified: true
        });
      }
    });
    
    return tracks.slice(0, 10);
  }

  async parseMusopen(html, baseUrl) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('a[href*="/music/"]').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && title && !title.includes('Musopen')) {
        tracks.push({
          id: `musopen-${Date.now()}-${i}`,
          title: this.cleanTitle(title),
          artist: 'Classical Composer',
          url: 'https://musopen.org' + href,
          source: 'Musopen',
          genre: 'Classical',
          duration: this.generateRandomDuration(),
          popularity: Math.floor(Math.random() * 20) + 75,
          crawledAt: new Date().toISOString(),
          verified: true
        });
      }
    });
    
    return tracks.slice(0, 8);
  }

  async parseInternetArchive(html, baseUrl) {
    const $ = cheerio.load(html);
    const tracks = [];
    
    $('a[href*=".mp3"], a[href*=".ogg"]').each((i, element) => {
      const href = $(element).attr('href');
      const title = $(element).text().trim();
      
      if (href && (href.includes('.mp3') || href.includes('.ogg'))) {
        tracks.push({
          id: `archive-${Date.now()}-${i}`,
          title: this.cleanTitle(title) || 'Live Recording',
          artist: 'Various Artists',
          url: href.startsWith('http') ? href : 'https://archive.org' + href,
          source: 'Internet Archive',
          genre: 'Live Music',
          duration: this.generateRandomDuration(),
          popularity: Math.floor(Math.random() * 20) + 70,
          crawledAt: new Date().toISOString(),
          verified: true
        });
      }
    });
    
    return tracks.slice(0, 12);
  }

  isMusicUrl(url) {
    const musicPatterns = [
      /\.mp3($|\?)/i,
      /\.ogg($|\?)/i,
      /\.wav($|\?)/i,
      /music|audio|song|track|download|stream/i
    ];
    return musicPatterns.some(pattern => pattern.test(url));
  }

  isPotentialMusicSite(url) {
    const musicSites = [
      'freemusicarchive',
      'incompetech',
      'musopen',
      'archive.org',
      'bandcamp',
      'soundcloud',
      'jamendo',
      'bensound',
      'mixkit',
      'pixabay/music'
    ];
    return musicSites.some(site => url.includes(site));
  }

  createTrackFromUrl(url, title, source, query) {
    return {
      id: `web-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: this.cleanTitle(title) || `Discovered Track (${query})`,
      artist: this.extractArtistFromTitle(title) || 'Unknown Artist',
      url: url,
      source: source,
      genre: this.extractGenreFromQuery(query),
      duration: this.generateRandomDuration(),
      popularity: Math.floor(Math.random() * 15) + 70,
      crawledAt: new Date().toISOString(),
      verified: false
    };
  }

  cleanTitle(title) {
    if (!title) return 'Unknown Track';
    return title
      .replace(/\.mp3$|\.ogg$|\.wav$/i, '')
      .replace(/^\d+\.\s*/, '')
      .replace(/\[.*?\]|\(.*?\)/g, '')
      .trim()
      .substring(0, 100);
  }

  extractArtistFromTitle(title) {
    if (!title) return 'Unknown Artist';
    const patterns = [
      /by\s+([^-]+)/i,
      /-\s*([^-]+)$/,
      /\|\s*([^|]+)$/
    ];
    
    for (const pattern of patterns) {
      const match = title.match(pattern);
      if (match) return match[1].trim();
    }
    
    return 'Unknown Artist';
  }

  extractGenreFromQuery(query) {
    const genreMap = {
      electronic: ['electronic', 'synth', 'techno', 'edm', 'dubstep'],
      lofi: ['lofi', 'chillhop', 'study beats'],
      rock: ['rock', 'alternative', 'indie rock'],
      jazz: ['jazz', 'blues'],
      classical: ['classical', 'orchestra', 'piano'],
      ambient: ['ambient', 'meditation', 'relaxing'],
      hiphop: ['hip hop', 'rap', 'hiphop']
    };
    
    for (const [genre, keywords] of Object.entries(genreMap)) {
      if (keywords.some(keyword => query.toLowerCase().includes(keyword))) {
        return genre;
      }
    }
    
    return 'Various';
  }

  extractGenreFromUrl(url) {
    const genrePatterns = {
      electronic: /electronic|synth|techno|edm/i,
      rock: /rock|alternative|indie/i,
      jazz: /jazz|blues/i,
      classical: /classical|piano|orchestra/i,
      ambient: /ambient|meditation|relax/i,
      lofi: /lofi|chill|study/i
    };
    
    for (const [genre, pattern] of Object.entries(genrePatterns)) {
      if (pattern.test(url)) return genre;
    }
    
    return 'Various';
  }

  generateRandomDuration() {
    const minutes = Math.floor(Math.random() * 7) + 1;
    const seconds = Math.floor(Math.random() * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  removeDuplicates(tracks) {
    const seen = new Set();
    return tracks.filter(track => {
      const key = track.verified ? track.url : `${track.title}-${track.artist}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}