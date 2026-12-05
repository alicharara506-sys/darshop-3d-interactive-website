// WhatsApp message a customer sends about one product (2026-12-05): it names the product and its
// model number, so the shop knows at once what the question is about. Used by every product
// WhatsApp button (product page, its floating Mr. DAR, the shop's product pop-up).
const Q = {
  en: ['Hello DAR Building Materials, I have a question about this product:', 'Product:', 'Model:'],
  fr: ['Bonjour DAR Building Materials, j’ai une question concernant ce produit :', 'Produit :', 'Modèle :'],
  ar: ['مرحبا DAR Building Materials، عندي سؤال عن هالمنتج:', 'المنتج:', 'الموديل:'],
};

export function productQuestion(lang, product, code) {
  const L = Q[lang] || Q.en;
  return [L[0], `${L[1]} ${product}`, code ? `${L[2]} ${code}` : ''].filter(Boolean).join('\n');
}
