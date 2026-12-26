import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { defaultTestDom as domEnv, SimpleEvent } from './domShim';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { IpRadarTab } from '../src/components/IpRadarTab';
import { StoreInsightsTab } from '../src/components/StoreInsightsTab';
import { SupplySourcingTab } from '../src/components/SupplySourcingTab';
import { DrawerModal } from '../src/components/DrawerModal';
import { FloatingButton } from '../src/components/FloatingButton';
import * as apiService from '../src/services/api';
import { translations } from '../src/i18n';
import {
  initializeDropGuard,
  checkSpaLocationChange,
  resetSpaMonitoringForTest,
  isSpaMonitoringActive,
} from '../src/content/index';

async function flushAsync(turns = 5) {
  for (let i = 0; i < turns; i++) {
    await new Promise((r) => setTimeout(r, 10));
  }
}

function resetDom(url = 'https://test-shop.example/') {
  domEnv.setUrl(url);
  domEnv.doc.head.childNodes = [];
  domEnv.doc.body.childNodes = [];
  // Keep head & body inside documentElement
  domEnv.doc.documentElement.childNodes = [domEnv.doc.head, domEnv.doc.body];
  domEnv.doc.head.parentNode = domEnv.doc.documentElement;
  domEnv.doc.body.parentNode = domEnv.doc.documentElement;
  resetSpaMonitoringForTest();
}

function findButtonsByText(root: any, substr: string) {
  const buttons = root.querySelectorAll('button');
  return buttons.filter((b: any) => (b.textContent || '').includes(substr));
}

