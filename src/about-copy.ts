// About page copy (2026-11-26 redesign). It is about DAR Building Materials only: the shop and
// online store, what it sells and how to buy. Nothing here about contracting.
// Facts used: Sfeir Raya Center, Beirut; tools, electrical, plumbing, building materials, home
// appliances, painting coming soon; official TOTAL and Jadever partner; online orders with
// delivery across Lebanon or pickup; WhatsApp and Whish. Open Monday to Friday 8am to 5pm, Saturday 8am to 2pm.
// The Arabic is a draft for native review.
import type { Lang } from './seo'

export type AboutCopy = {
  metaTitle: string; metaDesc: string
  kicker: string; title: string; titleHl: string; lead: string; ctaShop: string; ctaVisit: string; bubble: string
  stats: [string, string][]
  sellH: string; sellLead: string; depts: { id: string; pose: string; name: string; body: string; soon?: boolean }[]; soon: string; browse: string
  howH: string; how: [string, string][]
  partnersH: string; partnersBody: string; partnerTag: string; moreBrands: string
  mrH: string; mrBody: string; mrPoints: string[]
  whyH: string; why: [string, string][]
  faqH: string; faq: [string, string][]
  visitH: string; visitBody: string; address: string; map: string; hours: string; ctaContact: string
}

