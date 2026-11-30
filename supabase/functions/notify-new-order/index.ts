// Supabase Edge Function: WhatsApp alert to DAR's team when a customer places an order on the website.
// Called by a Supabase Database Webhook on INSERT into public.orders (see supabase/README.md,
// "WhatsApp order alerts"). Orders typed in by staff (source whatsapp / phone / shop) are skipped.
//
// Sends through Meta's official WhatsApp Cloud API. Messages a business starts must use an
// approved template, so this sends the template WHATSAPP_TEMPLATE with 5 text variables:
//   {{1}} order number  {{2}} customer name and phone  {{3}} items  {{4}} total  {{5}} delivery or pickup
// Suggested template body (category: Utility, language: English):
//   New order {{1}} from {{2}}. Items: {{3}}. Total: {{4}}. {{5}}. Open the admin panel to confirm it.
//
// Secrets (Supabase > Edge Functions > Secrets, never in the website):
//   WHATSAPP_TOKEN        permanent access token of the Meta system user
//   WHATSAPP_PHONE_ID     the Cloud API "Phone number ID" that sends the alert
//   NOTIFY_TO             team numbers in international digits, comma separated, e.g. 96170123456,96171234567
//   WHATSAPP_TEMPLATE     approved template name, e.g. new_order_alert
//   WHATSAPP_TEMPLATE_LANG  template language code, default "en"
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided to Edge Functions automatically.
import { createClient } from 'npm:@supabase/supabase-js@2';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const money = (n: number) => '$' + Number(n || 0).toFixed(2).replace(/\.00$/, '');
const env = (k: string) => Deno.env.get(k) || '';
// WhatsApp template variables can't contain new lines, tabs or more than 4 spaces in a row.
const clean = (s: string, max = 900) => s.replace(/[\n\t]+/g, ' · ').replace(/ {4,}/g, '   ').slice(0, max);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  let body: { type?: string; table?: string; record?: Record<string, unknown> } = {};
  try { body = await req.json(); } catch { return json({ error: 'bad_body' }, 400); }
  const rec = body.record;
  if (body.type !== 'INSERT' || body.table !== 'orders' || !rec?.id) return json({ skipped: 'not_a_new_order' });
  if (rec.source && rec.source !== 'website') return json({ skipped: 'entered_by_staff' });

  const token = env('WHATSAPP_TOKEN'), phoneId = env('WHATSAPP_PHONE_ID'), template = env('WHATSAPP_TEMPLATE');
  const to = env('NOTIFY_TO').split(',').map(x => x.replace(/\D/g, '')).filter(Boolean);
  if (!token || !phoneId || !template || !to.length) return json({ skipped: 'not_configured' }, 200);

  // The items are saved in the same transaction as the order; read them with the service key.
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
  const { data: o, error } = await db.from('orders').select('ref, customer_name, customer_phone, fulfilment, address, subtotal_usd, delivery_fee_usd, total_usd, payment_method, order_items(name, qty)').eq('id', rec.id).single();
  if (error || !o) return json({ error: 'order_not_found' }, 404);

  const items = (o.order_items || []).map((it: { name: string; qty: number }) => `${it.qty}× ${it.name}`).join(', ');
  const where = o.fulfilment === 'pickup' ? 'Pickup at the shop' : `Delivery to ${o.address || '—'}`;
  const pay = o.payment_method === 'whish' ? 'Whish' : 'cash / WhatsApp';
  const params = [o.ref, `${o.customer_name} (+${String(o.customer_phone).replace(/\D/g, '')})`, items || '—', `${money(o.total_usd)} (${pay})`, where].map(x => ({ type: 'text', text: clean(String(x)) }));

  const results = await Promise.all(to.map(async (num) => {
    const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', to: num, type: 'template',
        template: { name: template, language: { code: env('WHATSAPP_TEMPLATE_LANG') || 'en' }, components: [{ type: 'body', parameters: params }] },
      }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) console.error('WhatsApp send failed', num, r.status, JSON.stringify(out));
    return { to: num, ok: r.ok, status: r.status };
  }));
  return json({ sent: results });
});
