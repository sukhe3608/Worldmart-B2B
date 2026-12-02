// ============================================================
// HeroAdBanner — Full-Bleed E-Commerce Style Ad Banner Carousel
// Produces rich, animated promotional slides for portal categories
// and products, styled like modern B2B/e-commerce hero banners.
// ============================================================
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, PRODUCTS, formatINR } from '@/fixtures/seed'
import {
  ArrowRightIcon,
  CategoryIcon,
  ChevronRightIcon,
  ProductArtwork,
} from '@/components/Icons'
import './ad-banner.css'

export interface EcommerceSlide {
  id: string
  categoryId: string
  categoryName: string
  eyebrow: string
  headline: string
  offerTag: string
  description: string
  priceHighlight: string
  dispatchInfo: string
  themeClass: string
  ctaLabel: string
  ctaTo: string
  enquireTitle: string
}

const SLIDE_THEMES: Record<string, string> = {
  'CAT-09': 'slide-theme-emerald',
  'CAT-03': 'slide-theme-steel',
  'CAT-02': 'slide-theme-indigo',
  'CAT-04': 'slide-theme-amber',
  'CAT-01': 'slide-theme-navy',
  'CAT-05': 'slide-theme-plum',
  'CAT-06': 'slide-theme-forest',
  'CAT-07': 'slide-theme-teal',
}

const SUPPLIER_NAMES: Record<string, string> = {
  'S-001': 'PolyTech Polymers India',
  'U-003': 'Packwell Cartons Pvt Ltd',
}

function buildEcommerceSlides(): EcommerceSlide[] {
  const productSlides: EcommerceSlide[] = PRODUCTS.map((prod, idx) => {
    const cat = CATEGORIES.find(c => c.id === prod.categoryId)
    const seller = SUPPLIER_NAMES[prod.sellerId] ?? 'Verified Supplier'
    const priceHighlight =
      prod.priceType === 'fixed' && prod.price
        ? `${formatINR(prod.price)} / ${prod.unit}`
        : 'Bulk RFQ Pricing'

    return {
      id: `SLIDE-${prod.id}`,
      categoryId: prod.categoryId,
      categoryName: cat?.name ?? 'Featured',
      eyebrow: idx === 0 ? 'SPONSORED SPOTLIGHT · DEMO AD' : `${(cat?.name ?? 'CATEGORY').toUpperCase()} · DEMO AD`,
      headline: prod.name,
      offerTag: `MOQ ${prod.moq} ${prod.unit}`,
      description: `${seller} · Direct dispatch from ${prod.dispatchLocation} in ${prod.dispatchDays} days.`,
      priceHighlight,
      dispatchInfo: `${prod.stockQty.toLocaleString('en-IN')} ${prod.unit} ready stock`,
      themeClass: SLIDE_THEMES[prod.categoryId] ?? 'slide-theme-navy',
      ctaLabel: prod.priceType === 'fixed' ? 'Buy / View Deal' : 'View & Request Quote',
      ctaTo: `/products/${prod.id}`,
      enquireTitle: prod.name,
    }
  })

  const coveredCats = new Set(PRODUCTS.map(p => p.categoryId))
  const categorySlides: EcommerceSlide[] = CATEGORIES.filter(
    c => c.status === 'active' && !coveredCats.has(c.id),
  )
    .slice(0, 4)
    .map(cat => ({
      id: `SLIDE-${cat.id}`,
      categoryId: cat.id,
      categoryName: cat.name,
      eyebrow: 'CATEGORY AD · DEMO',
      headline: `Source ${cat.name} Direct from Manufacturers`,
      offerTag: `${(cat.productCount ?? 100).toLocaleString('en-IN')}+ Items`,
      description: cat.description ?? 'Compare wholesale rates, MOQs, and verified supplier profiles.',
      priceHighlight: 'Factory-Direct Rates',
      dispatchInfo: 'Pan-India B2B logistics',
      themeClass: SLIDE_THEMES[cat.id] ?? 'slide-theme-navy',
      ctaLabel: `Shop ${cat.name.split(' ')[0]}`,
      ctaTo: `/products?cat=${cat.id}`,
      enquireTitle: cat.name,
    }))

  return [...productSlides, ...categorySlides]
}

const SLIDES = buildEcommerceSlides()
const AUTO_INTERVAL_MS = 4500

