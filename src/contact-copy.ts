// Contact page copy (2026-11-26 redesign): Mr. DAR is the WhatsApp icon. Form strings come from
// pages-i18n.js (PAGE[lang].contact); these are the new headings. The Arabic is a draft.
import type { Lang } from './seo'

export const CONTACT_COPY: Record<Lang, {
  metaTitle: string; metaDesc: string; kicker: string; title: string; titleHl: string; lead: string; waBtn: string; tapHint: string; replies: string
  cards: { wa: [string, string]; visit: [string, string]; hours: [string]; ig: [string, string] }
  formH: string; formLead: string; sent: string; helpH: string; help: [string, string, string][]
}> = {
  en: {
    metaTitle: 'Contact DAR Building Materials | WhatsApp, Shop in Sfeir Raya Center, Beirut',
    metaDesc: 'Contact DAR Building Materials on WhatsApp for orders, product advice, warranty and contractor quotes, or visit the shop at Sfeir Raya Center, Beirut, Lebanon.',
    kicker: 'Contact', title: 'Talk to', titleHl: 'Mr. DAR.', lead: 'Orders, product advice, warranty or a quote for your site: tap Mr. DAR and our team answers you on WhatsApp.',
    waBtn: 'Chat with Mr. DAR on WhatsApp', tapHint: 'Tap Mr. DAR to chat', replies: 'Usually replies within the day',
    cards: { wa: ['WhatsApp', 'The fastest way to reach us'], visit: ['Visit the shop', 'Sfeir Raya Center, Beirut, Lebanon'], hours: ['Opening hours'], ig: ['Instagram', '@dar.shop.tools'] },
    formH: 'Or send us a message', formLead: 'Fill this in and WhatsApp opens with your message ready. Press send and we reply as soon as we can.',
    sent: 'WhatsApp opened with your message. Press send there and we will reply soon.',
    helpH: 'We can help with', help: [['order', 'Your order', 'Questions about an order? Send your order number, for example DAR-261105-AB12.'], ['advice', 'Product advice', 'Tell us the job and we recommend the right tool.'], ['warranty', 'Warranty and repairs', 'Send a photo of the product, its label and your invoice.'], ['bulk', 'Contractors and bulk', 'Send your list and quantities for a quote.']],
  },
  fr: {
    metaTitle: 'Contacter DAR Building Materials | WhatsApp, boutique au Sfeir Raya Center, Beyrouth',
    metaDesc: 'Contactez DAR Building Materials sur WhatsApp pour vos commandes, conseils produits, garantie et devis chantier, ou passez à la boutique au Sfeir Raya Center, Beyrouth, Liban.',
    kicker: 'Contact', title: 'Parlez à', titleHl: 'Mr. DAR.', lead: 'Commande, conseil produit, garantie ou devis pour votre chantier : touchez Mr. DAR et notre équipe vous répond sur WhatsApp.',
    waBtn: 'Discuter avec Mr. DAR sur WhatsApp', tapHint: 'Touchez Mr. DAR pour discuter', replies: 'Répond généralement dans la journée',
    cards: { wa: ['WhatsApp', 'Le moyen le plus rapide'], visit: ['La boutique', 'Sfeir Raya Center, Beyrouth, Liban'], hours: ['Horaires'], ig: ['Instagram', '@dar.shop.tools'] },
    formH: 'Ou envoyez-nous un message', formLead: 'Remplissez ce formulaire : WhatsApp s’ouvre avec votre message prêt. Appuyez sur envoyer et nous répondons au plus vite.',
    sent: 'WhatsApp s’est ouvert avec votre message. Appuyez sur envoyer et nous répondrons vite.',
    helpH: 'Nous pouvons vous aider pour', help: [['order', 'Votre commande', 'Une question ? Envoyez votre numéro de commande, par exemple DAR-261105-AB12.'], ['advice', 'Conseil produit', 'Dites-nous le travail, nous recommandons le bon outil.'], ['warranty', 'Garantie et réparations', 'Envoyez une photo du produit, de son étiquette et votre facture.'], ['bulk', 'Professionnels et volumes', 'Envoyez votre liste et les quantités pour un devis.']],
  },
  ar: {
    metaTitle: 'اتصل بـDAR Building Materials | واتساب، المحل بسنتر صفير رايا، بيروت',
    metaDesc: 'تواصل مع DAR Building Materials عالواتساب للطلبيات، النصيحة، الكفالة وأسعار المتعهّدين، أو زور المحل بسنتر صفير رايا، بيروت، لبنان.',
    kicker: 'اتصل بنا', title: 'احكي مع', titleHl: 'مستر دار.', lead: 'طلبية، نصيحة عن منتج، كفالة أو سعر لورشتك: كبس على مستر دار وفريقنا بيجاوبك عالواتساب.',
    waBtn: 'احكي مع مستر دار عالواتساب', tapHint: 'كبس على مستر دار لتحكي معه', replies: 'عادةً منرد بنفس النهار',
    cards: { wa: ['واتساب', 'أسرع طريقة لتوصلنا'], visit: ['زور المحل', 'سنتر صفير رايا، بيروت، لبنان'], hours: ['الدوام'], ig: ['إنستغرام', '@dar.shop.tools'] },
    formH: 'أو بعتلنا رسالة', formLead: 'عبّي هالمعلومات وبيفتح الواتساب مع رسالتك جاهزة. كبس إرسال ومنرد بأسرع وقت.',
    sent: 'انفتح الواتساب مع رسالتك. كبس إرسال ومنرد عليك قريباً.',
    helpH: 'منساعدك بـ', help: [['order', 'طلبك', 'عندك سؤال عن طلب؟ بعات رقم الطلب، متل DAR-261105-AB12.'], ['advice', 'نصيحة عن منتج', 'خبّرنا شو الشغلة ومننصحك بالعدّة المناسبة.'], ['warranty', 'الكفالة والتصليح', 'بعات صورة للمنتج وللّيبل والفاتورة.'], ['bulk', 'المتعهّدين والكميات', 'بعات اللائحة والكميات لنعطيك سعر.']],
  },
}

