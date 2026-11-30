// Product page copy (EN / FR / AR), written for people first and for search and AI answers second:
// what the product is, who it is for, where to buy it in Lebanon, and plain answers to common
// questions. No technical specs are invented; buyers are pointed to WhatsApp for full specs.
// The Arabic is a draft for native review.
import type { Lang } from './seo'
import type { Product } from './products-data'
import { BRAND_NAME, money } from './products-data'

const CATS: Record<string, [string, string, string]> = {
  tools: ['Tools', 'Outillage', 'العدّة'], power: ['Power Tools', 'Outillage électroportatif', 'العدّة الكهربائية'],
  accessories: ['Power Tool Accessories', 'Accessoires d’outillage', 'إكسسوارات العدّة'], hand: ['Hand Tools', 'Outillage à main', 'العدّة اليدوية'],
  measure: ['Measuring Tools', 'Instruments de mesure', 'أدوات القياس'], garden: ['Garden Tools', 'Outils de jardin', 'عدّة الحديقة'],
  construction: ['Small Construction Equipment', 'Petit matériel de chantier', 'معدّات بناء صغيرة'], welding: ['Welding Machines', 'Postes à souder', 'ماكينات التلحيم'],
  air: ['Air Tools', 'Outils pneumatiques', 'عدّة الهوا'], safety: ['Safety Products', 'Équipements de sécurité', 'معدّات السلامة'],
  generators: ['Generators', 'Groupes électrogènes', 'المولّدات'], pumps: ['Water Pumps', 'Pompes à eau', 'مضخّات المي'],
  electrical: ['Electrical', 'Électricité', 'الكهربا'], plumbing: ['Plumbing', 'Plomberie', 'السمكرة'],
  building: ['Building Materials', 'Matériaux de construction', 'مواد البناء'], appliances: ['Home Appliances', 'Électroménager', 'الأدوات المنزلية'],
}
export const catName = (cat: string, lang: Lang) => (CATS[cat] ?? CATS.tools)[lang === 'en' ? 0 : lang === 'fr' ? 1 : 2]

const USE: Record<string, [string, string, string]> = {
  power: ['drilling, cutting, grinding and fixing, on site and at home', 'le perçage, la découpe, le meulage et la fixation, sur chantier comme à la maison', 'الحفر والقص والجلخ والتثبيت، بالورشة وبالبيت'],
  accessories: ['getting the best from your power tools, with the right bit, disc or blade for the material', 'tirer le meilleur de vos outils, avec le bon foret, disque ou lame pour chaque matériau', 'الاستفادة من عدّتك الكهربائية، مع البنطة أو الديسك أو الشفرة المناسبة لكل مادة'],
  hand: ['everyday repairs, assembly and maintenance', 'les réparations, le montage et l’entretien de tous les jours', 'التصليحات والتركيب والصيانة كل يوم'],
  measure: ['measuring, levelling and marking accurately before you cut or fix', 'mesurer, mettre à niveau et tracer avec précision avant de couper ou fixer', 'القياس والتسوية والتعليم بدقة قبل القص أو التثبيت'],
  garden: ['garden care, watering and outdoor work', 'l’entretien du jardin, l’arrosage et les travaux extérieurs', 'الاهتمام بالحديقة والسقاية والشغل برّا'],
  construction: ['site work such as mixing, compacting and handling materials', 'les travaux de chantier : malaxage, compactage et manutention', 'شغل الورش متل الخلط والدكّ ونقل المواد'],
  welding: ['welding and metal work', 'la soudure et la métallerie', 'التلحيم وشغل الحديد'],
  air: ['compressed-air jobs such as inflating, spraying and blowing', 'les travaux à air comprimé : gonflage, pulvérisation et soufflage', 'شغل الهوا المضغوط متل النفخ والرش'],
  safety: ['protecting you on the job, from head to toe', 'vous protéger sur le chantier, de la tête aux pieds', 'حمايتك بالشغل من راسك لإجريك'],
  generators: ['backup power at home and on site', 'l’alimentation de secours à la maison et sur chantier', 'كهربا احتياط بالبيت وبالورشة'],
  pumps: ['moving water at home, in the garden and on site', 'le pompage de l’eau à la maison, au jardin et sur chantier', 'نقل المي بالبيت والحديقة والورشة'],
  electrical: ['electrical installation and repair work', 'les installations et réparations électriques', 'التمديدات والتصليحات الكهربائية'],
  plumbing: ['plumbing installation and repairs', 'l’installation et la réparation de plomberie', 'تمديدات وتصليحات السمكرة'],
  building: ['building and finishing work', 'les travaux de construction et de finition', 'شغل البناء والتشطيب'],
  appliances: ['everyday life at home', 'le quotidien à la maison', 'الحياة اليومية بالبيت'],
}
const use = (cat: string, lang: Lang) => (USE[cat] ?? USE.hand)[lang === 'en' ? 0 : lang === 'fr' ? 1 : 2]

