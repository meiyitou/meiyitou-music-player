import React, { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Copy, Minus, Square, X } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import brandAvatarUrl from '../assets/brand-avatar.png'

interface LaunchSplashProps {
  onEntered: () => void
}

/**
 * 没意头音乐播放器 Collector's Edition Launch Ceremony:
 * Spinning obsidian LP with enlarged monochrome headphone-girl center label,
 * brushed platinum tonearm, neo-editorial typography, and frosted liquid-glass entry pill.
 */
export const LaunchSplash: React.FC<LaunchSplashProps> = ({ onEntered }) => {
  const isMaximized = useAppStore((s) => s.isMaximized)
  const [phase, setPhase] = useState<'intro' | 'ready' | 'exiting'>('intro')

  useEffect(() => {
    const t = window.setTimeout(() => {
      setPhase((cur) => (cur === 'intro' ? 'ready' : cur))
    }, 820)
    return () => window.clearTimeout(t)
  }, [])

  const handleEnter = useCallback(() => {
    if (phase !== 'ready') return
    setPhase('exiting')
    window.setTimeout(() => {
      onEntered()
    }, 460)
  }, [onEntered, phase])

  useEffect(() => {
    if (phase !== 'ready') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        handleEnter()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleEnter, phase])

  return (
    <div
      className={`launch-splash-overlay meiyitou-splash is-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="没意头音乐播放器 启动画面"
    >
      {/* Top draggable handle strip with Minimize / Maximize / Close window controls */}
      <div className="launch-splash-dragbar">
        <div className="launch-splash-win-ctrls">
          <button
            type="button"
            className="tb-icon-btn"
            onClick={() => void window.vinylAPI?.minimizeWindow()}
            title="最小化"
            aria-label="最小化"
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            className="tb-icon-btn"
            onClick={() => void window.vinylAPI?.maximizeWindow()}
            title={isMaximized ? '向下还原' : '最大化'}
            aria-label={isMaximized ? '向下还原' : '最大化'}
          >
            {isMaximized ? <Copy size={12} /> : <Square size={12} />}
          </button>
          <button
            type="button"
            className="tb-icon-btn close"
            onClick={() => void window.vinylAPI?.closeWindow()}
            title="关闭"
            aria-label="关闭"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Cool silver-ice & iridescent pearl ambient halo + radiating LP groove rings */}
      <div className="launch-splash-aura meiyitou-splash-aura" aria-hidden="true" />
      <div className="launch-splash-rings" aria-hidden="true">
        <span className="launch-ring r1" />
        <span className="launch-ring r2" />
        <span className="launch-ring r3" />
      </div>

      <div className="launch-splash-stage">
        {/* Collector's Edition Vinyl Disc + Enlarged Headphone-Girl Center Label + Platinum Tonearm */}
        <div className="launch-disc-assembly meiyitou-disc-assembly">
          <div className="launch-disc-rotor meiyitou-disc-rotor">
            <svg viewBox="0 0 200 200" className="launch-disc-svg" aria-hidden="true">
              <defs>
                <radialGradient id="launchObsidian" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#232836" />
                  <stop offset="44%" stopColor="#12151e" />
                  <stop offset="78%" stopColor="#191e2a" />
                  <stop offset="96%" stopColor="#090b10" />
                  <stop offset="100%" stopColor="#2f3748" />
                </radialGradient>
                <linearGradient id="launchSheen" x1="12%" y1="8%" x2="88%" y2="92%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                  <stop offset="38%" stopColor="rgba(255,255,255,0.04)" />
                  <stop offset="48%" stopColor="rgba(220,235,255,0.34)" />
                  <stop offset="54%" stopColor="rgba(255,255,255,0.06)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
                <clipPath id="launchCenterAvatarClip">
                  <circle cx="100" cy="100" r="44" />
                </clipPath>
              </defs>

              <circle
                cx="100"
                cy="100"
                r="96"
                fill="url(#launchObsidian)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.1"
              />
              {[87, 81, 75, 69, 63, 57, 51].map((r) => (
                <circle
                  key={r}
                  cx="100"
                  cy="100"
                  r={r}
                  fill="none"
                  stroke="rgba(255,255,255,0.085)"
                  strokeWidth="0.7"
                />
              ))}
              <circle
                cx="100"
                cy="100"
                r="66"
                fill="none"
                stroke="rgba(206,224,255,0.2)"
                strokeWidth="0.9"
              />
              <circle cx="100" cy="100" r="95.5" fill="url(#launchSheen)" />

              {/* Crisp Pearl-White Center Record Label featuring the Enlarged Headphone Girl */}
              <circle cx="100" cy="100" r="46" fill="#fcfcfd" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />
              <image
                href={brandAvatarUrl}
                x="56"
                y="56"
                width="88"
                height="88"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#launchCenterAvatarClip)"
              />
              <circle cx="100" cy="100" r="44.5" fill="none" stroke="rgba(16,18,26,0.28)" strokeWidth="1.1" />
              <circle cx="100" cy="100" r="3.6" fill="#0d0f14" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
            </svg>
          </div>

          {/* Brushed Platinum-Silver Tonearm */}
          <svg viewBox="0 0 80 140" className="launch-tonearm-svg" aria-hidden="true">
            <defs>
              <linearGradient id="launchArmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="52%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#7c879c" />
              </linearGradient>
            </defs>
            <circle cx="56" cy="22" r="12" fill="rgba(18,22,30,0.92)" stroke="url(#launchArmGrad)" strokeWidth="1.6" />
            <circle cx="56" cy="22" r="4.5" fill="url(#launchArmGrad)" />
            <path
              d="M56 26 L48 92 L26 116"
              fill="none"
              stroke="url(#launchArmGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="16"
              y="112"
              width="14"
              height="7"
              rx="2.5"
              transform="rotate(-42 23 115)"
              fill="#f1f5f9"
            />
          </svg>
        </div>

        {/* Brand Wordmark */}
        <div className="launch-brand-block">
          <h1 className="launch-wordmark meiyitou-launch-wordmark">没意头音乐播放器</h1>
          <div className="launch-divider meiyitou-launch-divider" aria-hidden="true" />
          <p className="launch-tagline">MEIYITOU AUDIO · LIQUID GLASS &amp; VINYL</p>
        </div>

        {/* Liquid Glass Entrance Trigger */}
        <div className="launch-enter-slot">
          <button
            type="button"
            className="launch-enter-btn meiyitou-enter-btn"
            onClick={handleEnter}
            disabled={phase !== 'ready'}
            tabIndex={phase === 'ready' ? 0 : -1}
          >
            <span>进入音乐空间</span>
            <ArrowRight size={15} strokeWidth={2.1} className="launch-enter-arrow" />
          </button>
        </div>
      </div>
    </div>
  )
}
