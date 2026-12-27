import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import {
  detectShopifyTheme,
  validateThemeTargetUrl,
} from '../src/services/themeDetector.js';

test('Challenger Regression 1: SSRF validator must block RFC 2765 IPv4-translated IPv6 (::ffff:0:0:0/96)', async () => {
  for (const unsafeUrl of [
    'http://[::ffff:0:127.0.0.1]/',
    'http://[::ffff:0:169.254.169.254]/latest/meta-data/',
    'http://[::ffff:0:10.0.0.1]/',
  ]) {
    const validated = validateThemeTargetUrl(unsafeUrl);
    assert.equal(validated.ok, false, `Expected validateThemeTargetUrl to reject ${unsafeUrl}`);
    if (!validated.ok) {
      assert.equal(validated.error, 'UNSAFE_URL');
    }

    let fetchCalled = false;
    const res = await app.request(
      '/api/v1/theme-detect',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-Id': 'dg-challenger-ssrf-001',
        },
        body: JSON.stringify({ url: unsafeUrl }),
      },
      {
        FREE_MODE: 'true',
        __THEME_FETCH_IMPL: async () => {
          fetchCalled = true;
          return new Response('<html></html>', { status: 200 });
        },
      } as any
    );

    assert.equal(fetchCalled, false, `fetch() must not be called for ${unsafeUrl}`);
    assert.equal(res.status, 400, `Expected 400 UNSAFE_URL for ${unsafeUrl}, got ${res.status}`);
    const body = (await res.json()) as any;
    assert.equal(body.error, 'UNSAFE_URL');
  }
});

test('Challenger Regression 2: parseShopifyThemeFromHtml must scan past earlier broken/empty Shopify.theme matches', async () => {
  const htmlWithComment =
    '<html><head><script>/* Shopify.theme = {broken */</script>' +
    '<script>Shopify.theme = {"name":"Prestige","id":42,"theme_store_id":855,"role":"main"};</script></head></html>';

  const commentRes = await detectShopifyTheme(new URL('https://example-shop.com/'), {
    fetchImpl: async () =>
      new Response(htmlWithComment, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  });
  assert.equal(commentRes.ok, true);
  if (commentRes.ok) {
    assert.equal(commentRes.data.status, 'detected');
    assert.equal(commentRes.data.theme?.name, 'Prestige');
    assert.equal(commentRes.data.theme?.theme_store_id, 855);
    assert.equal(commentRes.data.theme?.confidence, 'high');
  }

  const htmlWithEmptyStub =
    '<html><head><script>window.Shopify = {}; Shopify.theme = {};</script>' +
    '<script>Shopify.theme = {"name":"Dawn","id":1,"theme_store_id":887,"role":"main"};</script></head></html>';

  const stubRes = await detectShopifyTheme(new URL('https://example-shop.com/'), {
    fetchImpl: async () =>
      new Response(htmlWithEmptyStub, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  });
  assert.equal(stubRes.ok, true);
  if (stubRes.ok) {
    assert.equal(stubRes.data.status, 'detected');
    assert.equal(stubRes.data.theme?.name, 'Dawn');
    assert.equal(stubRes.data.theme?.theme_store_id, 887);
    assert.equal(stubRes.data.theme?.confidence, 'high');
  }
});

test('Challenger Regression 3: JS-literal Shopify.theme fallback must ignore nested object keys and handle escaped quotes', async () => {
  const htmlNested =
    '<html><head><script>Shopify.theme = {settings: {name: "WrongNested"}, name: "Prestige Custom", id: 555, theme_store_id: 855, role: "main"};</script></head></html>';

  const nestedRes = await detectShopifyTheme(new URL('https://example-shop.com/'), {
    fetchImpl: async () =>
      new Response(htmlNested, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  });
  assert.equal(nestedRes.ok, true);
  if (nestedRes.ok) {
    assert.equal(nestedRes.data.theme?.name, 'Prestige Custom');
  }

  const htmlEscaped =
    '<html><head><script>Shopify.theme = {name: "My \\"Dawn\\" JS", id: 556, theme_store_id: 887, role: "main"};</script></head></html>';

  const escapedRes = await detectShopifyTheme(new URL('https://example-shop.com/'), {
    fetchImpl: async () =>
      new Response(htmlEscaped, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  });
  assert.equal(escapedRes.ok, true);
  if (escapedRes.ok) {
    assert.equal(escapedRes.data.theme?.name, 'My "Dawn" JS');
  }
});
