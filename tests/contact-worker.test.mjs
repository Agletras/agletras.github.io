import assert from 'node:assert/strict';
import worker from '../cloudflare/contact-worker/src/index.js';

const origin = 'https://agletras.tech';
const allowed = 'https://agletras.tech,https://agletras.github.io';
const sent = [];
const env = {
  ALLOWED_ORIGINS: allowed,
  TURNSTILE_SECRET_KEY: 'test-secret',
  EMAIL: {
    async send(message) {
      sent.push(message);
      return { messageId: 'test-message-id' };
    },
  },
};

const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  assert.equal(String(url), 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(options.method, 'POST');
  assert.equal(new URLSearchParams(options.body).get('secret'), 'test-secret');
  return new Response(JSON.stringify({ success: true, action: 'contact', hostname: 'agletras.tech' }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};

function formPayload(overrides = {}) {
  return {
    name: 'Sample Visitor',
    email: 'visitor@example.com',
    phone: '+91 90000 00000',
    service: 'Business & Evidence Intelligence',
    details: 'Please check a supplier before we enter a contract.',
    consent: true,
    website: '',
    turnstileToken: 'test-turnstile-token',
    ...overrides,
  };
}

function request(body, requestOrigin = origin, path = '/api/contact') {
  return new Request(`https://agletras-contact.example.workers.dev${path}`, {
    method: 'POST',
    headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

try {
  const preflight = await worker.fetch(new Request('https://agletras-contact.example.workers.dev/api/contact', {
    method: 'OPTIONS',
    headers: { Origin: origin },
  }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);

  const blocked = await worker.fetch(request(formPayload(), 'https://attacker.example'), env);
  assert.equal(blocked.status, 403);
  assert.equal(sent.length, 0);

  const invalid = await worker.fetch(request(formPayload({ details: '' })), env);
  assert.equal(invalid.status, 400);
  assert.equal(sent.length, 0);

  const bot = await worker.fetch(request(formPayload({ website: 'spam.example' })), env);
  assert.equal(bot.status, 202);
  assert.equal(sent.length, 0);

  const accepted = await worker.fetch(request(formPayload({ name: '<script>alert(1)</script>' })), env);
  assert.equal(accepted.status, 200);
  assert.equal((await accepted.json()).ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'info.agletras@gmail.com');
  assert.equal(sent[0].from.email, 'website@agletras.tech');
  assert.equal(sent[0].replyTo.email, 'visitor@example.com');
  assert.ok(!sent[0].html.includes('<script>alert(1)</script>'));
  assert.ok(sent[0].html.includes('&lt;script&gt;'));

  const wrongAction = await worker.fetch(request(formPayload()), {
    ...env,
    EMAIL: {
      async send() {
        throw new Error('Must not send when Turnstile action is mismatched');
      },
    },
  });
  assert.equal(wrongAction.status, 400);
  assert.equal(sent.length, 1);

  const noSecret = await worker.fetch(request(formPayload()), {
    ALLOWED_ORIGINS: allowed,
    EMAIL: env.EMAIL,
  });
  assert.equal(noSecret.status, 503);

  console.log('✓ Contact Worker origin checks, validation, honeypot, Turnstile, HTML escaping and email routing verified.');
} finally {
  globalThis.fetch = originalFetch;
}
