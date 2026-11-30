// Support page copy (2026-11-26 redesign). Server-rendered so Google and AI answer engines can read
// every answer. No order tracking (removed on request). Facts the shop
// has not confirmed yet (return period, warranty length, hours) say so. The Arabic is a draft.
import type { Lang } from './seo'

type Topic = { id: string; icon: string; h: string; b: string; send: string[] }
export type SupportCopy = {
  metaTitle: string; metaDesc: string; crumb: string; home: string
  kicker: string; title: string; titleHl: string; lead: string; bubble: string
  searchPh: string; popular: string; chips: string[]; none: string
  quick: { wa: [string, string]; delivery: [string, string]; faq: [string, string] }
  topicsH: string; topicsLead: string; sendH: string; askWa: string; topics: Topic[]
  howH: string; how: [string, string][]
  faqH: string; faqLead: string; faq: [string, string][]; allFaq: string
  helpH: string; helpBody: string; helpWa: string
}

export const SUPPORT_COPY: Record<Lang, SupportCopy> = {
  en: {
    metaTitle: 'Customer Support: Delivery, Warranty & Exchanges | DAR Building Materials Beirut',
    metaDesc: 'Help from DAR Building Materials in Beirut: $5 delivery across Lebanon in 2 to 5 days, payment with Whish or cash, TOTAL and Jadever warranty and repairs, exchanges, product advice and contractor quotes. Chat with Mr. DAR on WhatsApp.',
    crumb: 'Support', home: 'Home',
    kicker: 'Customer support', title: 'How can', titleHl: 'Mr. DAR help?', lead: 'Questions about an order, delivery, a warranty or the right tool for the job? Pick a topic below or message our team in Beirut on WhatsApp.',
    bubble: 'Tell me what you need!',
    searchPh: 'Search: order, delivery, warranty, return…', popular: 'Popular:', chips: ['Delivery', 'Warranty', 'Exchange'], none: 'Nothing matches that search. Ask Mr. DAR on WhatsApp instead.',
    quick: { wa: ['Chat on WhatsApp', 'Fastest answer, from our team'], delivery: ['Delivery: flat $5', 'Across Lebanon in 2 to 5 days'], faq: ['All questions', 'Ordering, payment, delivery'] },
    topicsH: 'Help topics', topicsLead: 'Each topic tells you what to send us, so we can solve it in one message.', sendH: 'What to send', askWa: 'Ask about this on WhatsApp',
    topics: [
      { id: 'order', icon: '📦', h: 'My order', b: 'Questions about an order you placed, a change to it, or adding items before it is ready.', send: ['Your order number', 'The phone number you used'] },
      { id: 'delivery', icon: '🚚', h: 'Delivery and payment', b: 'We deliver across Lebanon in 2 to 5 days for a flat $5. Pay online with Whish or in cash, or pick up free at the shop.', send: ['Your order number', 'Your area in Lebanon'] },
      { id: 'warranty', icon: '🛡️', h: 'Warranty and repairs', b: 'TOTAL and Jadever tools carry the manufacturer’s warranty. We handle the claim with the brand for you. The warranty period depends on the product.', send: ['A photo of the tool and its serial label', 'Your invoice or order number', 'What is wrong with it'] },
      { id: 'returns', icon: '🔄', h: 'Returns and exchanges', b: 'We exchange an item only if it has a problem, such as a fault or damage. Items without a problem are not returned or exchanged.', send: ['Your order number', 'A photo of the problem'] },
      { id: 'advice', icon: '💡', h: 'Product advice', b: 'Not sure which drill, cable, pipe or cement fits the job? Tell us what you are working on and we recommend the right product.', send: ['What the job is', 'Photos or sizes, if you have them'] },
      { id: 'bulk', icon: '🏗️', h: 'Contractors and bulk orders', b: 'Ordering for a site or a company? Send your list and quantities and we prepare a quote with stock and delivery.', send: ['Your list of products and quantities', 'The site location and date you need them'] },
    ],
    howH: 'How support works', how: [['Tell us', 'Pick a topic and message us on WhatsApp with what it asks for.'], ['We check', 'Our team in Beirut checks your order, stock or warranty, usually within the day.'], ['Sorted', 'We confirm the fix, the delivery or the replacement with you.']],
    faqH: 'Support questions', faqLead: 'Quick answers to what customers ask us most.',
    faq: [
      ['How long does delivery take in Lebanon, and how much is it?', 'DAR Building Materials delivers anywhere in Lebanon in 2 to 5 days, at most, for a flat $5 delivery fee. You can also pick up your order free at the shop in Sfeir Raya Center, Beirut.'],
      ['How do I claim the warranty on a TOTAL or Jadever tool?', 'Send DAR Building Materials a photo of the tool and its serial label, your invoice or order number, and a short description of the problem. DAR is an official TOTAL and Jadever partner and handles the warranty claim with the brand for you.'],
      ['Can I return or exchange a product?', 'Only if the product has a problem, such as a fault or damage: then DAR Building Materials exchanges it. Products without a problem cannot be returned or exchanged. Send your order number and a photo of the problem on WhatsApp.'],
      ['How can I pay for my order?', 'Pay online with Whish, or in cash on delivery or at the shop. Prices are in US dollars, and delivery is a flat $5 anywhere in Lebanon.'],
      ['Do you give quotes to contractors?', 'Yes. Send your list of products and quantities on WhatsApp and DAR Building Materials prepares a quote with stock and delivery for your site.'],
    ],
    allFaq: 'See all questions',
    helpH: 'Still need help?', helpBody: 'Tap Mr. DAR and our team in Beirut answers you on WhatsApp, usually within the day.', helpWa: 'Chat with Mr. DAR',
  },
  fr: {
    metaTitle: 'Service client : livraison, garantie et échanges | DAR Building Materials Beyrouth',
    metaDesc: 'L’aide de DAR Building Materials à Beyrouth : livraison à 5 $ partout au Liban en 2 à 5 jours, paiement Whish ou espèces, garantie et réparations TOTAL et Jadever, échanges, conseils et devis chantier. Discutez avec Mr. DAR sur WhatsApp.',
    crumb: 'Assistance', home: 'Accueil',
    kicker: 'Service client', title: 'Comment', titleHl: 'Mr. DAR peut aider ?', lead: 'Une question sur une commande, la livraison, une garantie ou le bon outil ? Choisissez un sujet ou écrivez à notre équipe de Beyrouth sur WhatsApp.',
    bubble: 'Dites-moi ce qu’il vous faut !',
    searchPh: 'Rechercher : commande, livraison, garantie…', popular: 'Fréquent :', chips: ['Livraison', 'Garantie', 'Échange'], none: 'Aucun résultat. Demandez plutôt à Mr. DAR sur WhatsApp.',
    quick: { wa: ['Discuter sur WhatsApp', 'La réponse la plus rapide'], delivery: ['Livraison : 5 $', 'Partout au Liban en 2 à 5 jours'], faq: ['Toutes les questions', 'Commande, paiement, livraison'] },
    topicsH: 'Sujets d’aide', topicsLead: 'Chaque sujet indique quoi nous envoyer, pour tout régler en un seul message.', sendH: 'À envoyer', askWa: 'En parler sur WhatsApp',
    topics: [
      { id: 'order', icon: '📦', h: 'Ma commande', b: 'Une question sur une commande passée, une modification ou un ajout avant qu’elle soit prête.', send: ['Votre numéro de commande', 'Le téléphone utilisé'] },
      { id: 'delivery', icon: '🚚', h: 'Livraison et paiement', b: 'Livraison partout au Liban en 2 à 5 jours, forfait de 5 $. Payez avec Whish ou en espèces, ou retirez gratuitement en boutique.', send: ['Votre numéro de commande', 'Votre région au Liban'] },
      { id: 'warranty', icon: '🛡️', h: 'Garantie et réparations', b: 'Les outils TOTAL et Jadever sont garantis par le fabricant. Nous gérons la demande avec la marque. La durée dépend du produit.', send: ['Une photo de l’outil et de son étiquette', 'Votre facture ou numéro de commande', 'Le problème'] },
      { id: 'returns', icon: '🔄', h: 'Retours et échanges', b: 'Nous échangeons un article uniquement s’il présente un problème (défaut ou dommage). Sans problème, il n’est ni repris ni échangé.', send: ['Votre numéro de commande', 'Une photo du problème'] },
      { id: 'advice', icon: '💡', h: 'Conseil produit', b: 'Quelle perceuse, quel câble, quel tuyau ou quel ciment ? Décrivez votre travail, nous recommandons le bon produit.', send: ['Le travail à faire', 'Photos ou dimensions, si possible'] },
      { id: 'bulk', icon: '🏗️', h: 'Professionnels et volumes', b: 'Une commande pour un chantier ou une entreprise ? Envoyez la liste et les quantités, nous préparons un devis avec stock et livraison.', send: ['La liste des produits et quantités', 'Le lieu du chantier et la date'] },
    ],
    howH: 'Comment ça marche', how: [['Écrivez-nous', 'Choisissez un sujet et envoyez sur WhatsApp ce qu’il demande.'], ['Nous vérifions', 'Notre équipe à Beyrouth vérifie commande, stock ou garantie, en général dans la journée.'], ['C’est réglé', 'Nous confirmons avec vous la solution, la livraison ou l’échange.']],
    faqH: 'Questions d’assistance', faqLead: 'Les réponses aux questions les plus fréquentes.',
    faq: [
      ['Quels sont le délai et le prix de livraison au Liban ?', 'DAR Building Materials livre partout au Liban en 2 à 5 jours maximum, pour un forfait de 5 $. Le retrait en boutique au Sfeir Raya Center, Beyrouth, est gratuit.'],
      ['Comment faire jouer la garantie d’un outil TOTAL ou Jadever ?', 'Envoyez une photo de l’outil et de son étiquette, votre facture ou numéro de commande et le problème. DAR, partenaire officiel TOTAL et Jadever, gère la demande avec la marque.'],
      ['Puis-je retourner ou échanger un produit ?', 'Seulement si le produit présente un problème (défaut ou dommage) : DAR Building Materials l’échange alors. Un produit sans problème n’est ni repris ni échangé. Envoyez votre numéro de commande et une photo du problème sur WhatsApp.'],
      ['Comment payer ma commande ?', 'En ligne avec Whish, ou en espèces à la livraison ou en boutique. Les prix sont en dollars US, et la livraison coûte 5 $ partout au Liban.'],
      ['Faites-vous des devis pour les entrepreneurs ?', 'Oui. Envoyez la liste et les quantités sur WhatsApp, DAR Building Materials prépare un devis avec stock et livraison.'],
    ],
    allFaq: 'Voir toutes les questions',
    helpH: 'Besoin d’aide encore ?', helpBody: 'Touchez Mr. DAR : notre équipe à Beyrouth vous répond sur WhatsApp, en général dans la journée.', helpWa: 'Discuter avec Mr. DAR',
  },
  ar: {
    metaTitle: 'خدمة الزبائن: التوصيل، الكفالة والتبديل | DAR Building Materials بيروت',
    metaDesc: 'مساعدة من DAR Building Materials ببيروت: توصيل بـ5$ لكل لبنان خلال 2 لـ5 أيام، الدفع بـWhish أو كاش، كفالة وتصليح عدّة TOTAL وJadever، التبديل، النصيحة وأسعار المتعهّدين. احكي مع مستر دار عالواتساب.',
    crumb: 'الدعم', home: 'الرئيسية',
    kicker: 'خدمة الزبائن', title: 'كيف فيه', titleHl: 'مستر دار يساعدك؟', lead: 'سؤال عن طلب، التوصيل، كفالة أو العدّة المناسبة؟ اختار موضوع تحت أو بعات لفريقنا ببيروت عالواتساب.',
    bubble: 'خبّرني شو بدّك!',
    searchPh: 'ابحث: طلب، توصيل، كفالة، ترجيع…', popular: 'الأكثر طلباً:', chips: ['التوصيل', 'الكفالة', 'التبديل'], none: 'ما في نتيجة. اسأل مستر دار عالواتساب.',
    quick: { wa: ['احكينا عالواتساب', 'أسرع جواب من فريقنا'], delivery: ['التوصيل: 5$ ثابتين', 'لكل لبنان خلال 2 لـ5 أيام'], faq: ['كل الأسئلة', 'الطلب، الدفع، التوصيل'] },
    topicsH: 'مواضيع المساعدة', topicsLead: 'كل موضوع بيقلّك شو تبعتلنا، لنحلّها برسالة وحدة.', sendH: 'شو تبعت', askWa: 'اسأل عن هيدا عالواتساب',
    topics: [
      { id: 'order', icon: '📦', h: 'طلبي', b: 'أسئلة عن طلب عملته، تغيير فيه، أو زيادة أغراض قبل ما يجهز.', send: ['رقم الطلب', 'رقم التلفون يلي استعملته'] },
      { id: 'delivery', icon: '🚚', h: 'التوصيل والدفع', b: 'منوصّل لكل لبنان خلال 2 لـ5 أيام بـ5$ ثابتين. ادفع بـWhish أو كاش، أو استلم ببلاش من المحل.', send: ['رقم الطلب', 'منطقتك بلبنان'] },
      { id: 'warranty', icon: '🛡️', h: 'الكفالة والتصليح', b: 'عدّة TOTAL وJadever عليها كفالة الشركة، ونحنا منتابع الكفالة مع الماركة عنك. مدّة الكفالة حسب المنتج.', send: ['صورة للعدّة وللّيبل', 'الفاتورة أو رقم الطلب', 'شو المشكلة'] },
      { id: 'returns', icon: '🔄', h: 'الترجيع والتبديل', b: 'منبدّل الغرض بس إذا فيه مشكلة، متل عطل أو ضرر. الغرض يلي ما فيه مشكلة ما بيرجع وما بيتبدّل.', send: ['رقم الطلب', 'صورة للمشكلة'] },
      { id: 'advice', icon: '💡', h: 'نصيحة عن منتج', b: 'مش متأكد أي دريل، شريط، قسطل أو ترابة بتناسب الشغلة؟ خبّرنا شو عم تعمل ومننصحك.', send: ['شو الشغلة', 'صور أو قياسات إذا عندك'] },
      { id: 'bulk', icon: '🏗️', h: 'المتعهّدين والكميات', b: 'طلبية لورشة أو شركة؟ بعات اللائحة والكميات ومنحضّرلك سعر مع الستوك والتوصيل.', send: ['لائحة المنتجات والكميات', 'مكان الورشة والتاريخ'] },
    ],
    howH: 'كيف منساعدك', how: [['خبّرنا', 'اختار موضوع وبعتلنا عالواتساب شو بيطلب.'], ['منتأكّد', 'فريقنا ببيروت بيتأكّد من الطلب، الستوك أو الكفالة، عادةً بنفس النهار.'], ['انحلّت', 'منأكّد معك الحل، التوصيل أو التبديل.']],
    faqH: 'أسئلة الدعم', faqLead: 'أجوبة سريعة عن أكتر شي بيسألونا ياه.',
    faq: [
      ['قدّيش بياخد التوصيل بلبنان وقدّيش بيكلّف؟', 'DAR Building Materials بيوصّل لكل لبنان خلال 2 لـ5 أيام كحدّ أقصى، بـ5$ ثابتين. وفيك تستلم ببلاش من المحل بسنتر صفير رايا، بيروت.'],
      ['كيف بعمل كفالة لعدّة TOTAL أو Jadever؟', 'بعات صورة للعدّة وللّيبل، الفاتورة أو رقم الطلب، وشو المشكلة. DAR شريك رسمي لـTOTAL وJadever وبيتابع الكفالة مع الماركة عنك.'],
      ['فيني رجّع أو بدّل منتج؟', 'بس إذا المنتج فيه مشكلة، متل عطل أو ضرر: ساعتها DAR Building Materials بيبدّله. المنتج يلي ما فيه مشكلة ما بيرجع وما بيتبدّل. بعات رقم الطلب وصورة للمشكلة عالواتساب.'],
      ['كيف بدفع حق الطلب؟', 'أونلاين بـWhish، أو كاش عالتوصيل أو بالمحل. الأسعار بالدولار، والتوصيل 5$ ثابتين لكل لبنان.'],
      ['بتعطوا أسعار للمتعهّدين؟', 'إيه. بعات لائحة المنتجات والكميات عالواتساب، وDAR Building Materials بيحضّرلك سعر مع الستوك والتوصيل.'],
    ],
    allFaq: 'شوف كل الأسئلة',
    helpH: 'بعدك بحاجة مساعدة؟', helpBody: 'كبس على مستر دار وفريقنا ببيروت بيجاوبك عالواتساب، عادةً بنفس النهار.', helpWa: 'احكي مع مستر دار',
  },
}
