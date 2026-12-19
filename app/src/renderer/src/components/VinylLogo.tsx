import React from 'react'
import brandAvatarUrl from '../assets/brand-avatar.png'

interface VinylLogoProps {
  size?: number
  showWordmark?: boolean
  className?: string
}

/**
 * 没意头音乐播放器 Signature Brand Lockup:
 * Enlarged monochrome headphone-girl collector's avatar framed in a crisp
 * liquid-glass bezel paired with editorial typography.
 */
export const VinylLogo: React.FC<VinylLogoProps> = ({
  size = 28,
  showWordmark = true,
  className = ''
}) => {
  // Make the custom avatar slightly larger & bolder than the original small SVG icon
  const displaySize = Math.round(size * 1.28)

  return (
    <span className={`vinyl-brand-lockup meiyitou-brand-lockup ${className}`}>
      <span
        className="meiyitou-avatar-badge"
        style={{ width: displaySize, height: displaySize }}
        aria-hidden="true"
      >
        <img
          src={brandAvatarUrl}
          alt=""
          className="meiyitou-avatar-img"
          draggable={false}
        />
      </span>

      {showWordmark && (
        <span className="vinyl-brand-wordmark meiyitou-brand-wordmark">
          <span className="vinyl-brand-word meiyitou-brand-word">没意头音乐播放器</span>
          <span className="vinyl-brand-dot meiyitou-brand-dot" aria-hidden="true" />
        </span>
      )}
    </span>
  )
}
