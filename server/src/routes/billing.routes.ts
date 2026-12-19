import { Router, type RequestHandler } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import mongoose from 'mongoose';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { env } from '../config/env.js';

const TRIAL_DAYS = 6;
const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 365 * DAY_MS;

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  mode: { type: String, required: true },
  amount: { type: Number, required: true },
  paid: { type: Boolean, default: false },
  attempt: { type: Number, default: 1 },
  paidAt: Date,
  expiresAt: Date,
  providerLink: String,
}, { timestamps: true });
schema.index({ user: 1, mode: 1 }, { unique: true });
const Purchase = mongoose.model('SupporterPurchase', schema);

function getTrialStatus(createdAt?: Date | string) {
  const start = createdAt ? new Date(createdAt) : new Date();
  const endsAt = new Date(start.getTime() + TRIAL_DAYS * DAY_MS);
  const msLeft = endsAt.getTime() - Date.now();
  const active = msLeft > 0;
  const daysLeft = active ? Math.max(1, Math.ceil(msLeft / DAY_MS)) : 0;
  return { days: TRIAL_DAYS, active, expired: !active, endsAt, daysLeft };
}

function isSubscriptionActive(order: { paid?: boolean; expiresAt?: Date | null } | null) {
  if (!order?.paid) return false;
  if (!order.expiresAt) return true;
  return new Date(order.expiresAt).getTime() > Date.now();
}

function configuration() {
  const key = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const amount = 9900; // ₹99/year SaaS subscription, in INR paise.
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
  const now = new Date();
  await Purchase.updateOne(
    { ...match, paid: false },
    { $set: { paid: true, paidAt: now, expiresAt: new Date(now.getTime() + YEAR_MS), providerLink: link.id } }
  );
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
    const order = await Purchase.findOne({ user: req.user!._id, mode });
    let paid = isSubscriptionActive(order);
    if (enabled && !paid && order && req.query.refresh === '1') {
      const link = await lookup(order.id + '-' + order.attempt);
      if (link && await recordPaid(link)) {
        const refreshed = await Purchase.findById(order._id);
        paid = isSubscriptionActive(refreshed);
      }
    }
    const trial = getTrialStatus((req.user as any)?.createdAt);
    const hasAccess = paid || trial.active;
    res.json(ApiResponse.success({
      enabled,
      mode,
      amount: paid ? order?.amount : amount,
      currency: 'INR',
      interval: 'year',
      paid,
      paidAt: paid ? order?.paidAt || null : null,
      expiresAt: paid ? order?.expiresAt || null : null,
      trial: {
        days: trial.days,
        active: !paid && trial.active,
        expired: !paid && trial.expired,
        endsAt: trial.endsAt,
        daysLeft: trial.daysLeft,
      },
      hasAccess,
    }));
  } catch (err) { next(err); }
});
router.post('/checkout', async (req, res, next) => {
  try {
    const { enabled, amount, mode } = configuration();
    if (!enabled) throw new ApiError(503, 'Payments are currently closed.');
    let order = await Purchase.findOneAndUpdate({ user: req.user!._id, mode }, { $setOnInsert: { amount } }, { upsert:true, new:true });
    if (isSubscriptionActive(order)) throw new ApiError(409, 'Your annual Pro subscription is already active.');
    if (order.paid && !isSubscriptionActive(order)) {
      order = await Purchase.findOneAndUpdate(
        { _id: order._id },
        { $set: { paid: false, amount }, $inc: { attempt: 1 } },
        { new: true }
      ) || order;
    }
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
          amount, currency:'INR', accept_partial:false, description:'YuviStack Pro — 1 Year Plan (₹99/year)',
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
