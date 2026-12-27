import {
  heroSlides as defaultHeroSlides,
  editorialTiles as defaultEditorialTiles,
  lookbookItems as defaultLookbookItems,
} from '../data/designs.js'

export const DEFAULT_SITE_CONTENT = {
  // Homepage Section Headers
  latestSubheading: 'Wearable Stories, Crafted In India',
  latestTitle: 'Latest Releases',
  latestCta: 'View All Products',

  carouselSubheading: 'Fresh From Instagram',
  carouselTitle: 'Parnika & Luminous Tides',
  carouselCta: 'View All New Arrivals',

  featuredSubheading: 'Featured Collection',
  featuredCta: 'View All Products',

  collectionsTitle: 'Collections',
  collectionsCta: 'Explore Piece',

  lookbookTitle: 'Runway & Studio Looks',

  // About / Our Story Page
  aboutHeroSubheading: 'Our Story',
  aboutHeroTitle: 'Wearable Stories, Crafted In India',
  aboutHeroSubtitle:
    'Contemporary designer wear created in limited editions — where imagination meets individuality and timeless craft.',
  aboutBrandSubheading: 'The Label',
  aboutBrandTitle: 'Designed With Imagination. Created To Stand Apart.',
  aboutParagraph1:
    'Label by Niharika Badri crafts contemporary Indian clothing rooted in storytelling, luminous natural silks, and imaginative surface artistry. Each limited-edition piece is designed to feel personal — whether worn under daylight or softly glowing after dusk.',
  aboutParagraph2:
    'From the contemporary floral sarees of Parnika — Whispers of Nature to the deep-sea radium embroidery of Luminous Tides (spanning pure Chanderi silk sarees, women’s coords, and kidswear), every silhouette balances poetry with thoughtful tailoring.',
  aboutParagraph3:
    'Alongside the main label, Niharika collaborates with her art-to-wear sister label Kala by Niharika (@_kala_by_niharika) — translating original paintings from canvas onto limited-edition pure silk scarves.',
  aboutPillar1Title: 'Parnika — Sarees',
  aboutPillar1Text:
    'Whispers of Nature: earthy mustard, ivory, and deep emerald green sarees detailed with delicate floral artistry.',
  aboutPillar2Title: 'Luminous Tides',
  aboutPillar2Text:
    'Pure Chanderi silk pieces featuring pearl accents and glow-in-the-dark radium jellyfish and sea turtle embroidery.',
  aboutPillar3Title: 'Kala By Niharika',
  aboutPillar3Text:
    'From canvas to silk — limited-edition 20 × 20" wearable artwork scarves uniting fine art and slow fashion.',
  aboutAtelierSubheading: 'Craft & Atelier',
  aboutAtelierTitle: 'From Runway Archive To Custom Commissions',
  aboutAtelierText:
    'Every garment is thoughtfully crafted in limited quantities across mulberry silk, pure Chanderi silk, silk organza, bamboo cotton, and Giza cotton. Standard sizing (XS–XXL) and made-to-measure custom tailoring are available on order directly via WhatsApp or Instagram DM.',

  // Contact Page
  contactHeroSubheading: 'Get In Touch',
  contactHeroTitle: 'Contact & Custom Orders',
  contactHeroSubtitle:
    'For piece inquiries, bespoke sizing, or fashion design collaborations, reach out directly.',
  contactInfoSubheading: 'Inquiries',
  contactInfoTitle: 'Connect With Niharika',
  contactInfoText:
    'Reach out for pricing, ready-to-order pieces, custom colourways, styling requests, or collaborations.',
  contactCustomSubheading: 'Bespoke Commissions',
  contactCustomTitle: 'Request A Custom Design',
  contactCustomText:
    'Share your occasion, silhouette inspiration, or reference image. Niharika collaborates one-on-one on custom outfits, fabric selection, and sizing.',

  // Footer
  footerAboutHeading: 'About The Brand',
  footerAboutText:
    'Wearable stories, crafted in India. Label by Niharika Badri creates limited-edition contemporary designer wear — from Parnika floral sarees and Luminous Tides glow-in-the-dark Chanderi silk to tailored menswear, kidswear, and Kala by Niharika silk scarves.',
  footerNewsletterHeading: 'Newsletter',
  footerNewsletterText:
    'Subscribe to receive updates, private trunk show invites, and access to new edits.',
  footerCopyright: '© Niharika Badri',
  footerTagline: 'Handcrafted & Made To Order',
}

export const DEFAULT_HERO_SLIDES = defaultHeroSlides.map((slide) => ({
  ...slide,
  tag: '',
}))

export const DEFAULT_EDITORIAL_TILES = defaultEditorialTiles.map((tile) => ({
  ...tile,
  tag: '',
  ctaLabel: 'View Products',
}))

export const DEFAULT_LOOKBOOK_ITEMS = defaultLookbookItems
