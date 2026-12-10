import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequest } from './_middleware.ts';

test('permanently redirects www requests to the canonical hostname with path and query', async () => {
  const response = await onRequest({
    request: new Request('https://www.sicotechnologies.com/contact/?source=footer'),
    next: async () => new Response('not redirected'),
  });

  assert.equal(response.status, 301);
  assert.equal(response.headers.get('Location'), 'https://sicotechnologies.com/contact/?source=footer');
});

test('upgrades the canonical hostname to HTTPS without affecting local development', async () => {
  const response = await onRequest({
    request: new Request('http://sicotechnologies.com/services/'),
    next: async () => new Response('not redirected'),
  });
  const localResponse = await onRequest({
    request: new Request('http://localhost:4321/'),
    next: async () => new Response('local'),
  });

  assert.equal(response.headers.get('Location'), 'https://sicotechnologies.com/services/');
  assert.equal(await localResponse.text(), 'local');
});