export const ABOUT: Record<Lang, AboutCopy> = {
  en: {
    metaTitle: 'About DAR Building Materials | Tools & Building Materials Shop in Beirut, Lebanon',
    metaDesc: 'DAR Building Materials is a building materials shop and online store at Sfeir Raya Center, Beirut. Tools, electrical, plumbing, building materials and home appliances. Official TOTAL and Jadever partner. Delivery across Lebanon.',
    kicker: 'About DAR Building Materials', title: 'Everything to build, fix and finish,', titleHl: 'in one shop.',
    lead: 'DAR Building Materials is a building materials shop and online store in Beirut, Lebanon. We sell tools, electrical supplies, plumbing, building materials and home appliances, as an official partner of TOTAL and Jadever. Order online with delivery across Lebanon, or visit us at Sfeir Raya Center.',
    ctaShop: 'Shop now', ctaVisit: 'Visit the shop', bubble: 'Ahlan! Let me show you around.',
    stats: [['115+', 'products online'], ['5', 'departments'], ['2', 'official partner brands'], ['🇱🇧', 'delivery across Lebanon']],
    sellH: 'What we sell', sellLead: 'Five departments under one roof, for professionals and for home projects.',
    depts: [
      { id: 'tools', pose: 'tools', name: 'Tools', body: 'Power tools, hand tools, measuring, garden, welding and safety, from TOTAL and Jadever.' },
      { id: 'electrical', pose: 'electrical', name: 'Electrical', body: 'Cables, testers and electrical supplies for installation and repair.' },
      { id: 'plumbing', pose: 'plumbing', name: 'Plumbing', body: 'Pipes, fittings, hoses and the tools to install them.' },
      { id: 'building', pose: 'building-materials', name: 'Building Materials', body: 'Cement and the materials for building and finishing work.' },
      { id: 'appliances', pose: 'appliances', name: 'Home Appliances', body: 'Everyday appliances for the home.' },
      { id: 'painting', pose: 'paint', name: 'Painting', body: 'Paint rollers, spray guns and painting supplies.', soon: true },
    ],
    soon: 'Coming soon', browse: 'Browse',
    howH: 'How to buy from DAR', how: [['Browse online', 'Find the right product by department, brand or model code, with prices in US dollars.'], ['Order your way', 'Send your order on WhatsApp or pay online with Whish. We confirm stock and the final price first.'], ['Delivery or pickup', 'We deliver across Lebanon, or you collect your order at Sfeir Raya Center, Beirut.']],
    partnersH: 'Official partner of TOTAL and Jadever', partnersBody: 'DAR Building Materials is an official partner of TOTAL and Jadever tools in Lebanon, so every tool is genuine and comes with the manufacturer’s warranty. The shop also carries trusted brands for electrical work, plumbing, bathrooms, paint and more.', partnerTag: 'Official partner', moreBrands: 'Also in the shop',
    mrH: 'Meet Mr. DAR', mrBody: 'Mr. DAR is our guide. He walks you through the shop online, helps you pick the right tool, and answers you on WhatsApp.', mrPoints: ['Ask him which tool fits your job', 'Get your order confirmed on WhatsApp', 'Find him at the shop in Sfeir Raya'],
    whyH: 'Why shop with DAR', why: [['Genuine products', 'Bought through official partner channels, with the manufacturer’s warranty.'], ['Advice that helps', 'Tell us what you are working on and we recommend what you need, not what costs more.'], ['Clear prices', 'Prices in US dollars online, confirmed with you before you pay.'], ['Online and in store', 'Order from your phone or come and explore more at the shop.']],
    faqH: 'Questions about DAR Building Materials',
    faq: [
      ['What is DAR Building Materials?', 'DAR Building Materials is a building materials shop and online store in Beirut, Lebanon. It sells tools, electrical supplies, plumbing, building materials and home appliances, and is an official partner of TOTAL and Jadever tools.'],
      ['Where is DAR Building Materials?', 'The shop is at Sfeir Raya Center in Beirut, Lebanon. You can also order online and get delivery anywhere in Lebanon.'],
      ['Can I order online from DAR?', 'Yes. Add products to your order on the website, then send it on WhatsApp or pay online with Whish. We confirm stock, delivery and the final price before you pay.'],
      ['Does DAR deliver across Lebanon?', 'Yes. We deliver across Lebanon in 2 to 5 days for a flat $5. Pickup at the shop is free.'],
      ['Is DAR an official TOTAL and Jadever partner?', 'Yes. DAR Building Materials is an official partner of TOTAL and Jadever, so the tools are genuine and covered by the manufacturer’s warranty.'],
      ['Who is Mr. DAR?', 'Mr. DAR is the brand representative of DAR Building Materials. He guides you through every department on the website, helps you find the right product for the job, and the DAR team answers you in his name on WhatsApp.'],
    ],
    visitH: 'Come and explore more at the shop', visitBody: 'See the tools in your hands, get advice face to face, and pick up your online order.', address: 'Sfeir Raya Center, Beirut, Lebanon', map: 'Open in Google Maps', hours: 'Monday to Friday 8am to 5pm · Saturday 8am to 2pm', ctaContact: 'Contact us',
  },
  fr: {
    metaTitle: 'À propos de DAR Building Materials | Outillage et matériaux à Beyrouth, Liban',
    metaDesc: 'DAR Building Materials est une boutique et un magasin en ligne de matériaux au Sfeir Raya Center, Beyrouth : outillage, électricité, plomberie, matériaux et électroménager. Partenaire officiel TOTAL et Jadever. Livraison dans tout le Liban.',
    kicker: 'À propos de DAR Building Materials', title: 'Tout pour construire, réparer et finir,', titleHl: 'dans une seule boutique.',
    lead: 'DAR Building Materials est une boutique et un magasin en ligne de matériaux à Beyrouth, au Liban. Nous vendons outillage, électricité, plomberie, matériaux de construction et électroménager, en partenaire officiel de TOTAL et Jadever. Commandez en ligne avec livraison partout au Liban, ou venez au Sfeir Raya Center.',
    ctaShop: 'Acheter', ctaVisit: 'Visiter la boutique', bubble: 'Ahlan ! Je vous fais visiter.',
    stats: [['115+', 'produits en ligne'], ['5', 'rayons'], ['2', 'marques partenaires officielles'], ['🇱🇧', 'livraison dans tout le Liban']],
    sellH: 'Ce que nous vendons', sellLead: 'Cinq rayons sous un même toit, pour les professionnels comme pour la maison.',
    depts: [
      { id: 'tools', pose: 'tools', name: 'Outillage', body: 'Électroportatif, outils à main, mesure, jardin, soudure et sécurité, de TOTAL et Jadever.' },
      { id: 'electrical', pose: 'electrical', name: 'Électricité', body: 'Câbles, testeurs et fournitures pour l’installation et la réparation.' },
      { id: 'plumbing', pose: 'plumbing', name: 'Plomberie', body: 'Tuyaux, raccords, flexibles et les outils pour les poser.' },
      { id: 'building', pose: 'building-materials', name: 'Matériaux', body: 'Ciment et matériaux pour la construction et la finition.' },
      { id: 'appliances', pose: 'appliances', name: 'Électroménager', body: 'L’électroménager du quotidien.' },
      { id: 'painting', pose: 'paint', name: 'Peinture', body: 'Rouleaux, pistolets et fournitures de peinture.', soon: true },
    ],
    soon: 'Bientôt', browse: 'Voir',
    howH: 'Comment acheter chez DAR', how: [['Parcourez en ligne', 'Trouvez le bon produit par rayon, marque ou code modèle, avec les prix en dollars US.'], ['Commandez à votre façon', 'Envoyez votre commande sur WhatsApp ou payez en ligne avec Whish. Nous confirmons d’abord le stock et le prix final.'], ['Livraison ou retrait', 'Nous livrons partout au Liban, ou retirez votre commande au Sfeir Raya Center, Beyrouth.']],
    partnersH: 'Partenaire officiel TOTAL et Jadever', partnersBody: 'DAR Building Materials est partenaire officiel des outils TOTAL et Jadever au Liban : chaque outil est authentique et couvert par la garantie du fabricant. La boutique propose aussi des marques de confiance pour l’électricité, la plomberie, la salle de bain, la peinture et plus encore.', partnerTag: 'Partenaire officiel', moreBrands: 'Aussi en boutique',
    mrH: 'Voici Mr. DAR', mrBody: 'Mr. DAR est notre guide. Il vous fait visiter la boutique en ligne, vous aide à choisir le bon outil et vous répond sur WhatsApp.', mrPoints: ['Demandez-lui quel outil convient', 'Faites confirmer votre commande sur WhatsApp', 'Retrouvez-le à la boutique au Sfeir Raya'],
    whyH: 'Pourquoi acheter chez DAR', why: [['Produits authentiques', 'Achetés via les canaux officiels, avec la garantie du fabricant.'], ['Des conseils utiles', 'Dites-nous votre projet : nous recommandons ce dont vous avez besoin, pas ce qui coûte plus.'], ['Des prix clairs', 'Prix en dollars US en ligne, confirmés avec vous avant le paiement.'], ['En ligne et en boutique', 'Commandez depuis votre téléphone ou venez découvrir plus en boutique.']],
    faqH: 'Questions sur DAR Building Materials',
    faq: [
      ['Qu’est-ce que DAR Building Materials ?', 'DAR Building Materials est une boutique et un magasin en ligne de matériaux à Beyrouth, au Liban : outillage, électricité, plomberie, matériaux et électroménager. Partenaire officiel des outils TOTAL et Jadever.'],
      ['Où se trouve DAR Building Materials ?', 'La boutique est au Sfeir Raya Center à Beyrouth, au Liban. Vous pouvez aussi commander en ligne et être livré partout au Liban.'],
      ['Puis-je commander en ligne chez DAR ?', 'Oui. Ajoutez les produits à votre commande sur le site, puis envoyez-la sur WhatsApp ou payez en ligne avec Whish. Nous confirmons stock, livraison et prix final avant le paiement.'],
      ['DAR livre-t-il partout au Liban ?', 'Oui. Livraison partout au Liban en 2 à 5 jours, forfait de 5 $. Le retrait en boutique est gratuit.'],
      ['DAR est-il partenaire officiel TOTAL et Jadever ?', 'Oui. DAR Building Materials est partenaire officiel TOTAL et Jadever : les outils sont authentiques et garantis par le fabricant.'],
      ['Qui est Mr. DAR ?', 'Mr. DAR est le représentant de la marque DAR Building Materials. Il vous guide à travers chaque rayon du site, vous aide à trouver le bon produit pour votre travail, et l’équipe DAR vous répond en son nom sur WhatsApp.'],
    ],
    visitH: 'Venez découvrir plus en boutique', visitBody: 'Prenez les outils en main, recevez des conseils en face à face et retirez votre commande en ligne.', address: 'Sfeir Raya Center, Beyrouth, Liban', map: 'Ouvrir dans Google Maps', hours: 'Du lundi au vendredi de 8h à 17h · samedi de 8h à 14h', ctaContact: 'Nous contacter',
  },
  ar: {
    metaTitle: 'عن DAR Building Materials | محل عدّة ومواد بناء ببيروت، لبنان',
    metaDesc: 'DAR Building Materials محل ومتجر أونلاين لمواد البناء بسنتر صفير رايا، بيروت: عدّة، كهربا، سمكرة، مواد بناء وأدوات منزلية. شريك رسمي لـTOTAL وJadever. توصيل لكل لبنان.',
    kicker: 'عن DAR Building Materials', title: 'كل شي لتبني وتصلّح وتشطّب،', titleHl: 'بمحل واحد.',
    lead: 'DAR Building Materials محل ومتجر أونلاين لمواد البناء ببيروت، لبنان. منبيع العدّة، لوازم الكهربا، السمكرة، مواد البناء والأدوات المنزلية، ونحنا شريك رسمي لـTOTAL وJadever. اطلب أونلاين مع توصيل لكل لبنان، أو زورنا بسنتر صفير رايا.',
    ctaShop: 'تسوّق الآن', ctaVisit: 'زور المحل', bubble: 'أهلاً! تعا فرجيك المحل.',
    stats: [['+115', 'منتج أونلاين'], ['5', 'أقسام'], ['2', 'ماركات شريكة رسمياً'], ['🇱🇧', 'توصيل لكل لبنان']],
    sellH: 'شو منبيع', sellLead: 'خمس أقسام تحت سقف واحد، للمحترفين ولمشاريع البيت.',
    depts: [
      { id: 'tools', pose: 'tools', name: 'العدّة', body: 'عدّة كهربائية ويدوية، قياس، حديقة، تلحيم وسلامة، من TOTAL وJadever.' },
      { id: 'electrical', pose: 'electrical', name: 'الكهربا', body: 'شريط، فاحصات ولوازم كهربا للتمديد والتصليح.' },
      { id: 'plumbing', pose: 'plumbing', name: 'السمكرة', body: 'قساطل، وصلات، نبريشات والعدّة لتركيبها.' },
      { id: 'building', pose: 'building-materials', name: 'مواد البناء', body: 'ترابة ومواد للبناء والتشطيب.' },
      { id: 'appliances', pose: 'appliances', name: 'الأدوات المنزلية', body: 'أدوات منزلية للاستعمال اليومي.' },
      { id: 'painting', pose: 'paint', name: 'الدهان', body: 'رولّات، مسدّسات رش ولوازم الدهان.', soon: true },
    ],
    soon: 'قريباً', browse: 'تصفّح',
    howH: 'كيف تشتري من DAR', how: [['تصفّح أونلاين', 'لاقي المنتج المناسب حسب القسم أو الماركة أو رقم الموديل، والأسعار بالدولار.'], ['اطلب متل ما بدك', 'بعات طلبك عالواتساب أو ادفع أونلاين بـWhish. منأكّد التوفّر والسعر النهائي أوّل.'], ['توصيل أو استلام', 'منوصّل لكل لبنان، أو استلم طلبك من سنتر صفير رايا، بيروت.']],
    partnersH: 'شريك رسمي لـTOTAL وJadever', partnersBody: 'DAR Building Materials شريك رسمي لعدّة TOTAL وJadever بلبنان، يعني كل عدّة أصلية وعليها كفالة الشركة. وبالمحل كمان ماركات موثوقة للكهربا والسمكرة والحمّامات والدهان وغيرن.', partnerTag: 'شريك رسمي', moreBrands: 'كمان بالمحل',
    mrH: 'تعرّف على مستر دار', mrBody: 'مستر دار هو دليلك. بيفرجيك المحل أونلاين، بيساعدك تختار العدّة المناسبة، وبيجاوبك عالواتساب.', mrPoints: ['اسأله أي عدّة بتناسب شغلك', 'أكّد طلبك عالواتساب', 'لاقيه بالمحل بصفير رايا'],
    whyH: 'ليش تشتري من DAR', why: [['منتجات أصلية', 'من القنوات الرسمية، مع كفالة الشركة.'], ['نصيحة بتفيد', 'خبّرنا شو عم تشتغل، منقلّك شو بتحتاج، مش الأغلى.'], ['أسعار واضحة', 'الأسعار بالدولار أونلاين، ومنأكّدها معك قبل الدفع.'], ['أونلاين وبالمحل', 'اطلب من تلفونك أو تعا اكتشف أكتر بالمحل.']],
    faqH: 'أسئلة عن DAR Building Materials',
    faq: [
      ['شو هو DAR Building Materials؟', 'DAR Building Materials محل ومتجر أونلاين لمواد البناء ببيروت، لبنان: عدّة، لوازم كهربا، سمكرة، مواد بناء وأدوات منزلية. وهو شريك رسمي لعدّة TOTAL وJadever.'],
      ['وين محل DAR Building Materials؟', 'المحل بسنتر صفير رايا ببيروت، لبنان. وفيك تطلب أونلاين ويوصلك لأي مكان بلبنان.'],
      ['فيني اطلب أونلاين من DAR؟', 'أكيد. زيد المنتجات عطلبك عالموقع، وبعدين بعاته عالواتساب أو ادفع أونلاين بـWhish. منأكّد التوفّر والتوصيل والسعر النهائي قبل الدفع.'],
      ['DAR بيوصّل لكل لبنان؟', 'إيه. منوصّل لكل لبنان خلال 2 لـ5 أيام، بـ5$ ثابتين. والاستلام من المحل ببلاش.'],
      ['DAR شريك رسمي لـTOTAL وJadever؟', 'إيه. DAR Building Materials شريك رسمي لـTOTAL وJadever، يعني العدّة أصلية وعليها كفالة الشركة.'],
      ['مين هو مستر دار؟', 'مستر دار هو ممثّل علامة DAR Building Materials. بيرافقك بكل أقسام الموقع، بيساعدك تلاقي المنتج المناسب لشغلتك، وفريق DAR بيجاوبك باسمه عالواتساب.'],
    ],
    visitH: 'تعا اكتشف أكتر بالمحل', visitBody: 'جرّب العدّة بإيدك، خود نصيحة وجهاً لوجه، واستلم طلبك الأونلاين.', address: 'سنتر صفير رايا، بيروت، لبنان', map: 'افتح على Google Maps', hours: 'من الاثنين للجمعة من ٨ الصبح لـ ٥ المسا · السبت من ٨ الصبح لـ ٢ الضهر', ctaContact: 'اتصل فينا',
  },
}