// Contact page, second half (2026-11-26): where to find the shop and the questions people ask
// before they get in touch. The answers are visible and also sent to Google as FAQPage data.
export const CONTACT_MORE: Record<Lang, { home: string; crumb: string; findH: string; findBody: string; addrLabel: string; hoursLabel: string; dir: string; faqH: string; faqLead: string; faq: [string, string][] }> = {
  en: {
    home: 'Home', crumb: 'Contact',
    findH: 'Find the shop in Beirut', findBody: 'DAR Building Materials is at Sfeir Raya Center, Beirut. Come explore the full range in person, or order online and pick up your order free at the shop.',
    addrLabel: 'Address', hoursLabel: 'Opening hours', dir: 'Get directions',
    faqH: 'Before you get in touch', faqLead: 'Quick answers about reaching DAR Building Materials.',
    faq: [
      ['How do I contact DAR Building Materials?', 'The fastest way is WhatsApp: tap Mr. DAR on this page and your message is ready to send. You can also use the contact form, message @dar.shop.tools on Instagram, or visit the shop at Sfeir Raya Center, Beirut.'],
      ['Where is DAR Building Materials located?', 'DAR Building Materials is at Sfeir Raya Center, Beirut, Lebanon. Use “Get directions” on this page to open the location in Google Maps.'],
      ['How quickly does DAR reply on WhatsApp?', 'The team in Beirut usually replies within the day.'],
      ['Can I order by WhatsApp?', 'Yes. Add products to your order on the website and send it on WhatsApp, or simply message the product names and quantities. Stock and the final price are confirmed before you pay.'],
      ['Which languages can I use?', 'English, French or Arabic, on WhatsApp, in the form or at the shop.'],
      ['Can contractors ask for a quote?', 'Yes. Send your list of products and quantities on WhatsApp or through the form and DAR prepares a quote with stock and delivery across Lebanon.'],
    ],
  },
  fr: {
    home: 'Accueil', crumb: 'Contact',
    findH: 'Trouver la boutique à Beyrouth', findBody: 'DAR Building Materials se trouve au Sfeir Raya Center, Beyrouth. Venez découvrir toute la gamme sur place, ou commandez en ligne et retirez gratuitement en boutique.',
    addrLabel: 'Adresse', hoursLabel: 'Horaires', dir: 'Itinéraire',
    faqH: 'Avant de nous contacter', faqLead: 'Les réponses rapides pour joindre DAR Building Materials.',
    faq: [
      ['Comment contacter DAR Building Materials ?', 'Le plus rapide est WhatsApp : touchez Mr. DAR sur cette page, votre message est prêt. Vous pouvez aussi utiliser le formulaire, écrire à @dar.shop.tools sur Instagram ou passer au Sfeir Raya Center, Beyrouth.'],
      ['Où se trouve DAR Building Materials ?', 'Au Sfeir Raya Center, Beyrouth, Liban. Touchez « Itinéraire » pour ouvrir l’adresse dans Google Maps.'],
      ['DAR répond-il vite sur WhatsApp ?', 'L’équipe à Beyrouth répond en général dans la journée.'],
      ['Puis-je commander par WhatsApp ?', 'Oui. Ajoutez les produits à votre commande sur le site et envoyez-la sur WhatsApp, ou écrivez simplement les produits et quantités. Stock et prix final confirmés avant paiement.'],
      ['Dans quelle langue puis-je écrire ?', 'Anglais, français ou arabe, sur WhatsApp, dans le formulaire ou en boutique.'],
      ['Les entrepreneurs peuvent-ils demander un devis ?', 'Oui. Envoyez la liste et les quantités sur WhatsApp ou via le formulaire, DAR prépare un devis avec stock et livraison partout au Liban.'],
    ],
  },
  ar: {
    home: 'الرئيسية', crumb: 'اتصل بنا',
    findH: 'لاقي المحل ببيروت', findBody: 'DAR Building Materials بسنتر صفير رايا، بيروت. تعا اكتشف كل البضاعة شخصياً، أو اطلب أونلاين واستلم طلبك ببلاش من المحل.',
    addrLabel: 'العنوان', hoursLabel: 'الدوام', dir: 'الطريق عالخريطة',
    faqH: 'قبل ما تتواصل معنا', faqLead: 'أجوبة سريعة عن كيف توصل لـDAR Building Materials.',
    faq: [
      ['كيف بتواصل مع DAR Building Materials؟', 'أسرع شي الواتساب: كبس على مستر دار بهالصفحة ورسالتك بتكون جاهزة. وفيك تستعمل الفورم، تبعت لـ@dar.shop.tools عالإنستغرام، أو تزور المحل بسنتر صفير رايا، بيروت.'],
      ['وين محل DAR Building Materials؟', 'بسنتر صفير رايا، بيروت، لبنان. كبس «الطريق عالخريطة» ليفتح الموقع عـGoogle Maps.'],
      ['قدّيش بسرعة بيردّ DAR عالواتساب؟', 'فريقنا ببيروت عادةً بيردّ بنفس النهار.'],
      ['فيني اطلب عالواتساب؟', 'إيه. زيد المنتجات عطلبك بالموقع وبعاته عالواتساب، أو بعات أسماء المنتجات والكميات. منأكّد الستوك والسعر النهائي قبل الدفع.'],
      ['بأي لغة فيني احكي؟', 'إنكليزي، فرنساوي أو عربي، عالواتساب، بالفورم أو بالمحل.'],
      ['المتعهّدين فيهم ياخدوا سعر؟', 'إيه. بعات لائحة المنتجات والكميات عالواتساب أو بالفورم، وDAR بيحضّرلك سعر مع الستوك والتوصيل لكل لبنان.'],
    ],
  },
}
