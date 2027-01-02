# DropGuard — Free Trademark & TRO IP Checker, Shopify Theme Detector & 1688 Margin Workbench

<p align="center">
  <img src="store_assets/icon_128x128.png" width="96" height="96" alt="DropGuard Logo" />
</p>

<p align="center">
  <strong>Free USPTO &amp; Illinois TRO trademark screening, Shopify profit margin &amp; break-even ROAS math, and Shopify theme detection for cross-border sellers (Web + Chrome Extension v1.0.8).</strong>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm">
    <img src="https://img.shields.io/badge/Chrome_Web_Store-v1.0.8-brightgreen?logo=googlechrome&logoColor=white" alt="Chrome Web Store v1.0.8" />
  </a>
  <a href="https://dropguard.pages.dev/">
    <img src="https://img.shields.io/badge/Live_Web_Tools-dropguard.pages.dev-2563EB?logo=cloudflare&logoColor=white" alt="DropGuard Live Web Tools" />
  </a>
  <img src="https://img.shields.io/badge/Price-100%25_Free-10B981" alt="100% Free" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License" />
  </a>
  <a href="https://dropguard.pages.dev/zh/">
    <img src="https://img.shields.io/badge/Language-EN_%7C_%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-111827" alt="English and Simplified Chinese" />
  </a>
</p>

---

## Free Web Tools (No Sign-Up Required)

All core DropGuard utilities run directly in your browser in English and Simplified Chinese (`/zh/`):

| Tool | What It Does | English | 简体中文 |
| :--- | :--- | :--- | :--- |
| **Trademark & TRO Checker** | Screens titles against 100,000+ USPTO & Illinois TRO records with anti-evasion decoding, fuzzy matching, and contextual disambiguation | [Open Tool](https://dropguard.pages.dev/trademark-checker/) | [中文版](https://dropguard.pages.dev/zh/trademark-checker/) |
| **Shopify Profit Margin & 1688 Calculator** | Models 18%–28% factory cost brackets, shipping, 65% gross-profit CPA caps, and 1-click 1688 / AliExpress / Taobao sourcing across 19 currencies | [Open Tool](https://dropguard.pages.dev/margin-calculator/) | [中文版](https://dropguard.pages.dev/zh/margin-calculator/) |
| **Break-Even ROAS Calculator** | Calculates pure Break-Even ROAS (`1 / Gross Margin %`) and conservative 65% CPA scaling floors with a 20%–70% margin reference table | [Open Tool](https://dropguard.pages.dev/breakeven-roas-calculator/) | [中文版](https://dropguard.pages.dev/zh/breakeven-roas-calculator/) |
| **Shopify Theme Detector** | Detects active `Shopify.theme` names, official Theme Store IDs, store currencies, and `myshopify.com` domains with SSRF-safe server inspection | [Open Tool](https://dropguard.pages.dev/shopify-theme-detector/) | [中文版](https://dropguard.pages.dev/zh/shopify-theme-detector/) |

### Reference Directories & Compliance Guides
- **200+ High-Risk Brand Index**: [dropguard.pages.dev/trademark/](https://dropguard.pages.dev/trademark/) ([中文索引](https://dropguard.pages.dev/zh/trademark/))
- **Cited TRO Law Firms Reference** (GBC, Keith, AMS, Sullivan): [dropguard.pages.dev/tro-law-firms/](https://dropguard.pages.dev/tro-law-firms/) ([中文目录](https://dropguard.pages.dev/zh/tro-law-firms/))
- **Platform & Category Compliance Guides** (Amazon, Shopify, Etsy, TikTok Shop, 1688): [dropguard.pages.dev/guides/](https://dropguard.pages.dev/guides/) ([中文指南](https://dropguard.pages.dev/zh/guides/))

---

## Free Chrome Extension (v1.0.8)

Install the [DropGuard Chrome Extension](https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm) for live client-side workflows while browsing Shopify stores:

1. **Real-Time Trademark & TRO Radar**: Batch-screens 30+ collection listings at once against 100,000+ USPTO and Illinois (N.D. Ill.) TRO records, including leetspeak/spacing anti-evasion and contextual disambiguation (e.g., Apple tech vs. fruit, Stanley tumblers vs. hand tools).
2. **1688 Factory Cost & Break-Even CPA Overlay**: Auto-reads product prices in 19 currencies, estimates factory unit cost brackets (18%–28%), calculates conservative 65% CPA caps, and opens direct 1688, AliExpress, and Taobao search links.
3. **Live Client-Side Shopify Theme & Store Insights**: Reads active `Shopify.theme` metadata, store currency, and recent product drops directly in the active browser tab (even on storefronts that block server-side requests).
4. **Privacy-First Isolation**: Renders inside an isolated Shadow DOM container with no account login or browsing-history tracking.

---

## Interface Previews

| Trademark & TRO Risk Radar | 1688 Margin & CPA Analysis | Shopify Store & Theme Insights |
| :---: | :---: | :---: |
| <img src="docs/assets/ext-radar-en.png" width="280" alt="DropGuard Trademark & TRO Risk Radar" /> | <img src="docs/assets/ext-sourcing-en.png" width="280" alt="DropGuard 1688 Margin & CPA Analysis" /> | <img src="docs/assets/ext-insights-en.png" width="280" alt="DropGuard Shopify Store Insights" /> |

---

## Architecture & Tech Stack

- **Web Portal (`web/`)**: Astro 5 static generation (448 bilingual EN/ZH canonical pages), React 19 interactive islands, official `shadcn/ui` primitives, Tailwind CSS v4, deployed to Cloudflare Pages (`docs/`).
- **Edge API (`server/`)**: Cloudflare Workers + Hono + Cloudflare D1 (100K+ trademark index) + Cloudflare KV + Turnstile + SSRF-hardened `POST /api/v1/theme-detect`.
- **Chrome Extension (`extension/`)**: Manifest V3, React, TypeScript, Tailwind CSS, Shadow DOM isolation, Vite.

---

## Support & Disclaimer

- **Official Website**: [https://dropguard.pages.dev/](https://dropguard.pages.dev/)
- **Chrome Web Store**: [Install DropGuard (Free)](https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm)
- **Bug Reports & Feature Requests**: [GitHub Issues](https://github.com/zxj0302/dropguard/issues)
- **Policies**: [Privacy Policy](https://dropguard.pages.dev/privacy/) · [Terms of Service](https://dropguard.pages.dev/terms/)
- **License**: [MIT License](./LICENSE)

> **Not Legal Advice:** DropGuard provides automated informational trademark, TRO, pricing, and technical storefront research only. It does not constitute legal advice or guarantee non-infringement. Consult a licensed intellectual property attorney before listing disputed products or responding to a TRO notice.
