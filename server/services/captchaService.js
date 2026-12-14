import crypto from 'crypto';
import { config } from '../config/env.js';

const CAPTCHA_TTL_MS = 10 * 60 * 1000;
const usedNonces = new Map();

function pruneExpiredNonces(now) {
  for (const [nonce, expiresAt] of usedNonces.entries()) {
    if (expiresAt <= now) {
      usedNonces.delete(nonce);
    }
  }
}

function signPayload(payloadB64) {
  return crypto
    .createHmac('sha256', config.jwtSecret)
    .update(payloadB64)
    .digest('base64url');
}

function hashAnswer(answer, nonce) {
  return crypto
    .createHmac('sha256', config.jwtSecret)
    .update(`${nonce}:${String(answer).trim().toLowerCase()}`)
    .digest('hex');
}

function buildChallengeSvg(expressionText) {
  const chars = expressionText.split('');
  const rand = (min, max) => min + (crypto.randomBytes(1)[0] / 255) * (max - min);

  const charElements = chars
    .map((ch, idx) => {
      const x = 18 + idx * 24;
      const y = 32 + Math.round(rand(-4, 4));
      const rot = Math.round(rand(-10, 10));
      return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" fill="#071D49" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700">${ch}</text>`;
    })
    .join('');

  const line1Y1 = Math.round(rand(10, 22));
  const line1Y2 = Math.round(rand(28, 42));
  const line2Y1 = Math.round(rand(30, 44));
  const line2Y2 = Math.round(rand(8, 24));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="48" viewBox="0 0 210 48" role="img" aria-label="Security math challenge">
  <rect width="210" height="48" rx="4" fill="#F4F7FB" stroke="#E1E7EF" stroke-width="1"/>
  <path d="M8 ${line1Y1} Q 105 ${line2Y1}, 202 ${line1Y2}" fill="none" stroke="#004C97" stroke-opacity="0.22" stroke-width="1.5"/>
  <path d="M12 ${line2Y1} Q 105 ${line1Y1}, 198 ${line2Y2}" fill="none" stroke="#3898EC" stroke-opacity="0.28" stroke-width="1.2"/>
  <circle cx="42" cy="14" r="1.5" fill="#004C97" fill-opacity="0.25"/>
  <circle cx="164" cy="34" r="1.5" fill="#004C97" fill-opacity="0.25"/>
  ${charElements}
</svg>`;
}

export function createCaptchaChallenge() {
  const now = Date.now();
  pruneExpiredNonces(now);

  const isAdd = crypto.randomInt(0, 2) === 0;
  const a = isAdd ? crypto.randomInt(4, 18) : crypto.randomInt(11, 24);
  const b = isAdd ? crypto.randomInt(2, 14) : crypto.randomInt(2, 10);
  const answer = isAdd ? a + b : a - b;
  const symbol = isAdd ? '+' : '-';
  const spoken = isAdd ? `What is ${a} plus ${b}?` : `What is ${a} minus ${b}?`;
  const displayExpr = `${a} ${symbol} ${b} = ?`;

  const nonce = crypto.randomBytes(12).toString('base64url');
  const exp = now + CAPTCHA_TTL_MS;
  const answerHash = hashAnswer(String(answer), nonce);
  const payloadB64 = Buffer.from(JSON.stringify({ nonce, exp, answerHash }), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);

  const svgMarkup = buildChallengeSvg(displayExpr);
  const svgDataUri = `data:image/svg+xml;base64,${Buffer.from(svgMarkup, 'utf8').toString('base64')}`;

  return {
    token: `${payloadB64}.${sig}`,
    svgDataUri,
    promptLabel: spoken,
    expiresInSeconds: Math.floor(CAPTCHA_TTL_MS / 1000),
  };
}

export async function verifyCaptchaSubmission(body, clientIp) {
  // Honeypot check: bots often populate hidden URL/website inputs
  if (body?.companyWebsite && String(body.companyWebsite).trim().length > 0) {
    return { ok: false, reason: 'Automated submission rejected.' };
  }

  // Cloudflare Turnstile verification when configured
  if (config.turnstileSecretKey) {
    const turnstileToken = String(body?.turnstileToken || body?.['cf-turnstile-response'] || '').trim();
    if (!turnstileToken) {
      return { ok: false, reason: 'Please complete the Cloudflare security check before submitting.' };
    }

    try {
      const formBody = new URLSearchParams();
      formBody.append('secret', config.turnstileSecretKey);
      formBody.append('response', turnstileToken);
      if (clientIp) formBody.append('remoteip', clientIp);

      const cfRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: formBody,
      });
      const cfJson = await cfRes.json();
      if (!cfJson?.success) {
        return { ok: false, reason: 'Security verification failed. Please retry the CAPTCHA check.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: 'Unable to verify CAPTCHA right now. Please try again.' };
    }
  }

  // Built-in HMAC signed math challenge verification
  const token = String(body?.captchaToken || '').trim();
  const answer = String(body?.captchaAnswer || '').trim();

  if (!token || !answer) {
    return { ok: false, reason: 'Please complete the CAPTCHA verification before sending your enquiry.' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, reason: 'Invalid CAPTCHA token. Please refresh the challenge and try again.' };
  }

  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return { ok: false, reason: 'CAPTCHA verification signature is invalid. Please refresh and try again.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, reason: 'Malformed CAPTCHA token. Please refresh and try again.' };
  }

  const now = Date.now();
  pruneExpiredNonces(now);

  if (!payload?.exp || payload.exp < now) {
    return { ok: false, reason: 'CAPTCHA challenge expired. Please solve the new challenge and try again.' };
  }

  if (!payload?.nonce || usedNonces.has(payload.nonce)) {
    return { ok: false, reason: 'This CAPTCHA challenge was already used. Please solve a new challenge.' };
  }

  const expectedHash = hashAnswer(answer, payload.nonce);
  const hashBufA = Buffer.from(String(payload.answerHash || ''), 'utf8');
  const hashBufB = Buffer.from(expectedHash, 'utf8');
  if (hashBufA.length !== hashBufB.length || !crypto.timingSafeEqual(hashBufA, hashBufB)) {
    return { ok: false, reason: 'Incorrect CAPTCHA answer. Please solve the challenge and try again.' };
  }

  usedNonces.set(payload.nonce, payload.exp);
  return { ok: true };
}
