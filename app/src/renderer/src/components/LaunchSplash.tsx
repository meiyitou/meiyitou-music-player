import React, { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Copy, Minus, Square, X } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import brandAvatarUrl from '../assets/brand-avatar.png'
import splashHeroUrl from '../assets/splash-hero.jpg'

interface LaunchSplashProps {
  onEntered: () => void
}

/**
 * 没意头音乐播放器 — Animated Sakuga Ink-Sketch × Luminous Pearl-Glass Launch Screen:
 * Features the user's expressive starburst-eye ink illustration brought to life with
 * 60fps breathing kinetic motion, subtle 3D pointer parallax, rotating starburst eye glints,
 * chromatic anime shimmer, drifting ice-blue spark motes, and a frosted pearl entry dock.
 */
export const LaunchSplash: React.FC<LaunchSplashProps> = ({ onEntered }) => {
  const isMaximized = useAppStore((s) => s.isMaximized)
  const [phase, setPhase] = useState<'intro' | 'ready' | 'exiting'>('intro')
  const [tilt, setTilt] = useState<{ rx: number; ry: number; tx: number; ty: number }>({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0
  })

  useEffect(() => {
    const t = window.setTimeout(() => {
      setPhase((cur) => (cur === 'intro' ? 'ready' : cur))
    }, 520)
    return () => window.clearTimeout(t)
  }, [])

  const handleEnter = useCallback(() => {
    if (phase !== 'ready') return
    setPhase('exiting')
    window.setTimeout(() => {
      onEntered()
    }, 420)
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

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2
    const ny = (e.clientY / window.innerHeight - 0.5) * 2
    setTilt({
      rx: -ny * 4.5,
      ry: nx * 5.5,
      tx: nx * 10,
      ty: ny * 7
    })
  }, [])

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 })
  }, [])

  return (
    <div
      className={`launch-splash-overlay pearl-sakuga-splash is-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="没意头音乐播放器 启动画面"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Top draggable window bar */}
      <div className="launch-splash-dragbar pearl-splash-dragbar">
        <div className="pearl-splash-top-brand">
          <span className="pearl-splash-top-avatar">
            <img src={brandAvatarUrl} alt="没意头" draggable={false} />
          </span>
          <span className="pearl-splash-top-name">MEIYITOU AUDIO</span>
        </div>

        {!window.vinylAPI?.isMac && (
          <div className="launch-splash-win-ctrls">
            <button
              type="button"
              className="tb-icon-btn pearl-win-btn"
              onClick={() => void window.vinylAPI?.minimizeWindow()}
              title="最小化"
              aria-label="最小化"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className="tb-icon-btn pearl-win-btn"
              onClick={() => void window.vinylAPI?.maximizeWindow()}
              title={isMaximized ? '向下还原' : '最大化'}
              aria-label={isMaximized ? '向下还原' : '最大化'}
            >
              {isMaximized ? <Copy size={12} /> : <Square size={12} />}
            </button>
            <button
              type="button"
              className="tb-icon-btn pearl-win-btn close"
              onClick={() => void window.vinylAPI?.closeWindow()}
              title="关闭"
              aria-label="关闭"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Breathing Pastel Pearl Aurora Mesh Backdrop */}
      <div className="pearl-splash-mesh" aria-hidden="true">
        <span className="pearl-blob b1" />
        <span className="pearl-blob b2" />
        <span className="pearl-blob b3" />
      </div>

      {/* Floating Kinetic Ice-Blue Sketch Sparks */}
      <div className="pearl-spark-field" aria-hidden="true">
        <span className="pearl-spark s1" />
        <span className="pearl-spark s2" />
        <span className="pearl-spark s3" />
        <span className="pearl-spark s4" />
        <span className="pearl-spark s5" />
        <span className="pearl-spark s6" />
      </div>

      {/* Animated Centerpiece Artwork with Locked Starburst Eye Glints & Subtle Chromatic Pulse */}
      <div
        className="pearl-hero-stage"
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
            2
          )}deg) translate3d(${tilt.tx.toFixed(1)}px, ${tilt.ty.toFixed(1)}px, 0)`
        }}
      >
        <div className="pearl-hero-motion">
          {/* Subtle animated cyan-violet chromatic echo layer */}
          <img
            src={splashHeroUrl}
            alt=""
            aria-hidden="true"
            className="pearl-hero-art is-echo-cyan"
            draggable={false}
          />
          <img
            src={splashHeroUrl}
            alt=""
            aria-hidden="true"
            className="pearl-hero-art is-echo-violet"
            draggable={false}
          />

          {/* Main high-contrast ink illustration */}
          <img
            src={splashHeroUrl}
            alt="没意头音乐播放器"
            className="pearl-hero-art is-main"
            draggable={false}
          />

          {/* Kinetic light sweep sheen across the sketch */}
          <div className="pearl-hero-sheen" aria-hidden="true" />

          {/* Animated Starburst Glints Locked to Both Spiked Star Pupils */}
          <svg
            viewBox="0 0 100 100"
            className="pearl-eye-star is-right-eye"
            aria-hidden="true"
          >
            <path
              d="M50 4 L57 40 L94 50 L57 60 L50 96 L43 60 L6 50 L43 40 Z"
              fill="url(#eyeStarGradR)"
            />
            <defs>
              <radialGradient id="eyeStarGradR" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="48%" stopColor="#93c5fd" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>

          <svg
            viewBox="0 0 100 100"
            className="pearl-eye-star is-left-eye"
            aria-hidden="true"
          >
            <path
              d="M50 6 L57 41 L92 50 L57 59 L50 94 L43 59 L8 50 L43 41 Z"
              fill="url(#eyeStarGradL)"
            />
            <defs>
              <radialGradient id="eyeStarGradL" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="48%" stopColor="#bae6fd" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Bottom Floating Luminous Pearl-Glass Entry Dock */}
      <div className="pearl-splash-dock">
        <div className="pearl-splash-dock-brand">
          <div className="pearl-splash-dock-title">没意头音乐播放器</div>
          <div className="pearl-splash-dock-sub">PEARL GLASS STUDIO · HI-FI AUDIO</div>
        </div>

        <button
          type="button"
          className="pearl-enter-btn"
          onClick={handleEnter}
          disabled={phase !== 'ready'}
          tabIndex={phase === 'ready' ? 0 : -1}
        >
          <span>进入音乐空间</span>
          <ArrowRight size={15} strokeWidth={2.2} className="launch-enter-arrow" />
        </button>
      </div>
    </div>
  )
}