test('1. IpRadarTab retains preloaded batch-scan results when switching products with 0 extra /api/v1/ip-check calls', async () => {
  resetDom();
  const fetchCalls: string[] = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    fetchCalls.push(String(url));
    return new Response(JSON.stringify({}), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  const gucciResult: apiService.IpCheckResult = {
    risk_level: 'DANGER',
    risk_score: 95,
    detected_terms: [
      {
        term: 'Gucci',
        matched_text: 'Gucci',
        similarity: 1,
        match_type: 'EXACT',
        owner: 'Guccio Gucci S.p.A.',
        category: 'Luxury',
        lawsuit_risk: 'EXTREME',
        description: 'Registered luxury brand.',
      },
    ],
    summary: 'Matched Gucci',
    product_title_analyzed: 'Gucci Leather Tote Bag',
    checked_at: new Date().toISOString(),
  };

  const nikeResult: apiService.IpCheckResult = {
    risk_level: 'DANGER',
    risk_score: 92,
    detected_terms: [
      {
        term: 'Nike',
        matched_text: 'Nike',
        similarity: 1,
        match_type: 'EXACT',
        owner: 'Nike, Inc.',
        category: 'Footwear',
        lawsuit_risk: 'EXTREME',
        description: 'Registered athletic brand.',
      },
    ],
    summary: 'Matched Nike',
    product_title_analyzed: 'Nike Air Max Sneakers',
    checked_at: new Date().toISOString(),
  };

  try {
    let detectedCount = -1;
    await React.act(async () => {
      root.render(
        React.createElement(IpRadarTab, {
          deviceId: 'test-device-uuid-1234',
          initialTitle: 'Gucci Leather Tote Bag',
          initialResult: gucciResult,
          onQuotaUpdate: () => {},
          onDetectedCountChange: (c) => {
            detectedCount = c;
          },
        })
      );
    });

    assert.ok(container.textContent.includes('Gucci'), 'Initial preloaded Gucci result should render');
    assert.ok(container.textContent.includes('CRITICAL RISK'), 'Initial DANGER risk label should render');
    assert.equal(detectedCount, 1);

    // Switch to second preloaded product
    await React.act(async () => {
      root.render(
        React.createElement(IpRadarTab, {
          deviceId: 'test-device-uuid-1234',
          initialTitle: 'Nike Air Max Sneakers',
          initialResult: nikeResult,
          onQuotaUpdate: () => {},
          onDetectedCountChange: (c) => {
            detectedCount = c;
          },
        })
      );
    });

    assert.ok(container.textContent.includes('Nike'), 'Switched preloaded Nike result should render immediately');
    assert.ok(container.textContent.includes('CRITICAL RISK'), 'Switched DANGER risk label should remain visible');
    assert.equal(detectedCount, 1);
    assert.equal(
      fetchCalls.filter((u) => u.includes('/api/v1/ip-check')).length,
      0,
      'Zero extra /api/v1/ip-check calls should occur when switching preloaded products'
    );
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('2. Non-Shopify tab creates 0 800ms SPA timers and 0 /products.json requests', async () => {
  resetDom('https://news.example.org/article');
  const fetchCalls: string[] = [];
  const intervalDelays: number[] = [];

  const origFetch = globalThis.fetch;
  const origSetInterval = globalThis.setInterval;

  globalThis.fetch = (async (url: any) => {
    fetchCalls.push(String(url));
    return new Response('{}', { status: 404 });
  }) as any;
  globalThis.setInterval = ((fn: any, ms?: number, ...args: any[]) => {
    intervalDelays.push(Number(ms));
    return origSetInterval(fn, ms, ...args);
  }) as any;

  try {
    await initializeDropGuard(false, false);
    assert.equal(domEnv.doc.getElementById('dropguard-root'), null, 'Should not mount on non-Shopify tab');
    assert.equal(fetchCalls.length, 0, 'Should emit 0 /products.json fetch requests on non-Shopify tab');
    assert.equal(
      intervalDelays.filter((d) => d === 800).length,
      0,
      'Should register 0 800ms polling intervals on non-Shopify tab'
    );
    assert.equal(isSpaMonitoringActive(), false, 'SPA monitoring must remain inactive');
  } finally {
    globalThis.fetch = origFetch;
    globalThis.setInterval = origSetInterval;
  }
});

test('3. forceMount calls detectShopify(), activates SPA monitoring, and SPA navigation cleans .dropguard-dom-badge', async () => {
  resetDom('https://my-custom-shopify.example/collections/all');

  // Add Shopify strong signal
  const cdnLink = domEnv.doc.createElement('link');
  cdnLink.setAttribute('href', 'https://cdn.shopify.com/s/files/theme.css');
  domEnv.doc.head.appendChild(cdnLink);

  const fetchCalls: string[] = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    fetchCalls.push(u);
    if (u.includes('/products.json')) {
      return new Response(JSON.stringify({ products: [{ id: 1, title: 'Demo Tee', handle: 'demo-tee' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (u.includes('/api/v1/quota-status')) {
      return new Response(JSON.stringify({ free_mode: true, is_pro: false, limit: 999999, remaining: 999999 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
      });
    }
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as any;

  try {
    await React.act(async () => {
      await initializeDropGuard(true, true);
      await flushAsync(4);
    });

    assert.ok(
      fetchCalls.some((u) => u.includes('/products.json')),
      'forceMount should call detectShopify() which probes /products.json'
    );
    const host = domEnv.doc.getElementById('dropguard-root');
    assert.ok(host && host.shadowRoot, 'DropGuard Shadow DOM host should be mounted');
    assert.ok(
      host.shadowRoot!.textContent.includes('Shopify Live'),
      'forceMount on Shopify page should preserve isShopify=true instead of hardcoding false'
    );
    assert.equal(isSpaMonitoringActive(), true, 'SPA monitoring should activate after manual mount');

    // Add a DOM badge and simulate SPA navigation
    const badge = domEnv.doc.createElement('div');
    badge.className = 'dropguard-dom-badge';
    badge.textContent = 'IP: Test';
    domEnv.doc.body.appendChild(badge);
    assert.equal(domEnv.doc.querySelectorAll('.dropguard-dom-badge').length, 1);

    domEnv.setUrl('https://my-custom-shopify.example/products/demo-tee');
    await React.act(async () => {
      checkSpaLocationChange();
      await flushAsync(3);
    });
    assert.equal(
      domEnv.doc.querySelectorAll('.dropguard-dom-badge').length,
      0,
      'SPA location change must clear .dropguard-dom-badge elements'
    );
    // Also verify forceMount on a non-Shopify page falls back cleanly to isShopify=false
    resetDom('https://plain-blog.example/post');
    await React.act(async () => {
      await initializeDropGuard(true, true);
      await flushAsync(4);
    });
    const nonShopifyHost = domEnv.doc.getElementById('dropguard-root');
    assert.ok(nonShopifyHost && nonShopifyHost.shadowRoot, 'forceMount should mount on non-Shopify page');
    assert.ok(
      nonShopifyHost.shadowRoot!.textContent.includes('Non-Shopify Storefront'),
      'forceMount on non-Shopify page should fall back to isShopify=false'
    );
  } finally {
    resetSpaMonitoringForTest();
    globalThis.fetch = origFetch;
  }
});

test('4. Closed drawer triggers 0 /products.json fetches and avoids redundant scrapes on re-open', async () => {
  resetDom('https://store.example/');
  const fetchCalls: string[] = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    fetchCalls.push(u);
    return new Response(
      JSON.stringify({
        products: [
          {
            id: 101,
            title: 'Ceramic Mug',
            handle: 'ceramic-mug',
            vendor: 'Studio',
            variants: [{ price: '24.00' }],
            images: [],
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    // Render closed
    await React.act(async () => {
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: false,
          isShopify: true,
          deviceId: 'test-dev-1234',
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
      await flushAsync(3);
    });

    assert.equal(
      fetchCalls.filter((u) => u.includes('products.json')).length,
      0,
      'Closed drawer must trigger 0 /products.json fetches'
    );

    // Open drawer -> scrapes once
    await React.act(async () => {
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: true,
          isShopify: true,
          deviceId: 'test-dev-1234',
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
      await flushAsync(4);
    });

    assert.equal(fetchCalls.filter((u) => u.includes('products.json')).length, 1);
    assert.ok(container.textContent.includes('Ceramic Mug'));

    // Close and re-open on same URL -> should not re-scrape
    await React.act(async () => {
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: false,
          isShopify: true,
          deviceId: 'test-dev-1234',
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
      await flushAsync(2);
    });
    await React.act(async () => {
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: true,
          isShopify: true,
          deviceId: 'test-dev-1234',
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
      await flushAsync(2);
    });

    assert.equal(
      fetchCalls.filter((u) => u.includes('products.json')).length,
      1,
      'Re-opening on same URL should not re-scrape /products.json'
    );
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('5. Batch 402 renders PaywallView (and retries on reset) while 429 renders rate-limit banner', async () => {
  resetDom('https://store.example/');
  let batchMode: '402' | '429' | '200' = '402';
  let batchCallCount = 0;

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      return new Response(
        JSON.stringify({
          products: [
            {
              id: 201,
              title: 'Disney Classic Tee',
              handle: 'disney-classic-tee',
              vendor: 'TeeCo',
              variants: [{ price: '29.99' }],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/api/v1/ip-check-batch')) {
      batchCallCount++;
      if (batchMode === '402') {
        return new Response(JSON.stringify({ message: 'Daily free quota exceeded', limit: 3 }), {
          status: 402,
          headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'false' },
        });
      }
      if (batchMode === '429') {
        return new Response(JSON.stringify({ message: 'Rate limit exceeded (429)', limit: 200 }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
        });
      }
      return new Response(
        JSON.stringify({
          total_scanned: 1,
          danger_count: 1,
          warning_count: 0,
          safe_count: 0,
          results: {
            'Disney Classic Tee': {
              risk_level: 'DANGER',
              risk_score: 95,
              top_term: 'Disney',
              detected_count: 1,
              detected_terms: [],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'false' } }
      );
    }
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    let currentQuota: apiService.QuotaInfo = { limit: 3, remaining: 0, isExceeded: false, freeMode: false };
    const rerender = (q: apiService.QuotaInfo) => {
      currentQuota = q;
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: true,
          isShopify: true,
          deviceId: 'test-dev-1234',
          quota: currentQuota,
          onQuotaUpdate: (nq) => rerender(nq),
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
    };

    await React.act(async () => {
      rerender(currentQuota);
      await flushAsync(4);
    });

    // Click Scan All -> triggers 402 -> PaywallView
    const scanBtn = findButtonsByText(container, 'Scan All')[0];
    assert.ok(scanBtn, 'Scan All button should exist');
    await React.act(async () => {
      scanBtn.click();
      await flushAsync(4);
    });

    assert.ok(container.textContent.includes('Upgrade to Pro'), '402 must render PaywallView');

    // Simulate quota replenished -> PaywallView dismisses cleanly
    batchMode = '200';
    await React.act(async () => {
      rerender({ limit: 3, remaining: 3, isExceeded: false, isPro: true, freeMode: false });
      await flushAsync(3);
    });
    assert.ok(!container.textContent.includes('Upgrade to Pro'), 'PaywallView should dismiss when Pro activated');

    // Now test 429 rate limit -> shows rate-limit error banner, NOT PaywallView
    batchMode = '429';
    const scanBtn2 = findButtonsByText(container, 'Scan All')[0] || findButtonsByText(container, 'Rescan')[0];
    await React.act(async () => {
      scanBtn2.click();
      await flushAsync(4);
    });

    assert.ok(container.textContent.includes('Rate limit exceeded'), '429 must show rate-limit banner');
    assert.ok(!container.textContent.includes('Upgrade to Pro'), '429 must NOT render PaywallView');
    assert.ok(batchCallCount >= 2);
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('6. IpRadarTab and SupplySourcingTab render error banner on 429 instead of PaywallView', async () => {
  resetDom('https://store.example/');
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    return new Response(JSON.stringify({ message: 'Too many requests from this IP' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
    });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    await React.act(async () => {
      root.render(
        React.createElement(IpRadarTab, {
          deviceId: 'test-dev-1234',
          initialTitle: 'Test Lamp',
          autoRunTrigger: 1,
          onQuotaUpdate: () => {},
        })
      );
      await flushAsync(4);
    });
    assert.ok(container.textContent.includes('Too many requests from this IP'));
    assert.ok(!container.textContent.includes('Upgrade to Pro'));

    await React.act(async () => {
      root.render(
        React.createElement(SupplySourcingTab, {
          deviceId: 'test-dev-1234',
          initialTitle: 'Test Lamp',
          initialPrice: 39.99,
          initialCurrency: 'EUR',
          autoRunTrigger: 1,
          onQuotaUpdate: () => {},
        })
      );
      await flushAsync(4);
    });
    assert.ok(container.textContent.includes('Too many requests from this IP'));
    assert.ok(!container.textContent.includes('Upgrade to Pro'));
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('7. DrawerModal forwards currency from StoreInsightsTab -> SupplySourcingTab and enforces FREE_MODE UI', async () => {
  resetDom('https://euro-store.example/collections/all');
  const metaCurrency = domEnv.doc.createElement('meta');
  metaCurrency.setAttribute('property', 'og:price:currency');
  metaCurrency.setAttribute('content', 'EUR');
  domEnv.doc.head.appendChild(metaCurrency);

  let capturedSourceBody: any = null;
  let serverFreeMode = true;

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any, init?: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      return new Response(
        JSON.stringify({
          products: [
            {
              id: 301,
              title: 'Nordic Desk Lamp',
              handle: 'nordic-desk-lamp',
              vendor: 'NordicHome',
              variants: [{ price: '49.99' }],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/api/v1/quota-status')) {
      return new Response(
        JSON.stringify({
          free_mode: serverFreeMode,
          is_pro: false,
          limit: serverFreeMode ? 999999 : 3,
          remaining: serverFreeMode ? 999999 : 2,
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-Free-Mode': serverFreeMode ? 'true' : 'false',
          },
        }
      );
    }
    if (u.includes('/api/v1/source-finder')) {
      capturedSourceBody = init?.body ? JSON.parse(String(init.body)) : null;
      return new Response(
        JSON.stringify({
          search_keywords: 'Nordic Desk Lamp',
          profit_estimate: {
            retail_price: 49.99,
            estimated_factory_cost_min: 9.0,
            estimated_factory_cost_max: 14.0,
            estimated_shipping_cost: 5.5,
            estimated_gross_profit: 32.0,
            estimated_gross_margin_percentage: 64,
            currency: 'EUR',
          },
          direct_sourcing_links: {
            aliexpress: 'https://aliexpress.com',
            alibaba1688: 'https://1688.com',
            taobao: 'https://taobao.com',
          },
          dropship_insights: {
            recommended_moq: 1,
            typical_dispatch_time: '24-48h',
            suggested_ad_spend_cap: 20.8,
            sourcing_channel_advice: 'Test',
          },
          analyzed_at: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
        }
      );
    }
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'en',
        })
      );
      await flushAsync(5);
    });

    // FREE_MODE = true assertions
    assert.ok(container.textContent.includes('Free Edition'), 'Bottom bar should show Free Edition in FREE_MODE');
    assert.ok(!container.textContent.includes('Upgrade Pro ($29/mo)'), 'Bottom bar must hide Upgrade Pro CTA in FREE_MODE');
    assert.ok(!container.textContent.includes('3/3 Free'), 'Header should show Free instead of 3/3 Free');

    // Click product Supply quick-action button (exact match "Supply", not "Supply Sourcing" tab)
    const supplyBtn = container
      .querySelectorAll('button')
      .find((b: any) => (b.textContent || '').trim() === 'Supply');
    assert.ok(supplyBtn, 'Supply quick-action button should render for Nordic Desk Lamp');
    await React.act(async () => {
      supplyBtn.click();
      await flushAsync(5);
    });

    assert.ok(capturedSourceBody, 'source-finder should be invoked');
    assert.equal(capturedSourceBody.currency, 'EUR', 'Catalog EUR currency must forward to SupplySourcingTab');
    assert.equal(capturedSourceBody.retail_price, 49.99);

    // Verify ZH FREE_MODE labels ("免费开放" & "免费版")
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'zh',
        })
      );
      await flushAsync(4);
    });
    assert.ok(container.textContent.includes('免费开放'), 'ZH FREE_MODE header pill should show 免费开放');
    assert.ok(container.textContent.includes('免费版'), 'ZH FREE_MODE bottom bar should show 免费版');

    // Switch back to EN and check FREE_MODE = false UI preserves Upgrade Pro & quota pill
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'en',
        })
      );
      await flushAsync(2);
    });
    serverFreeMode = false;
    await React.act(async () => {
      domEnv.win.dispatchEvent(new SimpleEvent('focus'));
      await flushAsync(4);
    });

    assert.ok(container.textContent.includes('2/3 Free'), 'When FREE_MODE=false, header pill shows 2/3 Free');
    assert.ok(
      container.textContent.includes('Upgrade Pro ($29/mo)'),
      'When FREE_MODE=false, bottom bar shows Upgrade Pro ($29/mo)'
    );
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('8. Security & i18n parity checks (narrowed host_permissions, no dropguard-vip-test, complete ZH keys)', () => {
  const manifestPath = path.resolve(process.cwd(), 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  assert.deepEqual(
    manifest.host_permissions,
    ['https://dropguard-api.dropguard.workers.dev/*'],
    'manifest.json host_permissions must be narrowed to DropGuard API origin'
  );
  assert.deepEqual(manifest.content_scripts[0].matches, ['<all_urls>']);

  // Ensure activateTestPro is removed
  assert.equal((apiService as any).activateTestPro, undefined, 'activateTestPro must be removed from api.ts');

  // Ensure dropguard-vip-test is completely stripped from extension/src
  const srcRoot = path.resolve(process.cwd(), 'src');
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  for (const file of walk(srcRoot)) {
    const content = fs.readFileSync(file, 'utf-8');
    assert.ok(!content.includes('dropguard-vip-test'), `${file} must not contain dropguard-vip-test`);
  }

  // Verify EN and ZH i18n key parity
  const collectKeys = (obj: any, prefix = ''): string[] => {
    const keys: string[] = [];
    for (const k of Object.keys(obj)) {
      const next = prefix ? `${prefix}.${k}` : k;
      if (obj[k] && typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
        keys.push(...collectKeys(obj[k], next));
      } else {
        keys.push(next);
      }
    }
    return keys.sort();
  };

  assert.deepEqual(collectKeys(translations.en), collectKeys(translations.zh), 'EN and ZH i18n keys must match');
});

test('9. DrawerModal clears selectedCurrency and product state on non-product SPA navigation', async () => {
  resetDom('https://euro-store.example/products/nordic-desk-lamp');
  const h1 = domEnv.doc.createElement('h1');
  h1.textContent = 'Nordic Desk Lamp';
  domEnv.doc.body.appendChild(h1);

  const metaCurrency = domEnv.doc.createElement('meta');
  metaCurrency.setAttribute('property', 'og:price:currency');
  metaCurrency.setAttribute('content', 'GBP');
  domEnv.doc.head.appendChild(metaCurrency);

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      return new Response(JSON.stringify({ products: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ free_mode: true, is_pro: false, limit: 999999, remaining: 999999 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
    });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'en',
        })
      );
      await flushAsync(4);
    });

    // Switch to Supply Sourcing tab and confirm GBP currency & title were scraped
    const sourcingTab = findButtonsByText(container, 'Supply Sourcing')[0];
    await React.act(async () => {
      sourcingTab.click();
      await flushAsync(2);
    });
    const hasCurrencySpan = (cur: string) =>
      container
        .querySelectorAll('input[type="number"]')
        .some((inp: any) => (inp.parentElement?.textContent || '').includes(cur));
    assert.ok(hasCurrencySpan('GBP'), 'Scraped GBP currency should appear in SupplySourcingTab');

    // Navigate to non-product page (/collections/all) -> currency resets to USD and title clears
    domEnv.setUrl('https://euro-store.example/collections/all');
    await React.act(async () => {
      domEnv.win.dispatchEvent(new SimpleEvent('locationchange'));
      await flushAsync(4);
    });

    assert.ok(!hasCurrencySpan('GBP'), 'Navigating to non-product page must clear selectedCurrency in SupplySourcingTab');
    assert.ok(hasCurrencySpan('USD'), 'SupplySourcingTab should fall back to default USD after reset');
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('10. DrawerModal clears selectedIpResult on SPA product-to-product navigation (/products/a -> /products/b)', async () => {
  resetDom('https://test-shop.example/products/a');
  const h1 = domEnv.doc.createElement('h1');
  h1.textContent = 'Product A';
  domEnv.doc.body.appendChild(h1);

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      return new Response(
        JSON.stringify({
          products: [
            {
              id: 401,
              title: 'Gucci Leather Tote Bag',
              handle: 'gucci-tote',
              vendor: 'Lux',
              variants: [{ price: '199.00' }],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('/api/v1/ip-check-batch')) {
      return new Response(
        JSON.stringify({
          total_scanned: 1,
          danger_count: 1,
          warning_count: 0,
          safe_count: 0,
          results: {
            'Gucci Leather Tote Bag': {
              risk_level: 'DANGER',
              risk_score: 95,
              top_term: 'Gucci',
              detected_count: 1,
              detected_terms: [
                {
                  term: 'Gucci',
                  matched_text: 'Gucci',
                  similarity: 1,
                  match_type: 'EXACT',
                  owner: 'Guccio Gucci S.p.A.',
                  category: 'Luxury',
                  lawsuit_risk: 'EXTREME',
                  description: 'Registered luxury brand.',
                },
              ],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' } }
      );
    }
    return new Response(JSON.stringify({ free_mode: true, is_pro: false, limit: 999999, remaining: 999999 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' },
    });
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'en',
        })
      );
      await flushAsync(5);
    });

    // Run batch scan and click the Radar button on the Gucci item to populate selectedIpResult
    const scanBtn = findButtonsByText(container, 'Scan All')[0];
    assert.ok(scanBtn, 'Scan All button should be rendered');
    await React.act(async () => {
      scanBtn.click();
      await flushAsync(5);
    });

    const radarQuickBtn = container
      .querySelectorAll('button')
      .find((b: any) => (b.textContent || '').trim() === 'Radar');
    assert.ok(radarQuickBtn, 'Radar quick-action button should be rendered');
    await React.act(async () => {
      radarQuickBtn.click();
      await flushAsync(4);
    });

    assert.ok(container.textContent.includes('CRITICAL RISK'), 'Preloaded DANGER result should be visible on IP Radar');
    assert.ok(container.textContent.includes('Guccio Gucci S.p.A.'), 'Gucci owner should be visible');

    // SPA-navigate from /products/a to /products/b
    domEnv.setUrl('https://test-shop.example/products/b');
    h1.textContent = 'Plain Bamboo Mug B';
    await React.act(async () => {
      domEnv.win.dispatchEvent(new SimpleEvent('locationchange'));
      await flushAsync(5);
    });

    assert.ok(
      !container.textContent.includes('CRITICAL RISK'),
      'Navigating to /products/b must clear stale selectedIpResult from /products/a'
    );
    assert.ok(
      !container.textContent.includes('Guccio Gucci S.p.A.'),
      'Stale trademark owner from /products/a must not remain on /products/b'
    );
    const titleInput = container.querySelectorAll('input[type="text"]')[0];
    assert.equal(titleInput?.value, 'Plain Bamboo Mug B', 'Input should update to Product B title');
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('11. StoreInsightsTab.loadData() discards stale concurrent responses and slices >500-char batch titles', async () => {
  resetDom('https://store-a.example/collections/all');

  let resolveFirstCatalog!: (res: Response) => void;
  let catalogCallIndex = 0;
  let capturedBatchTitles: string[] = [];
  const longTitle = '  ' + 'X'.repeat(540) + '  ';
  const expectedNormalizedTitle = 'X'.repeat(500);

  const origFetch = globalThis.fetch;
  globalThis.fetch = ((url: any, init?: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      catalogCallIndex++;
      if (catalogCallIndex === 1) {
        return new Promise<Response>((resolve) => {
          resolveFirstCatalog = resolve;
        });
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            products: [
              {
                id: 502,
                title: longTitle,
                handle: 'store-b-lamp',
                vendor: 'StoreB',
                variants: [{ price: '39.00' }],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
    }
    if (u.includes('/api/v1/ip-check-batch')) {
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      capturedBatchTitles = body.product_titles || [];
      return Promise.resolve(
        new Response(
          JSON.stringify({
            total_scanned: 1,
            danger_count: 1,
            warning_count: 0,
            safe_count: 0,
            results: {
              [expectedNormalizedTitle]: {
                risk_level: 'DANGER',
                risk_score: 95,
                top_term: 'TestBrand',
                detected_count: 1,
                detected_terms: [],
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json', 'X-Free-Mode': 'true' } }
        )
      );
    }
    return Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  try {
    // Start first loadData() on Store A (remains pending)
    await React.act(async () => {
      root.render(
        React.createElement(StoreInsightsTab, {
          isOpen: true,
          isShopify: true,
          deviceId: 'test-dev-1234',
          onSelectProductForRadar: () => {},
          onSelectProductForSourcing: () => {},
        })
      );
      await flushAsync(2);
    });

    // Navigate rapidly to Store B while Store A request is still in-flight
    domEnv.setUrl('https://store-b.example/collections/all');
    await React.act(async () => {
      domEnv.win.dispatchEvent(new SimpleEvent('locationchange'));
      await flushAsync(4);
    });

    assert.ok(container.textContent.includes('StoreB'), 'Newer Store B catalog should render');

    // Now resolve the stale Store A request -> must be discarded
    await React.act(async () => {
      resolveFirstCatalog(
        new Response(
          JSON.stringify({
            products: [
              {
                id: 501,
                title: 'Store A Stale Hat',
                handle: 'stale-hat',
                vendor: 'StaleVendorA',
                variants: [{ price: '19.00' }],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
      await flushAsync(4);
    });

    assert.ok(!container.textContent.includes('Store A Stale Hat'), 'Stale response must not overwrite newer catalog');
    assert.ok(container.textContent.includes('StoreB'), 'Newer Store B catalog must remain intact');

    // Run batch scan on the >500-char title and verify 500-char normalization + lookup
    const scanBtn = findButtonsByText(container, 'Scan All')[0];
    assert.ok(scanBtn, 'Scan All button should be enabled');
    await React.act(async () => {
      scanBtn.click();
      await flushAsync(4);
    });

    assert.equal(capturedBatchTitles.length, 1);
    assert.equal(capturedBatchTitles[0].length, 500, 'Batch scan must trim and slice titles to 500 chars');
    assert.equal(capturedBatchTitles[0], expectedNormalizedTitle);
    assert.ok(container.textContent.includes('TestBrand'), 'Normalized batch result should map back to >500-char row');
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});

test('12. FREE_MODE hides static PRO badge in DrawerModal and FloatingButton', async () => {
  resetDom('https://store.example/collections/all');
  let serverFreeMode = true;
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any) => {
    const u = String(url);
    if (u.includes('products.json')) {
      return new Response(JSON.stringify({ products: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(
      JSON.stringify({
        free_mode: serverFreeMode,
        is_pro: false,
        limit: serverFreeMode ? 999999 : 3,
        remaining: serverFreeMode ? 999999 : 2,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-Free-Mode': serverFreeMode ? 'true' : 'false',
        },
      }
    );
  }) as any;

  const container = domEnv.doc.createElement('div');
  domEnv.doc.body.appendChild(container);
  const root = createRoot(container as any);

  const hasExactProBadge = (rootEl: any) =>
    rootEl.querySelectorAll('span').some((sp: any) => (sp.textContent || '').trim() === 'PRO');

  try {
    // 1. FloatingButton in FREE_MODE=true hides PRO pill
    await React.act(async () => {
      root.render(
        React.createElement(FloatingButton, {
          isOpen: false,
          isShopify: true,
          isFreeMode: true,
          lang: 'en',
        })
      );
      await flushAsync(2);
    });
    assert.equal(hasExactProBadge(container), false, 'FloatingButton must hide PRO badge when isFreeMode=true');

    // FloatingButton in FREE_MODE=false shows PRO pill
    await React.act(async () => {
      root.render(
        React.createElement(FloatingButton, {
          isOpen: false,
          isShopify: true,
          isFreeMode: false,
          lang: 'en',
        })
      );
      await flushAsync(2);
    });
    assert.equal(hasExactProBadge(container), true, 'FloatingButton should show PRO badge when isFreeMode=false');

    // 2. DrawerModal in FREE_MODE=true hides PRO pill
    await React.act(async () => {
      root.render(
        React.createElement(DrawerModal, {
          isOpen: true,
          onClose: () => {},
          deviceId: 'test-dev-1234',
          isShopify: true,
          lang: 'en',
        })
      );
      await flushAsync(5);
    });
    assert.equal(hasExactProBadge(container), false, 'DrawerModal must hide static PRO badge in FREE_MODE');

    // DrawerModal when server toggles free_mode=false shows PRO pill
    serverFreeMode = false;
    await React.act(async () => {
      domEnv.win.dispatchEvent(new SimpleEvent('focus'));
      await flushAsync(4);
    });
    assert.equal(hasExactProBadge(container), true, 'DrawerModal should show PRO badge when free_mode=false');
  } finally {
    await React.act(async () => {
      root.unmount();
    });
    globalThis.fetch = origFetch;
  }
});
