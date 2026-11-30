import type { MascotPose } from '@/components/mascot/mascot.config'

// The Mr. DAR scroll story on the home page: one step per scroll stop.
// Copy lives in STR[lang].story (src/i18n.js); this file holds what does not change with language.

// img: when the photo is not CODE.jpg; null shows the category icon instead of a photo.
export type StoryProduct = { id: string; code: string; brand: 'total' | 'jadever'; name: string; img?: string | null }

// Real catalogue products with small official photos (public/products/catalog/CODE.webp).
// Electrical, plumbing and building materials are shop categories; they will fill up once DAR
// sends its own product lists, so those steps also offer an "Ask Mr. DAR" link.
const p = (id: string, code: string, brand: StoryProduct['brand'], name: string, img?: string | null): StoryProduct => ({ id, code, brand, name, img })

export type StoryStep = {
  id: 'welcome' | 'tools' | 'electrical' | 'plumbing' | 'building' | 'painting' | 'appliances' | 'visit'
  pose: MascotPose
  // A second pose that follows the first after a short beat (thumbs up, then point to the button).
  then?: MascotPose
  products?: StoryProduct[]
  // Where the main button goes: a shop category (ask: also show an "Ask Mr. DAR" link), or the contact page.
  cta: { kind: 'shop'; cat?: string; ask?: boolean } | { kind: 'ask' }
}

export const STORY: StoryStep[] = [
  { id: 'welcome', pose: 'wave', cta: { kind: 'shop' } },
  {
    id: 'tools', pose: 'tools', cta: { kind: 'shop', cat: 'tools' },
    products: [
      p('total-total-rotary-hammer-sds-plus-800w-th308268', 'TH308268', 'total', 'Rotary Hammer SDS-Plus 800W'),
      p('jadever-cordless-screwdriver-jadever-jdcv4401', 'JDCV4401', 'jadever', 'Cordless Screwdriver'),
      p('total-mini-grinder-total-tg513326', 'TG513326', 'total', 'Mini Grinder'),
    ],
  },
  {
    id: 'electrical', pose: 'electrical', cta: { kind: 'shop', cat: 'electrical', ask: true },
    products: [
      p('total-socket-tester-total-tesst30002', 'TESST30002', 'total', 'Socket Tester'),
      p('jadever-non-contact-ac-voltage-detector-jadever-jdtp3501', 'JDTP3501', 'jadever', 'Non-Contact AC Voltage Detector'),
      p('total-electric-soldering-iron-60w-total-tet2606', 'TET2606', 'total', 'Electric Soldering Iron 60W'),
    ],
  },
  // DESIGN PREVIEW (2026-11-23, the user asked to see the step filled): stand-in items from the
  // catalogue until DAR sends its plumbing list. Swap these for DAR's own plumbing products.
  {
    id: 'plumbing', pose: 'plumbing', cta: { kind: 'shop', cat: 'plumbing', ask: true },
    products: [
      p('jadever-drain-auger-jadever-jddd3345', 'JDDD3345', 'jadever', 'Drain Auger', null),
      p('total-2-way-hose-connector-total-thhc1202', 'THHC1202', 'total', '2-Way Hose Connector'),
      p('total-hose-reel-total-thhr40122', 'THHR40122', 'total', 'Hose Reel', '/products/catalog/THHR40122.webp'),
    ],
  },
  {
    id: 'building', pose: 'building-materials', cta: { kind: 'shop', cat: 'building', ask: true },
    products: [
      p('jadever-wheelbarrow-jadever-jdwb1f01', 'JDWB1F01', 'jadever', 'Wheelbarrow'),
      p('total-hand-level-10cm-total-tmt20105m', 'TMT20105M', 'total', 'Hand Level 10cm'),
    ],
  },
  // Painting is coming soon to the shop. DESIGN PREVIEW: TOTAL painting tools from the catalogue
  // stand in until DAR sends its painting list.
  {
    id: 'painting', pose: 'paint', cta: { kind: 'ask' },
    products: [
      p('total-air-spray-gun-total-tat10605', 'TAT10605', 'total', 'Air Spray Gun'),
      p('total-floor-based-spray-gun-total-tt5006', 'TT5006', 'total', 'Floor-Based Spray Gun'),
    ],
  },
  { id: 'appliances', pose: 'appliances', cta: { kind: 'shop', cat: 'appliances', ask: true } },
  // The pointing pose that used to follow was removed on 2026-11-23 (the user said it looked wrong).
  { id: 'visit', pose: 'thumbs-up', cta: { kind: 'shop' } },
]
