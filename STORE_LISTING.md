# Chrome Web Store (CWS) 商店文案、上架资料与合规声明完整指南

本文档专为 **Google Chrome Web Store (CWS) 开发者控制台** 提交与版本更新编写，严格遵循 Google 的 **Single Purpose Policy（单一用途政策）**、**Limited Use Policy（最小权限与数据隐私原则）** 及 **User Data Privacy（用户数据隐私规范）**，确保顺利通过审核。

---

## 1. 基础商品详情 (Store Metadata)

| 字段 | 内容 | 限制说明 |
| :--- | :--- | :--- |
| **扩展名称 (Title)** | `DropGuard: Shopify Spy & Trademark IP Radar` | 42 字符（限 45 字符内） |
| **中文名称** | `DropGuard: Shopify 选品雷达与 TRO 侵权排查` | 用于中文语言包展示 |
| **简短描述 (Short Description)** | `Shopify spy & trademark IP checker: inspect store themes, detect TRO lawsuit risks across 100K+ brands, and spy factory margins in 1 click.` | 132 字符（限 132 字符内） |
| **中文简短描述** | `一键透视 Shopify 独立站主题与上新，秒级排查10万+美国商标与TRO侵权风险，智能反推1688源头出厂底价与保本CPA。` | 60 字符 |
| **主要类目 (Category)** | `Productivity`（工作效率） 或 `Shopping`（购物） | 推荐 `Productivity` |
| **语言支持 (Languages)** | English (United States), 中文 (简体) | 由 `_locales` 自动适配 |
| **隐私政策网址 (Privacy URL)** | `https://dropguard-api.dropguard.workers.dev/privacy` | 保持实时可访问 |
| **支持网址 (Support URL)** | `https://dropguard.pages.dev` | 官方主页 |

---

## 2. 详细功能说明 (Detailed Description)

可直接复制粘贴到 Chrome 开发者控制台的 **“Store Listing” -> “Detailed description”** 富文本框中：

### 英文版（推荐作为 Default 语言展示）

```text
DropGuard is an essential e-commerce intelligence assistant built specifically for dropshippers, DTC brand owners, and Shopify merchants.

Protect your business against costly trademark lawsuits (TROs) while analyzing competitor storefronts with surgical precision:

🛡️ Real-Time Trademark & TRO Infringement Radar
• 100,000+ Trademark Database: Instantly scan product titles against USPTO Federal Registers and historical Illinois (N.D. Ill.) TRO lawsuit databases.
• Anti-Evasion Leetspeak Decoding: Uncovers deceptive copycat variations, symbol disguises (@ for a, $ for s, 0 for o), spaced letters (e.g., L U L U), and Levenshtein fuzzy typos that could freeze your PayPal/Stripe accounts or trigger severe statutory damages.
• Contextual Disambiguation: Sophisticated semantic analysis prevents false positives on generic terms (e.g., distinguishing Apple tech accessories from fresh apples, Stanley drinkware from hardware tools, and Shark/Ninja appliances from animal slippers or toys).
• Instant threat gauge and risk classification (SAFE, WARNING, DANGER) with clear registered trademark ownership details.

🏬 Shopify Store Competitor Insights
• Automated Theme Spy: Instantly reverse-engineer active Shopify themes (Dawn, Impulse, Prestige, Warehouse, etc.) and custom child themes.
• Catalog & Launch Tracker: Estimate total catalog size, explore newly released products, and identify trending items in real time.
• 1-Click Scan: Effortlessly pivot any catalog item into instant trademark risk inspection or supply chain pricing analysis.

🏭 1-Click Supply Chain & Factory Margin Spy
• Direct Factory Sourcing: Instantly jump into 1688 (factory direct pricing), AliExpress (global dropship fulfillment), and Taobao with pre-filtered search queries.
• Margin & CPA Modeling: Calculate realistic factory ex-works unit cost brackets (18%-28% of retail), model estimated gross profit margins, and benchmark maximum recommended Meta/TikTok ad spend (breakeven CPA).

🔒 Privacy First & Zero Intrusiveness:
DropGuard executes its entire user interface inside an isolated Shadow DOM container to prevent host website style interference. We do not require personal login credentials to get started and never harvest or sell your personal browsing history.
```

### 中文版（若控制台配置了单独的中文语言包）