interface HeroAdBannerProps {
  activeCategoryId: string | null
  onEnquire: (productName: string) => void
  onSelectCategory: (catId: string) => void
}

export default function HeroAdBanner({
  activeCategoryId,
  onEnquire,
  onSelectCategory,
}: HeroAdBannerProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!activeCategoryId) return
    const matchIdx = SLIDES.findIndex(s => s.categoryId === activeCategoryId)
    if (matchIdx !== -1) setIndex(matchIdx)
  }, [activeCategoryId])

  useEffect(() => {
    if (paused || reducedMotion) return
    const timer = window.setInterval(() => {
      setIndex(prev => (prev + 1) % SLIDES.length)
    }, AUTO_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [paused, reducedMotion])

  const slide = SLIDES[index] ?? SLIDES[0]

  function goPrev() {
    setIndex(prev => (prev - 1 + SLIDES.length) % SLIDES.length)
  }

  function goNext() {
    setIndex(prev => (prev + 1) % SLIDES.length)
  }

  return (
    <div
      className={`ecom-banner ${slide.themeClass}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured B2B product and category advertisements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Animated ambient shapes */}
      <div className="ecom-banner-glow" aria-hidden="true" />

      {/* Left / Right edge navigation arrows */}
      <button
        type="button"
        className="ecom-arrow ecom-arrow-prev"
        onClick={goPrev}
        aria-label="Previous advertisement"
      >
        <ChevronRightIcon size={18} style={{ transform: 'rotate(180deg)' }} />
      </button>
      <button
        type="button"
        className="ecom-arrow ecom-arrow-next"
        onClick={goNext}
        aria-label="Next advertisement"
      >
        <ChevronRightIcon size={18} />
      </button>

      {/* Active Slide Content */}
      <div key={slide.id} className="ecom-slide">
        <div className="ecom-slide-copy">
          <div className="ecom-eyebrow-row">
            <span className="ecom-pill">
              <span className="ecom-live-dot" aria-hidden="true" />
              {slide.eyebrow}
            </span>
            <span className="ecom-offer-tag">{slide.offerTag}</span>
          </div>

          <h1 className="ecom-headline">{slide.headline}</h1>
          <p className="ecom-desc">{slide.description}</p>

          <div className="ecom-price-row">
            <span className="ecom-price">{slide.priceHighlight}</span>
            <span className="ecom-dispatch">· {slide.dispatchInfo}</span>
          </div>

          <div className="ecom-cta-row">
            <Link to={slide.ctaTo} className="btn btn-primary">
              {slide.ctaLabel} <ArrowRightIcon size={15} />
            </Link>
            <button
              type="button"
              className="btn ecom-btn-outline"
              onClick={() => onEnquire(slide.enquireTitle)}
            >
              Get Bulk Quote
            </button>
          </div>
        </div>

        {/* Visual Product / Category Showcase */}
        <div className="ecom-slide-visual" aria-hidden="true">
          <div className="ecom-visual-ring" />
          <div className="ecom-visual-card">
            <div className="ecom-visual-cat">
              <CategoryIcon categoryId={slide.categoryId} size={14} />
              <span>{slide.categoryName}</span>
            </div>
            <div className="ecom-visual-art">
              <ProductArtwork categoryId={slide.categoryId} />
            </div>
            <div className="ecom-visual-foot">
              <span>{slide.offerTag}</span>
              <span className="ecom-visual-price">{slide.priceHighlight}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Slide Tabs / Dots + Category Marquee */}
      <div className="ecom-banner-footer">
        <div className="ecom-dots" role="tablist" aria-label="Advertisement slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.headline}`}
              className={`ecom-dot${i === index ? ' active' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>

        <div className="ecom-ticker" aria-label="Promoted portal categories">
          <div className="ecom-ticker-track">
            {[...CATEGORIES, ...CATEGORIES].map((cat, idx) => (
              <button
                key={`${cat.id}-${idx}`}
                type="button"
                className="ecom-ticker-chip"
                onClick={() => onSelectCategory(cat.id)}
              >
                <CategoryIcon categoryId={cat.id} size={12} />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Auto-advance progress bar */}
      {!paused && !reducedMotion && (
        <div className="ecom-progress" aria-hidden="true">
          <div key={`prog-${slide.id}`} className="ecom-progress-fill" />
        </div>
      )}
    </div>
  )
}
