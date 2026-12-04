import { Car, Computer, Headphones, Keyboard, Laptop, Monitor, PlugZap, Smartphone, Speaker, Tablet, Watch } from 'lucide-react'

const ICONS = { laptop: Laptop, desktop: Computer, car: Car, phone: Smartphone, tablet: Tablet, monitor: Monitor, keyboard: Keyboard, headphones: Headphones, earbuds: Headphones, speaker: Speaker, watch: Watch, charger: PlugZap }

// Real photo when uploaded; otherwise an honest "photo coming soon" tile — never a fake picture.
export function Media({ src, kind, alt = '', className = '', label = true }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={className} />
  const Icon = ICONS[kind] || Laptop
  return (
    <div className={'no-photo ' + className} role="img" aria-label={alt || 'Photo coming soon'}>
      <Icon strokeWidth={1.25} />
      {label && <span>Photo coming soon</span>}
    </div>
  )
}

// Brand logo, sized so square marks (Apple, HP, Dell…) look as big as wide wordmarks.
export function BrandLogo({ brand, className = '' }) {
  if (!brand.logo) return <span className={'brand-text ' + className}>{brand.name}</span>
  return (
    <img
      src={brand.logo} alt={brand.name} className={'brand-logo ' + className} loading="lazy"
      onLoad={(e) => { const r = e.target.naturalWidth / e.target.naturalHeight; e.target.dataset.shape = r < 1.4 ? 'square' : r < 2.4 ? 'mid' : 'wide' }}
    />
  )
}