export const UI = {
  en: {
    home: 'Home', shop: 'Shop', model: 'Model', brand: 'Brand', category: 'Category', availability: 'Availability', warranty: 'Warranty',
    availabilityV: 'Online and in store', warrantyV: 'Manufacturer’s warranty', from: 'from', usd: 'USD',
    priceNote: 'Price in US dollars. We confirm stock and the final price on WhatsApp before you pay.',
    add: 'Add to order', added: 'Added to your order', viewOrder: 'View your order', askWa: 'Ask on WhatsApp',
    trust: ['Genuine, official partner', 'Delivery across Lebanon', 'Pickup at Sfeir Raya Center'],
    descH: 'About this product', detailsH: 'Details', faqH: 'Questions about this product', relatedH: 'You may also need',
    mrH: 'Not sure it’s the right one?', mrBody: 'Tell Mr. DAR what you’re working on and our team will recommend the right tool.', mrBtn: 'Ask Mr. DAR on WhatsApp',
    photoSoon: 'Photo coming soon', qty: 'Quantity', back: 'Back to the shop', specsAsk: 'Need full specs? Ask us on WhatsApp.',
    waAsk: 'Hello DAR Building Materials, is this available?',
  },
  fr: {
    home: 'Accueil', shop: 'Boutique', model: 'Modèle', brand: 'Marque', category: 'Catégorie', availability: 'Disponibilité', warranty: 'Garantie',
    availabilityV: 'En ligne et en boutique', warrantyV: 'Garantie du fabricant', from: 'dès', usd: 'USD',
    priceNote: 'Prix en dollars US. Nous confirmons le stock et le prix final sur WhatsApp avant le paiement.',
    add: 'Ajouter à la commande', added: 'Ajouté à votre commande', viewOrder: 'Voir la commande', askWa: 'Demander sur WhatsApp',
    trust: ['Authentique, partenaire officiel', 'Livraison dans tout le Liban', 'Retrait au Sfeir Raya Center'],
    descH: 'À propos de ce produit', detailsH: 'Détails', faqH: 'Questions sur ce produit', relatedH: 'Vous aurez peut-être besoin de',
    mrH: 'Pas sûr que ce soit le bon ?', mrBody: 'Dites à Mr. DAR sur quoi vous travaillez : notre équipe vous conseille le bon outil.', mrBtn: 'Demander à Mr. DAR sur WhatsApp',
    photoSoon: 'Photo bientôt', qty: 'Quantité', back: 'Retour à la boutique', specsAsk: 'Besoin de la fiche technique ? Demandez-nous sur WhatsApp.',
    waAsk: 'Bonjour DAR Building Materials, ce produit est-il disponible ?',
  },
  ar: {
    home: 'الرئيسية', shop: 'المتجر', model: 'الموديل', brand: 'الماركة', category: 'الفئة', availability: 'التوفّر', warranty: 'الكفالة',
    availabilityV: 'أونلاين وبالمحل', warrantyV: 'كفالة الشركة المصنّعة', from: 'ابتداءً من', usd: 'دولار',
    priceNote: 'الأسعار بالدولار الأميركي. منأكّد التوفّر والسعر النهائي عالواتساب قبل الدفع.',
    add: 'زيد عالطلب', added: 'انزاد عطلبك', viewOrder: 'شوف طلبك', askWa: 'اسأل عالواتساب',
    trust: ['أصلي، شريك رسمي', 'توصيل لكل لبنان', 'استلام من سنتر صفير رايا'],
    descH: 'عن هالمنتج', detailsH: 'التفاصيل', faqH: 'أسئلة عن هالمنتج', relatedH: 'يمكن تحتاج كمان',
    mrH: 'مش متأكد إذا هيدا المناسب؟', mrBody: 'خبّر مستر دار شو عم تشتغل، وفريقنا بينصحك بالعدّة المناسبة.', mrBtn: 'اسأل مستر دار عالواتساب',
    photoSoon: 'الصورة قريباً', qty: 'الكمية', back: 'رجوع للمتجر', specsAsk: 'بدك المواصفات الكاملة؟ اسألنا عالواتساب.',
    waAsk: 'مرحبا DAR Building Materials، هالمنتج متوفّر؟',
  },
}

const brandLine = (b: string, lang: Lang) => {
  const n = BRAND_NAME[b] ?? b
  if (b === 'total' || b === 'jadever') return {
    en: `${n} is a professional tools brand, and DAR Building Materials is an official ${n} partner in Lebanon, so you get a genuine product with the manufacturer’s warranty.`,
    fr: `${n} est une marque d’outillage professionnel, et DAR Building Materials est partenaire officiel ${n} au Liban : vous recevez un produit authentique, avec la garantie du fabricant.`,
    ar: `${n} ماركة عدّة احترافية، وDAR Building Materials شريك رسمي لـ${n} بلبنان، يعني بتاخد منتج أصلي مع كفالة الشركة.`,
  }[lang]
  return { en: `A genuine ${n} product, sold by DAR Building Materials in Beirut.`, fr: `Un produit ${n} authentique, vendu par DAR Building Materials à Beyrouth.`, ar: `منتج ${n} أصلي، من DAR Building Materials ببيروت.` }[lang]
}

