'use client'
import { useState, useRef, useEffect } from 'react'

export default function UniversalMusicApp() {
  const [tracks, setTracks] = useState([])
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isCrawling, setIsCrawling] = useState(false)
  const [crawlStatus, setCrawlStatus] = useState('')
  const [crawlStats, setCrawlStats] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [error, setError] = useState('')
  const audioRef = useRef(null)

  const genres = ['all', 'electronic', 'lofi', 'ambient', 'rock', 'jazz', 'classical', 'hiphop']

  // Load initial tracks and setup auto-updates
  useEffect(() => {
    loadTracks()
    setupAutoCrawl()
  }, [])

  const loadTracks = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/crawl/universal')
      const tracksData = await response.json()
      setTracks(tracksData)
      updateLastUpdated()
      loadCrawlStats()
    } catch (err) {
      setError('Failed to load music library')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCrawlStats = async () => {
    try {
      const response = await fetch('/api/crawl/universal?action=status')
      const stats = await response.json()
      setCrawlStats(stats)
    } catch (err) {
      console.log('Failed to load crawl stats')
    }
  }

  const startUniversalCrawl = async () => {
    try {
      setIsCrawling(true)
      setCrawlStatus('🌐 Scanning entire internet for music... This may take a while.')
      
      const response = await fetch('/api/crawl/universal?action=crawl')
      const result = await response.json()
      
      if (result.success) {
        setTracks(result.tracks || [])
        setCrawlStatus(`✅ Internet crawl complete! Found ${result.newTracks} new tracks. Total: ${result.totalTracks}`)
        updateLastUpdated()
        loadCrawlStats()
      } else {
        setCrawlStatus(`❌ Crawl failed: ${result.message}`)
      }
      
      setTimeout(() => setCrawlStatus(''), 8000)
      
    } catch (err) {
      setCrawlStatus('❌ Crawl failed: ' + err.message)
    } finally {
      setIsCrawling(false)
    }
  }

  const setupAutoCrawl = () => {
    // Auto-crawl every 10 minutes
    setInterval(() => {
      if (!isCrawling) {
        console.log('🔄 Auto-crawl triggered')
        startUniversalCrawl()
      }
    }, 10 * 60 * 1000)
  }

  const updateLastUpdated = () => {
    setLastUpdated(new Date().toLocaleTimeString())
  }

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.source.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGenre = selectedGenre === 'all' || track.genre === selectedGenre
    return matchesSearch && matchesGenre
  })

  // Add the playTrack, togglePlay, handleTimeUpdate, handleAudioEnd functions from previous version
  // ... (same as before)

  const getGenreColor = (genre) => {
    const colors = {
      electronic: '#ff00ff',
      lofi: '#00ffff',
      ambient: '#00ff00',
      rock: '#ff6600',
      jazz: '#ff00cc',
      classical: '#ffff00',
      hiphop: '#ff4444',
      all: '#ffffff'
    }
    return colors[genre] || '#ffffff'
  }

  return (
    <div className="cyber-container">
      {/* Enhanced Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="cyber-text" style={{ 
          fontSize: '4rem', 
          background: 'linear-gradient(135deg, #ff00ff, #00ffff, #ffff00, #00ff00)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: '900',
          marginBottom: '20px'
        }}>
          UNIVERSAL STREAM
        </h1>
        
        <div className="marquee-cyber">
          <marquee behavior="scroll" direction="left" scrollamount="8">
            🌐 INTERNET-WIDE MUSIC CRAWLER • {tracks.length} TRACKS • AUTO-UPDATING • {crawlStats?.crawlCount || 0} CRAWLS • {lastUpdated ? `LAST SYNC: ${lastUpdated}` : 'SYNCING...'} 🌐
          </marquee>
        </div>
      </div>

      {/* Enhanced Stats Bar */}
      <div className="stats-bar-cyber">
        <div className="crawl-stats">
          <div className="stat-card">
            <div className="stat-number">{tracks.length}</div>
            <div className="stat-label">TOTAL TRACKS</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{new Set(tracks.map(t => t.source)).size}</div>
            <div className="stat-label">SOURCES FOUND</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{crawlStats?.crawlCount || 0}</div>
            <div className="stat-label">TOTAL CRAWLS</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {crawlStats?.lastCrawl ? new Date(crawlStats.lastCrawl).toLocaleDateString() : 'Never'}
            </div>
            <div className="stat-label">LAST CRAWL</div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button 
            className="cyber-button"
            onClick={startUniversalCrawl}
            disabled={isCrawling}
            style={{
              background: isCrawling 
                ? 'linear-gradient(135deg, #666, #999)' 
                : 'linear-gradient(135deg, #00ff00, #00cc00)'
            }}
          >
            {isCrawling ? '🌐 CRAWLING INTERNET...' : '🚀 CRAWL ENTIRE INTERNET'}
          </button>
          
          <button 
            className="cyber-button"
            onClick={loadTracks}
            style={{
              background: 'linear-gradient(135deg, #0066ff, #0044cc)'
            }}
          >
            🔄 REFRESH CATALOG
          </button>
        </div>
      </div>

      {/* Enhanced Crawl Status */}
      {crawlStatus && (
        <div className="crawl-status" style={{ 
          background: crawlStatus.includes('✅') 
            ? 'linear-gradient(135deg, rgba(0,255,0,0.1), rgba(0,200,0,0.1))' 
            : crawlStatus.includes('❌')
            ? 'linear-gradient(135deg, rgba(255,0,0,0.1), rgba(200,0,0,0.1))'
            : 'linear-gradient(135deg, rgba(0,255,255,0.1), rgba(0,200,255,0.1))'
        }}>
          <strong>{crawlStatus}</strong>
          {isCrawling && (
            <div style={{ marginTop: '10px' }}>
              <div style={{ 
                width: '100%', 
                height: '4px', 
                background: 'rgba(255,255,255,0.2)', 
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, #00ffff, #ff00ff)',
                  animation: 'loadingBar 2s ease-in-out infinite alternate'
                }}></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rest of the component remains the same as previous version */}
      {/* Search, Music Player, Track List, etc. */}
      {/* ... */}

      <style jsx>{`
        @keyframes loadingBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  )
}