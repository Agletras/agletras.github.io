const RECIPIENT_EMAIL = 'info.agletras@gmail.com';
const SENDER_EMAIL = 'website@notify.agletras.tech';
const MAX_BODY_BYTES = 12_000;
const SERVICES = new Set([
  'Research & Market Intelligence',
  'Business & Evidence Intelligence',
  'AI Research & Workflow Automation',
  'Not sure yet',
]);

function allowedOrigins(env) {
  return new Set(
    String(env.ALLOWED_ORIGINS || 'https://agletras.tech,https://agletras.github.io')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

function json(data, status, origin, allowed) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  });
  if (origin && allowed.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
  }
  const body = status === 204 ? null : JSON.stringify(data);
  return new Response(body, { status, headers });
}

function clean(value, maxLength) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLength)
    : '';
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

async function readJsonLimited(request) {
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return { error: 'Request is too large.' };
  }
  if (!request.body) return { error: 'Request body is missing.' };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return { error: 'Request is too large.' };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { data: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { error: 'Request body must be valid JSON.' };
  }
}

async function verifyTurnstile(token, request, env, origin) {
  if (!env.TURNSTILE_SECRET_KEY) return { configured: false };
  if (!token) return { success: false };

  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET_KEY,
    response: token,
  });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return { success: false };
  const result = await response.json();
  const expectedHost = new URL(origin).hostname;
  return {
    configured: true,
    success:
      result.success === true &&
      result.action === 'contact' &&
      result.hostname === expectedHost,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = allowedOrigins(env);

    if (url.pathname === '/health' && request.method === 'GET') {
      return json({ ok: true, service: 'agletras-contact' }, 200, origin, allowed);
    }
    if (url.pathname !== '/api/contact') {
      return json({ ok: false, error: 'Not found.' }, 404, origin, allowed);
    }
    if (!origin || !allowed.has(origin)) {
      return json({ ok: false, error: 'This website origin is not allowed.' }, 403, '', allowed);
    }
    if (request.method === 'OPTIONS') {
      return json({ ok: true }, 204, origin, allowed);
    }
    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Method not allowed.' }, 405, origin, allowed);
    }
    if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
      return json({ ok: false, error: 'Content-Type must be application/json.' }, 415, origin, allowed);
    }

    const parsed = await readJsonLimited(request);
    if (parsed.error) return json({ ok: false, error: parsed.error }, 400, origin, allowed);
    const data = parsed.data || {};

    // Honeypot: quietly accept automated submissions without sending an email.
    if (clean(data.website, 200)) {
      return json({ ok: true }, 202, origin, allowed);
    }

    const name = clean(data.name, 120);
    const email = clean(data.email, 254).toLowerCase();
    const phone = clean(data.phone, 50);
    const service = clean(data.service, 100);
    const details = clean(data.details, 4000);
    const consent = data.consent === true;

    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !phone ||
      !SERVICES.has(service) ||
      details.length < 5 ||
      !consent
    ) {
      return json({ ok: false, error: 'Please check the required form fields and consent.' }, 400, origin, allowed);
    }

    if (!env.EMAIL || typeof env.EMAIL.send !== 'function') {
      return json({ ok: false, error: 'Email delivery is not configured yet.' }, 503, origin, allowed);
    }
    if (!env.TURNSTILE_SECRET_KEY) {
      return json({ ok: false, error: 'The security check is not configured yet.' }, 503, origin, allowed);
    }

    let challenge;
    try {
      challenge = await verifyTurnstile(clean(data.turnstileToken, 2048), request, env, origin);
    } catch (error) {
      console.error(JSON.stringify({
        event: 'turnstile_verification_failed',
        message: error instanceof Error ? error.message : 'unknown',
      }));
      return json({ ok: false, error: 'The security check could not be verified. Please try again.' }, 502, origin, allowed);
    }
    if (!challenge.configured) {
      return json({ ok: false, error: 'The security check is not configured yet.' }, 503, origin, allowed);
    }
    if (!challenge.success) {
      return json({ ok: false, error: 'The security check expired or was not accepted. Please try again.' }, 400, origin, allowed);
    }

    const text = [
      'New Agletras website enquiry',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      '',
      'Details:',
      details,
    ].join('\n');
    const html = `<h2>New Agletras website enquiry</h2>
<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
<p><strong>Service:</strong> ${escapeHtml(service)}</p>
<p><strong>Details:</strong></p>
<p>${escapeHtml(details).replace(/\n/g, '<br>')}</p>`;

    try {
      await env.EMAIL.send({
        from: { email: SENDER_EMAIL, name: 'Agletras Website' },
        to: RECIPIENT_EMAIL,
        replyTo: { email, name },
        subject: `New Agletras enquiry — ${service}`,
        text,
        html,
      });
      return json({ ok: true }, 200, origin, allowed);
    } catch (error) {
      console.error(JSON.stringify({
        event: 'contact_email_send_failed',
        code: error && typeof error === 'object' && 'code' in error ? error.code : 'unknown',
      }));
      return json({ ok: false, error: 'The enquiry could not be delivered. Please try again or email info.agletras@gmail.com.' }, 502, origin, allowed);
    }
  },
};
