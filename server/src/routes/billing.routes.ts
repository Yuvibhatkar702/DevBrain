import { Router, type RequestHandler } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import mongoose from 'mongoose';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { env } from '../config/env.js';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  mode: { type: String, required: true },
  amount: { type: Number, required: true },
  paid: { type: Boolean, default: false },
  attempt: { type: Number, default: 1 },
  paidAt: Date,
  providerLink: String,
}, { timestamps: true });
schema.index({ user: 1, mode: 1 }, { unique: true });
const Purchase = mongoose.model('SupporterPurchase', schema);

function configuration() {
  const key = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const amount = 9900; // One-time supporter pass, in INR paise.
  const mode = key.startsWith('rzp_live_') ? 'live' : 'test';
  const enabled = process.env.BILLING_ENABLED === 'true' && /^rzp_(live|test)_/.test(key) &&
    !!secret && !!process.env.RAZORPAY_WEBHOOK_SECRET;
  return { key, secret, amount, mode, enabled };
}

type ProviderLink = { id: string; reference_id: string; amount: number; amount_paid: number; currency: string; status: string; short_url: string };
async function provider<T>(path: string, body?: object): Promise<T> {
  const { key, secret } = configuration();
  const response = await fetch('https://api.razorpay.com/v1/payment_links' + path, {
    method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(10000),
    headers: { Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new ApiError(502, 'Checkout is temporarily unavailable. Retry to resume your payment.');
  return await response.json() as T;
}
async function lookup(reference: string) {
  const list = await provider<{ payment_links: ProviderLink[] }>('?reference_id=' + encodeURIComponent(reference));
  return list.payment_links.find(link => link.reference_id === reference);
}
async function recordPaid(link: ProviderLink) {
  if (link.status !== 'paid' || link.currency !== 'INR' || link.amount_paid !== link.amount) return false;
  const [id, attempt] = String(link.reference_id).split('-');
  if (!mongoose.isObjectIdOrHexString(id) || !/^\d+$/.test(attempt || '')) return false;
  const match = { _id: id, attempt: Number(attempt), amount: link.amount, mode: configuration().mode };
  await Purchase.updateOne({ ...match, paid: false }, { $set: { paid: true, paidAt: new Date(), providerLink: link.id } });
  return !!await Purchase.exists({ ...match, paid: true, providerLink: link.id });
}

export const billingWebhook: RequestHandler = async (req, res, next) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret || !Buffer.isBuffer(req.body)) throw new ApiError(503, 'Webhook unavailable');
    const signature = req.get('x-razorpay-signature') || '';
    const expected = createHmac('sha256', secret).update(req.body).digest();
    if (!/^[a-f\d]{64}$/i.test(signature) || !timingSafeEqual(expected, Buffer.from(signature,'hex'))) throw new ApiError(400, 'Invalid signature');
    const event = JSON.parse(req.body.toString('utf8'));
    if (event.event === 'payment_link.paid' && event.payload?.payment_link?.entity) await recordPaid(event.payload.payment_link.entity);
    res.sendStatus(200);
  } catch (err) { next(err); }
};

const router = Router();
router.use(authenticate);
router.get('/', async (req, res, next) => {
  try {
    const { enabled, amount, mode } = configuration();
    const order = await Purchase.findOne({ user:req.user!._id, mode });
    let paid = !!order?.paid;
    if (enabled && !paid && order && req.query.refresh === '1') {
      const link = await lookup(order.id + '-' + order.attempt);
      if (link) paid = await recordPaid(link);
    }
    res.json(ApiResponse.success({ enabled, mode, amount: paid ? order?.amount : amount, paid }));
  } catch (err) { next(err); }
});
router.post('/checkout', async (req, res, next) => {
  try {
    const { enabled, amount, mode } = configuration();
    if (!enabled) throw new ApiError(503, 'Payments are currently closed.');
    const order = await Purchase.findOneAndUpdate({ user: req.user!._id, mode }, { $setOnInsert: { amount } }, { upsert:true, new:true });
    if (order.paid) throw new ApiError(409,'Your supporter pass is already active.');
    let reference = order.id + '-' + order.attempt;
    let link = await lookup(reference);
    if (order.amount !== amount && link) {
      if (await recordPaid(link)) { res.json(ApiResponse.success({ paid:true })); return; }
      if (link.status === 'created' && link.amount_paid === 0) {
        link = await provider<ProviderLink>('/' + encodeURIComponent(link.id) + '/cancel', {});
      }
      if (!['expired','cancelled'].includes(link.status)) throw new ApiError(409,'Previous payment is being processed. Refresh payment status before trying again.');
    }
    if (order.amount !== amount || (link && ['expired','cancelled'].includes(link.status))) {
      const renewed = await Purchase.findOneAndUpdate({ _id:order._id, attempt: order.attempt, paid:false }, { $inc:{ attempt:1 }, $set:{ amount } }, { new:true });
      if (!renewed) throw new ApiError(409,'Checkout changed. Please retry.');
      reference = order.id + '-' + renewed.attempt;
      link = undefined;
    }
    if (!link) {
      try {
        link = await provider<ProviderLink>('', {
          amount, currency:'INR', accept_partial:false, description:'YuviStack supporter pass (one time)',
          reference_id:reference, callback_url:new URL('/settings?billing=return',env.CLIENT_URL).href, callback_method:'get',
        });
      } catch (err) {
        link = await lookup(reference);
        if (!link) throw err;
      }
    }
    if (link.reference_id !== reference || link.currency !== 'INR' || link.amount !== amount) throw new ApiError(502,'Unexpected checkout details.');
    if (await recordPaid(link)) { res.json(ApiResponse.success({ paid:true })); return; }
    if (link.status !== 'created' || !link.short_url.startsWith('https://')) throw new ApiError(409,'This payment cannot be resumed.');
    res.json(ApiResponse.success({ url:link.short_url }));
  } catch (err) { next(err); }
});
export default router;
