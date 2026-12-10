import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequestPost } from './contact.ts';

const validInquiry = {
  name: 'Taylor Example',
  email: 'taylor@example.com',
  phone: '',
  company: '',
  interest: 'General Inquiry',
  message: 'I would like to discuss a project.',
  website: '',
  turnstileToken: '',
};

function requestWith(body: unknown): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('rejects invalid email and unsupported service values before delivery', async () => {
  for (const body of [
    { ...validInquiry, email: 'not-an-email' },
    { ...validInquiry, interest: 'Unlisted service' },
    { ...validInquiry, message: 'x'.repeat(5001) },
  ]) {
    const response = await onRequestPost({ request: requestWith(body), env: { MOCK_CONTACT_DELIVERY: 'true' } });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: 'Please check the required fields and try again.' });
  }
});

test('accepts a valid inquiry in explicit localhost mock mode', async () => {
  const response = await onRequestPost({
    request: requestWith(validInquiry),
    env: { MOCK_CONTACT_DELIVERY: 'true' },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: "Thank you for reaching out! We've received your inquiry and look forward to exploring how we can help your business move forward.",
  });
});

test('does not enable mock delivery outside localhost', async () => {
  const request = new Request('https://sicotechnologies.com/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validInquiry),
  });
  const response = await onRequestPost({
    request,
    env: { MOCK_CONTACT_DELIVERY: 'true' },
  });

  assert.equal(response.status, 503);
});

test('verifies Turnstile and sends all inquiry fields through Resend', async (t) => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    calls.push({ url, init });
    if (url.includes('siteverify')) {
      return Response.json({ success: true, hostname: 'sicotechnologies.com' });
    }
    return new Response(null, { status: 200 });
  });

  const inquiry = {
    ...validInquiry,
    name: 'Taylor Example',
    phone: '555-0100',
    company: 'Example Co.',
    interest: 'Custom Software Design & Development',
    message: 'We need a custom project portal.',
    turnstileToken: 'validated-token',
  };
  const request = new Request('https://sicotechnologies.com/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.10' },
    body: JSON.stringify(inquiry),
  });
  const response = await onRequestPost({
    request,
    env: { RESEND_API_KEY: 'test-key', TURNSTILE_SECRET_KEY: 'test-secret' },
  });

  assert.equal(response.status, 200);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  const verification = new URLSearchParams(String(calls[0].init?.body));
  assert.equal(verification.get('response'), 'validated-token');
  assert.equal(verification.get('remoteip'), '192.0.2.10');

  assert.equal(calls[1].url, 'https://api.resend.com/emails');
  const email = JSON.parse(String(calls[1].init?.body));
  assert.deepEqual(email.to, ['info@sicotechnologies.com']);
  assert.equal(email.from, 'no-reply@sicotechnologies.com');
  assert.equal(email.reply_to, inquiry.email);
  assert.equal(email.subject, 'SICO Technologies — New Business Inquiry');
  for (const field of [inquiry.name, inquiry.email, inquiry.phone, inquiry.company, inquiry.interest, inquiry.message]) {
    assert.ok(email.text.includes(field));
  }
});

test('rejects a failed Turnstile challenge without sending email', async (t) => {
  let fetchCount = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    fetchCount += 1;
    return Response.json({ success: false, hostname: 'sicotechnologies.com' });
  });

  const response = await onRequestPost({
    request: new Request('https://sicotechnologies.com/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validInquiry, turnstileToken: 'invalid-token' }),
    }),
    env: { RESEND_API_KEY: 'test-key', TURNSTILE_SECRET_KEY: 'test-secret' },
  });

  assert.equal(response.status, 400);
  assert.equal(fetchCount, 1);
});

test('returns a generic delivery failure when Resend rejects the message', async (t) => {
  let fetchCount = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    fetchCount += 1;
    if (fetchCount === 1) return Response.json({ success: true, hostname: 'sicotechnologies.com' });
    return new Response('provider diagnostic details', { status: 500 });
  });

  const response = await onRequestPost({
    request: new Request('https://sicotechnologies.com/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validInquiry, turnstileToken: 'validated-token' }),
    }),
    env: { RESEND_API_KEY: 'test-key', TURNSTILE_SECRET_KEY: 'test-secret' },
  });

  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), {
    message: 'We could not send your inquiry right now. Please try again or email info@sicotechnologies.com.',
  });
  assert.equal(fetchCount, 2);
});

test('rejects oversized payloads', async () => {
  const request = new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': '16385' },
    body: '{}',
  });
  const response = await onRequestPost({ request, env: {} });

  assert.equal(response.status, 413);
});

test('caps streamed request bodies even without a content-length header', async () => {
  const request = new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validInquiry, message: 'x'.repeat(17_000) }),
  });
  const response = await onRequestPost({ request, env: {} });

  assert.equal(response.status, 413);
});