```text
DropGuard 是专为独立站卖家、跨境电商出海团队及 DTC 品牌量身打造的选品情报与合规护航工具。

一键透视竞对独立站运营策略，排查致命的美国 TRO 商标侵权冻结风险，精准测算源头出厂成本与保本广告出价：

🛡️ 秒级 TRO 商标侵权雷达
• 100,000+ 商标数据库：直连 USPTO 美国联邦商标局与伊利诺伊州（TRO 案件高发地）真实判例数据库。
• 智能反混淆与防规避：精准识别黑产变异词、符号替换（如 @ 替换 a、$ 替换 s、0 替换 o）、拆词隔空格（如 L U L U）及编辑距离近似词，防止因无意侵权导致 PayPal、Stripe 资金被美国法院冻结并判处高额赔偿。
• 商业语境精准消歧：独创智能语义消歧模型，杜绝通用词误报（如精准区分 Apple 数码配件与水果生鲜、Stanley 保温杯与五金工具、Shark/Ninja 家电与鲨鱼拖鞋/玩具服饰）。
• 即时风险仪表盘：明确呈现 SAFE、WARNING、DANGER 三级威胁判定，并附带商标持有人及判例归属说明。

🏬 Shopify 独立站竞对透视
• 主题侦探：毫秒级反推当前独立站正在使用的 Shopify 原生主题与定制模板（Dawn、Impulse、Prestige 等）。
• 选品与上新监控：快速透视全店商品规模，抓取最新上架商品与热卖趋势。
• 批量穿梭检测：支持对店内商品进行一键联动侵权筛查与源头寻源比价。

🏭 1688 源头出厂底价与投流利润测算
• 一键源头寻源：一键直达 1688 源头工厂出厂价、AliExpress 全球一件代发与淘宝同款比价。
• 毛利与保本 CPA 反推：智能推算源头出厂底价区间（零售价 18%~28%），自动计算预估毛利率与 Meta / TikTok 保本单均广告费（Breakeven CPA），为选品测款提供坚实的财务底线。

🔒 隐私至上与沙箱隔离：
DropGuard 界面完全构建在 Shadow DOM 隔离沙箱中，绝不干扰目标独立站原有样式。无需账号注册即可使用，绝不收集、倒卖卖家的个人隐私与浏览历史。
```

---

## 3. 单一用途声明 (Single Purpose Justification)

**Google 审核问卷问题**：*Explain how your extension fulfills a single, cohesive purpose.*

> **官方声明文本 (建议直接填入控制台)**：
> "DropGuard has a single, cohesive purpose: providing e-commerce intelligence and intellectual property trademark risk assessments for merchants browsing Shopify storefronts. All core features—including Shopify storefront theme inspection, title trademark infringement checks, and factory cost estimation—strictly serve this single objective of assisting merchants in evaluating product viability and legal compliance."

---

## 4. 权限申请理由声明 (Permission Justifications)

根据 Chrome Web Store 严格的权限最小化审查规范，针对 `manifest.json` 中声明的每一项权限，提供如下技术理由：

### 4.1 `storage` 权限
- **声明理由 (Declaration)**:
  `Required to store an anonymous, randomized device identifier (UUID) generated locally via crypto.randomUUID(). This allows the extension to track the user's daily free scanning quota without requiring personal accounts or third-party tracking cookies. It also persists local user UI preferences (e.g. language and collapsed drawer states).`

### 4.2 `host_permissions` (`<all_urls>`) 权限
- **声明理由 (Declaration)**:
  `Independent Shopify merchants host their storefronts on millions of arbitrary, custom top-level domain names worldwide (e.g., allbirds.com, gymshark.com, colourpop.com) rather than standard *.myshopify.com subdomains. Because independent stores do not belong to a static or predictable list of domains, <all_urls> is strictly necessary for the content script to execute lightweight client-side heuristics (checking for Shopify CDN asset markers and Shopify metadata). On non-Shopify websites, the extension remains completely inactive and performs no DOM modifications.`

> **注意**：本项目已于 v1.0.6 完全移除了 `activeTab` 权限，控制台中无需再声明 `activeTab`。

---

## 5. 用户数据隐私合规 (User Data Privacy Compliance)

在 CWS 开发者控制台 **“Privacy practices”** 标签页中，请按如下标准勾选：

1. **是否收集个人身份信息 (Personally Identifiable Information)?**
   - 勾选：**No**（不收集真实姓名、地址、电子邮箱、电话、身份证件）。
2. **是否收集金融凭据、健康信息或个人通讯?**
   - 勾选：**No**。
3. **数据使用保证 (Data Usage Policy)**:
   - [x] 勾选：`Does not sell or transfer user data to third parties outside of the approved use cases.`
   - [x] 勾选：`Does not use or transfer user data for determining creditworthiness or for lending purposes.`
   - [x] 勾选：`Does not use or transfer user data to serve personalized, re-targeted, or interest-based advertising.`
4. **隐私政策链接 (Privacy Policy URL)**:
   - 填写：`https://dropguard-api.dropguard.workers.dev/privacy`

---

## 6. 自动化上传与提交审核 (CLI Commands)

本项目内置官方 Chrome Web Store API v1.1 自动化部署工具：

### 步骤 1：打包最新生产扩展包
```bash
npm run package
```
*将在根目录生成经过 Vite 优化、包含最新多语言描述的 `dropguard-extension-v1.0.6.zip`。*

### 步骤 2：上传扩展包至 Chrome Web Store 草稿区
```bash
npm run cws:upload
```
*自动通过 OAuth2 连接 Google API，将 `dropguard-extension-v1.0.6.zip` 上传至 Extension ID `beonhmmcnpplhahoicndfabcimbbmjkm`。*

### 步骤 3：正式提交 Google 官方审核
```bash
npm run cws:publish
```
*向 Chrome Web Store API 发送发布请求，进入 Google 官方人工/自动化审核队列。*

> **提示**：如果需要一次性完成上传并提交审核，可运行：
> `node scripts/cws_deploy.js all`
