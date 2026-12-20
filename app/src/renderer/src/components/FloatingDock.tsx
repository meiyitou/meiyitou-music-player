import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ChevronsLeft,
  Crosshair,
  Disc3,
  Heart,
  ListMusic,
  ListPlus,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { formatDuration } from '../utils/formatTime'
import { CoverArt } from './CoverArt'
import { SOURCE_META } from './SourceSwitcherBar'

interface FloatingDockProps {
  onHoverChange?: (hovering: boolean) => void
  cinemaHidden?: boolean
}

/** Auto-scrolling marquee for overflowing title / artist+album lines; centers cleanly when text fits */
const MorphMarqueeText: React.FC<{
  text: string
  expanded: boolean
  variant?: 'title' | 'subtitle'
}> = ({ text, expanded, variant = 'title' }) => {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLSpanElement | null>(null)
  const [overflowPx, setOverflowPx] = useState(0)

  useLayoutEffect(() => {
    const vp = viewportRef.current
    const el = measureRef.current
    if (!vp || !el) return
    const check = () => {
      const diff = el.scrollWidth - vp.clientWidth
      setOverflowPx(diff > 4 ? diff : 0)
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(vp)
    return () => observer.disconnect()
  }, [text, expanded])

  const shouldScroll = expanded && overflowPx > 0
  const durationSec = Math.max(7.5, Math.min(22, text.length * 0.26 + 4.8))
  const isSub = variant === 'subtitle'

  return (
    <div
      ref={viewportRef}
      className={`morph-title-viewport ${isSub ? 'is-sub' : ''} ${shouldScroll ? 'is-scrolling' : ''}`}
      title={text}
    >
      <span
        ref={measureRef}
        className={isSub ? 'morph-sub-measure' : 'morph-title-measure'}
        aria-hidden="true"
      >
        {text}
      </span>
      {shouldScroll ? (
        <div
          className="morph-title-marquee-track"
          style={{ '--marquee-duration': `${durationSec.toFixed(1)}s` } as React.CSSProperties}
        >
          <span className={isSub ? 'morph-sub-item' : 'morph-title-item'}>{text}</span>
          <span className={isSub ? 'morph-sub-item' : 'morph-title-item'} aria-hidden="true">
            {text}
          </span>
        </div>
      ) : (
        <span className={isSub ? 'morph-sub-static' : 'morph-title-static'}>{text}</span>
      )}
    </div>
  )
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  onHoverChange,
  cinemaHidden = false
}) => {
  const activeView = useAppStore((s) => s.activeView)
  const activeSource = useAppStore((s) => s.activeSource)
  const currentTrack = useAppStore((s) => s.currentTrack)
  const isPlaying = useAppStore((s) => s.isPlaying)
  const currentTime = useAppStore((s) => s.currentTime)
  const duration = useAppStore((s) => s.duration)
  const shuffle = useAppStore((s) => s.shuffle)
  const repeatMode = useAppStore((s) => s.repeatMode)
  const showQueueDrawer = useAppStore((s) => s.showQueueDrawer)
  const pinPlayerDockExpanded = useAppStore((s) => s.settings.pinPlayerDockExpanded)

  const focusFirstAlbumOnShelf = useAppStore((s) => s.focusFirstAlbumOnShelf)
  const focusPlayingAlbumOnShelf = useAppStore((s) => s.focusPlayingAlbumOnShelf)
  const openPlayerView = useAppStore((s) => s.openPlayerView)
  const openSourceHub = useAppStore((s) => s.openSourceHub)
  const togglePlayPause = useAppStore((s) => s.togglePlayPause)
  const playNext = useAppStore((s) => s.playNext)
  const playPrev = useAppStore((s) => s.playPrev)
  const seekTo = useAppStore((s) => s.seekTo)
  const cyclePlaybackMode = useAppStore((s) => s.cyclePlaybackMode)
  const toggleLikeTrack = useAppStore((s) => s.toggleLikeTrack)
  const openPlaylistPicker = useAppStore((s) => s.openPlaylistPicker)
  const setShowQueueDrawer = useAppStore((s) => s.setShowQueueDrawer)

  const sourceMeta = SOURCE_META[activeSource]

  const isPlayerView = activeView === 'player'
  const isCollageView = activeView === 'collage'

  // ---- Non-player standard capsule width tracking ----
  const innerRef = useRef<HTMLDivElement | null>(null)
  const [capsuleWidth, setCapsuleWidth] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    if (isPlayerView || isCollageView) return
    const inner = innerRef.current
    if (!inner) return
    const updateWidth = () => {
      const next = Math.ceil(inner.getBoundingClientRect().width) + 28
      if (next > 80) setCapsuleWidth(next)
    }
    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [isPlayerView, isCollageView, currentTrack?.id])

  // ---- Dual-State Hover Pill (ONLY inside VinylPlayer; progress pill NEVER auto-hides!) ----
  const [playerExpanded, setPlayerExpanded] = useState(false)
  const [scrubRatio, setScrubRatio] = useState<number | null>(null)
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const isExpanded = isPlayerView && (pinPlayerDockExpanded || playerExpanded)

  useEffect(() => {
    if (!isPlayerView) {
      setPlayerExpanded(false)
      onHoverChange?.(false)
    } else {
      onHoverChange?.(isExpanded)
    }
  }, [isPlayerView, isExpanded, onHoverChange])

  useEffect(() => {
    return () => {
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current)
    }
  }, [])

  const handlePlayerDockEnter = () => {
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current)
      collapseTimerRef.current = null
    }
    setPlayerExpanded(true)
  }

  const handlePlayerDockLeave = () => {
    if (scrubRatio !== null || pinPlayerDockExpanded) return
    if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current)
    collapseTimerRef.current = setTimeout(() => {
      setPlayerExpanded(false)
    }, 220)
  }

  const ratioFromPointer = (clientX: number): number => {
    const bar = progressBarRef.current
    if (!bar) return 0
    const rect = bar.getBoundingClientRect()
    return Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)))
  }

  const handleProgressDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (duration <= 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setScrubRatio(ratioFromPointer(e.clientX))
  }

  const handleProgressMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    setScrubRatio(ratioFromPointer(e.clientX))
  }

  const handleProgressUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (scrubRatio !== null && duration > 0) {
      seekTo(scrubRatio * duration)
    }
    setScrubRatio(null)
  }

  if (isCollageView) return null

  const liveRatio =
    scrubRatio !== null
      ? scrubRatio
      : duration > 0
        ? Math.max(0, Math.min(1, currentTime / duration))
        : 0
  const displayedTime = scrubRatio !== null ? scrubRatio * duration : currentTime

  // ---- Morphing Dual Pill on VinylPlayer (Always visible progress bar, fixed Prev/Next, marquee title, no volume) ----
  if (isPlayerView) {
    const artistAlbumSubtitle = currentTrack
      ? [currentTrack.artist, currentTrack.albumTitle].filter(Boolean).join(' · ')
      : ''

    return (
      <div
        className={`player-morph-dock-wrap ${isExpanded ? 'expanded' : ''} ${
          cinemaHidden ? 'is-cinema-hidden' : ''
        }`}
        onMouseEnter={handlePlayerDockEnter}
        onMouseLeave={handlePlayerDockLeave}
      >
        {/* Floating Upper Mini Action Pill: Heart | Add to Playlist | Unified Mode (Shuffle/Repeat) */}
        <div className={`player-upper-pill ${isExpanded ? 'visible' : ''}`}>
          <button
            className={`upper-pill-btn ${currentTrack?.liked ? 'liked' : ''}`}
            onClick={() => {
              if (currentTrack) void toggleLikeTrack(currentTrack)
            }}
            title={currentTrack?.liked ? '已喜欢' : '喜欢'}
          >
            <Heart size={15} fill={currentTrack?.liked ? 'currentColor' : 'none'} />
          </button>

          <button
            className="upper-pill-btn"
            onClick={() => {
              if (currentTrack) openPlaylistPicker(currentTrack)
            }}
            disabled={!currentTrack}
            title="添加到歌单"
            aria-label="添加到歌单"
          >
            <ListPlus size={15} />
          </button>

          <button
            className={`upper-pill-btn ${shuffle || repeatMode !== 'off' ? 'active' : ''}`}
            onClick={cyclePlaybackMode}
            title={
              shuffle
                ? '随机播放（点击切换列表循环）'
                : repeatMode === 'one'
                  ? '单曲循环（点击切换随机播放）'
                  : repeatMode === 'all'
                    ? '列表循环（点击切换单曲循环）'
                    : '顺序播放（点击切换列表循环）'
            }
          >
            {shuffle ? (
              <Shuffle size={15} />
            ) : repeatMode === 'one' ? (
              <Repeat1 size={15} />
            ) : (
              <Repeat size={15} />
            )}
          </button>
        </div>

        {/* Main Morphing Bottom Capsule */}
        <div className={`player-main-pill ${isExpanded ? 'expanded' : ''}`}>
          {/* Left Circular White Play/Pause Button */}
          <button
            className={`morph-play-circle ${isExpanded ? 'visible' : ''}`}
            onClick={() => void togglePlayPause()}
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? (
              <Pause size={19} fill="currentColor" />
            ) : (
              <Play size={19} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>

          {/* Center Column: Fixed [Prev] | Marquee Track Title + Artist·Album | Fixed [Next] + Scrubbable Progress Bar */}
          <div className="morph-center-col">
            <div className={`morph-title-row ${isExpanded ? 'visible' : ''}`}>
              <button
                className="morph-skip-btn"
                onClick={() => void playPrev()}
                title="上一曲"
                aria-label="上一曲"
              >
                <SkipBack size={15} />
              </button>

              <div className="morph-meta-stack">
                <MorphMarqueeText
                  text={currentTrack?.title ?? '未在播放'}
                  expanded={isExpanded}
                  variant="title"
                />
                {artistAlbumSubtitle && (
                  <MorphMarqueeText
                    text={artistAlbumSubtitle}
                    expanded={isExpanded}
                    variant="subtitle"
                  />
                )}
              </div>

              <button
                className="morph-skip-btn"
                onClick={() => void playNext()}
                title="下一曲"
                aria-label="下一曲"
              >
                <SkipForward size={15} />
              </button>
            </div>

            <div className="morph-progress-row">
              <span className="morph-time">{formatDuration(displayedTime)}</span>
              <div
                ref={progressBarRef}
                className="morph-progress-track"
                onPointerDown={handleProgressDown}
                onPointerMove={handleProgressMove}
                onPointerUp={handleProgressUp}
                title="点击或拖动调节进度"
              >
                <div
                  className="morph-progress-fill"
                  style={{ width: `${(liveRatio * 100).toFixed(2)}%` }}
                />
              </div>
              <span className="morph-time">{formatDuration(duration)}</span>
            </div>
          </div>

          {/* Right Action: Queue (cleanly balanced opposite Play/Pause) */}
          <div className={`morph-right-actions single ${isExpanded ? 'visible' : ''}`}>
            <button
              className={`morph-icon-btn ${showQueueDrawer ? 'active' : ''}`}
              onClick={() => setShowQueueDrawer(!showQueueDrawer)}
              title="播放队列"
            >
              <ListMusic size={18} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ---- Non-Player Views: Signature Dual-Island Luminous Pearl-Glass Dock ----
  return (
    <aside
      className="pearl-dual-dock"
      aria-label="没意头珠光双岛播控栏"
    >
      {/* Left Pearl Island: Integrated Platform Orb + Now Playing Disc Card */}
      <div className="pearl-island pearl-island-left">
        <button
          type="button"
          className="pearl-source-trigger"
          onClick={() => openSourceHub()}
          title={`当前音源：${sourceMeta.label}（点击切换平台）`}
          aria-label={`切换平台，当前 ${sourceMeta.label}`}
        >
          <span
            className="pearl-source-orb"
            style={{ background: sourceMeta.badgeBg, color: sourceMeta.badgeColor }}
          >
            {sourceMeta.badgeText}
          </span>
          <span className="pearl-source-label">{sourceMeta.label}</span>
        </button>

        <div className="pearl-island-divider" aria-hidden="true" />

        <div
          className="pearl-now-playing"
          onClick={openPlayerView}
          title={currentTrack ? '点击进入黑胶播放界面' : '尚未选择曲目'}
          style={{ cursor: 'pointer' }}
        >
          <div className="pearl-disc-thumb">
            {currentTrack?.coverUrl ? (
              <CoverArt src={currentTrack.coverUrl} alt={currentTrack.title} thumb />
            ) : (
              <div className="pearl-disc-empty">
                <Disc3 size={18} className={isPlaying ? 'dock-mini-cover spinning' : ''} />
              </div>
            )}
          </div>

          <div className="pearl-track-meta">
            <div className="pearl-track-title">
              {currentTrack ? currentTrack.title : '等待选碟'}
            </div>
            <div className="pearl-track-artist">
              {currentTrack
                ? `${currentTrack.artist}${duration > 0 ? ` · ${formatDuration(displayedTime)}/${formatDuration(duration)}` : ''}`
                : '从画廊挑选一张专辑'}
            </div>
          </div>
        </div>
      </div>

      {/* Right Pearl Island: Sculptural Transport Controls + Embedded Iridescent Progress Filament */}
      <div ref={innerRef} className="pearl-island pearl-island-right">
        <div className="pearl-controls-row">
          <button
            type="button"
            className="pearl-ctrl-btn"
            onClick={focusFirstAlbumOnShelf}
            title="返回第一张专辑"
            aria-label="返回第一张专辑"
          >
            <ChevronsLeft size={15.5} />
          </button>

          <button
            type="button"
            className="pearl-ctrl-btn"
            onClick={focusPlayingAlbumOnShelf}
            disabled={!currentTrack}
            title={currentTrack ? '定位到当前播放专辑' : '当前无正在播放的专辑'}
            aria-label="定位到当前播放专辑"
          >
            <Crosshair size={14.5} />
          </button>

          <div className="pearl-island-divider" aria-hidden="true" />

          <button
            type="button"
            className="pearl-ctrl-btn"
            onClick={() => void playPrev()}
            disabled={!currentTrack}
            title="上一曲"
          >
            <SkipBack size={15} />
          </button>

          <button
            type="button"
            className={`pearl-play-orb ${isPlaying ? 'is-playing' : ''}`}
            onClick={() => void togglePlayPause()}
            disabled={!currentTrack}
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? (
              <Pause size={15.5} fill="currentColor" />
            ) : (
              <Play size={15.5} fill="currentColor" />
            )}
          </button>

          <button
            type="button"
            className="pearl-ctrl-btn"
            onClick={() => void playNext()}
            disabled={!currentTrack}
            title="下一曲"
          >
            <SkipForward size={15} />
          </button>

          <div className="pearl-island-divider" aria-hidden="true" />

          <button
            type="button"
            className={`pearl-ctrl-btn ${showQueueDrawer ? 'is-active' : ''}`}
            onClick={() => setShowQueueDrawer(!showQueueDrawer)}
            title="播放队列"
          >
            <ListMusic size={16.5} />
          </button>
        </div>

        {/* Embedded Iridescent Pastel Progress Rail */}
        <div
          ref={progressBarRef}
          className={`pearl-progress-bar ${currentTrack && duration > 0 ? 'is-interactive' : ''} ${
            scrubRatio !== null ? 'is-scrubbing' : ''
          }`}
          onPointerDown={handleProgressDown}
          onPointerMove={handleProgressMove}
          onPointerUp={handleProgressUp}
          onPointerCancel={handleProgressUp}
          title={
            currentTrack && duration > 0
              ? `${formatDuration(displayedTime)} / ${formatDuration(duration)}（点击或拖动调节进度）`
              : '播放进度'
          }
        >
          <div className="pearl-progress-track">
            <div
              className="pearl-progress-fill"
              style={{ width: `${(liveRatio * 100).toFixed(2)}%` }}
            />
            {currentTrack && duration > 0 && (
              <div
                className="pearl-progress-thumb"
                style={{ left: `${(liveRatio * 100).toFixed(2)}%` }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