export function describe(p: Product, lang: Lang) {
  const b = BRAND_NAME[p.brand] ?? p.brand, code = p.code ? (lang === 'ar' ? ` (موديل ${p.code})` : lang === 'fr' ? ` (modèle ${p.code})` : ` (model ${p.code})`) : ''
  const c = catName(p.cat, lang)
  return {
    en: [
      `The ${b} ${p.name}${code} is part of the ${c} range at DAR Building Materials, made for ${use(p.cat, lang)}.`,
      brandLine(p.brand, lang),
      `Order it online and we deliver across Lebanon, or pick it up at our shop in Sfeir Raya Center, Beirut. Not sure it fits your job? Ask Mr. DAR on WhatsApp and our team will advise you.`,
    ],
    fr: [
      `Le ${p.name} ${b}${code} fait partie de la gamme ${c} de DAR Building Materials, conçu pour ${use(p.cat, lang)}.`,
      brandLine(p.brand, lang),
      `Commandez-le en ligne et nous livrons partout au Liban, ou retirez-le à notre boutique au Sfeir Raya Center, Beyrouth. Un doute ? Demandez à Mr. DAR sur WhatsApp, notre équipe vous conseille.`,
    ],
    ar: [
      `${p.name} من ${b}${code} من تشكيلة ${c} عند DAR Building Materials، معمول لـ${use(p.cat, lang)}.`,
      brandLine(p.brand, lang),
      `اطلبه أونلاين ومنوصّلك لكل لبنان، أو استلمه من محلّنا بسنتر صفير رايا، بيروت. مش متأكد إذا بيناسب شغلك؟ اسأل مستر دار عالواتساب وفريقنا بينصحك.`,
    ],
  }[lang]
}

// Short answers people (and AI answer engines) look for about one product.
export function productFaq(p: Product, lang: Lang): [string, string][] {
  const b = BRAND_NAME[p.brand] ?? p.brand, price = `$${money(p.refPrice)}${p.refPriceMax ? `–$${money(p.refPriceMax)}` : ''}`
  const official = p.brand === 'total' || p.brand === 'jadever'
  return {
    en: [
      [`Where can I buy the ${b} ${p.name} in Lebanon?`, `At DAR Building Materials: order online on this page with delivery across Lebanon, or buy it at the shop in Sfeir Raya Center, Beirut.`],
      [`Is this ${b} product genuine?`, official ? `Yes. DAR Building Materials is an official ${b} partner, and the product comes with the manufacturer’s warranty.` : `Yes. DAR Building Materials sells genuine products only.`],
      [`How much is the ${p.name}?`, `${price} (US dollars). We confirm stock and the final price on WhatsApp before you pay.`],
      [`Do you deliver it?`, `Yes, across Lebanon in 2 to 5 days, for a flat $5 delivery fee. You can also pick it up for free at Sfeir Raya Center, Beirut.`],
    ],
    fr: [
      [`Où acheter le ${p.name} ${b} au Liban ?`, `Chez DAR Building Materials : commandez en ligne sur cette page avec livraison partout au Liban, ou achetez-le à la boutique au Sfeir Raya Center, Beyrouth.`],
      [`Ce produit ${b} est-il authentique ?`, official ? `Oui. DAR Building Materials est partenaire officiel ${b}, et le produit est couvert par la garantie du fabricant.` : `Oui. DAR Building Materials ne vend que des produits authentiques.`],
      [`Combien coûte le ${p.name} ?`, `${price} (dollars US). Nous confirmons le stock et le prix final sur WhatsApp avant le paiement.`],
      [`Livrez-vous ce produit ?`, `Oui, partout au Liban en 2 à 5 jours, forfait de livraison de 5 $. Retrait gratuit au Sfeir Raya Center, Beyrouth.`],
    ],
    ar: [
      [`وين فيني اشتري ${p.name} من ${b} بلبنان؟`, `عند DAR Building Materials: اطلبه أونلاين من هالصفحة مع توصيل لكل لبنان، أو اشتريه من المحل بسنتر صفير رايا، بيروت.`],
      [`هالمنتج من ${b} أصلي؟`, official ? `أكيد. DAR Building Materials شريك رسمي لـ${b}، والمنتج عليه كفالة الشركة.` : `أكيد. DAR Building Materials بتبيع منتجات أصلية بس.`],
      [`قدّيش سعر ${p.name}؟`, `${price} بالدولار. منأكّد التوفّر والسعر النهائي عالواتساب قبل الدفع.`],
      [`بتوصّلوه؟`, `إيه، لكل لبنان خلال 2 لـ5 أيام، بـ5$ توصيل ثابتين. وفيك تستلمه ببلاش من سنتر صفير رايا، بيروت.`],
    ],
  }[lang] as [string, string][]
}

// Mr. DAR's pose for each main group (used beside the advice box).
export const POSE_FOR: Record<string, string> = { electrical: 'electrical', plumbing: 'plumbing', building: 'building-materials', appliances: 'appliances' }
