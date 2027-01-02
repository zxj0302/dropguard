# Chrome Web Store (CWS) 商店文案、上架资料与合规声明完整指南

本文档专为 **Google Chrome Web Store (CWS) 开发者控制台** 提交与版本更新编写，严格遵循 Google 的 **Single Purpose Policy（单一用途政策）**、**Limited Use Policy（最小权限与数据隐私原则）** 及 **User Data Privacy（用户数据隐私规范）**，确保真实透明、与 `extension/manifest.json` 权限声明完全一致。

---

## 1. 基础商品详情 (Store Metadata)

| 字段 | 内容 | 限制说明 |
| :--- | :--- | :--- |
| **扩展名称 (Title)** | `DropGuard: Free Trademark & TRO IP Checker` | 42 字符（限 45 字符内） |
| **中文名称** | `DropGuard: 免费美国商标与 TRO 侵权排查工具` | 用于中文语言包展示 |
| **简短描述 (Short Description)** | `Free trademark & TRO infringement checker for cross-border sellers, plus 1-click Shopify store spy, batch scan & 1688 margin tools.` | 131 字符（限 132 字符内） |
| **中文简短描述** | `跨境卖家免费商标与TRO侵权排查助手，支持10万+USPTO商标库检索、1688出厂价与保本CPA测算，附赠Shopify独立站选品洞察与批量扫描。` | 76 字符 |
| **主要类目 (Category)** | `Productivity`（工作效率） 或 `Shopping`（购物） | 推荐 `Productivity` |
| **语言支持 (Languages)** | English (United States), 中文 (简体) | 由 `_locales` 自动适配 |
| **隐私政策网址 (Privacy URL)** | `https://dropguard-api.dropguard.workers.dev/privacy` | 保持实时可访问 |
| **支持网址 (Support URL)** | `https://dropguard.pages.dev` | 官方主页 |

---

## 2. 详细功能说明 (Detailed Description)

可直接复制粘贴到 Chrome 开发者控制台的 **“Store Listing” -> “Detailed description”** 富文本框中：

### 英文版（推荐作为 Default 语言展示）

```text
DropGuard is a free trademark & TRO (Temporary Restraining Order) infringement checker built for cross-border e-commerce sellers across Amazon, Etsy, TikTok Shop, Shopify, and 1688 sourcing workflows.

Screen product titles before listing or running paid ads — plus get Shopify Store Spy & 30+ catalog batch IP scanning as free built-in bonuses:

🛡️ Free Trademark & TRO Infringement Checker (Core Tool)
• 100,000+ USPTO & TRO Brand Records: Check product titles against curated high-risk TRO brands and USPTO trademark records before publishing listings.
• Anti-Evasion & Fuzzy Matching: Detects leetspeak disguises (@ for a, $ for s, 0 for o), spaced letters (e.g., L U L U), and Levenshtein fuzzy variants that often trigger marketplace IP complaints or payment holds.
• Context-Aware Disambiguation: Reduces false positives on common e-commerce words (e.g., distinguishing Ring doorbell devices from LED ring lights, Polo Ralph Lauren from classic polo shirts, or Shark/Ninja appliances from plush toys and costumes).
• Instant Risk Classification: Clear SAFE, WARNING, and DANGER levels with rights-holder and category details. (Informational reference only — not legal advice.)

🏭 1688 Supply Sourcing & Breakeven CPA Calculator
• Direct Sourcing Links: Jump straight to 1688, AliExpress, Taobao, and Google Lens visual search from any product title or image.
• Unit Margin & Ad Cap Modeling: Estimate factory ex-works cost brackets (18%-28% of retail), gross margin space, and breakeven Meta/TikTok ad CPA limits.

🎁 Free Bonus: Shopify Store Spy & 30+ Catalog Batch Scan
• Automatic Shopify Detection: On Shopify storefronts, DropGuard surfaces active theme signals, estimated catalog size, and recent product drops.
• 1-Click 30+ Batch IP Scan: Scan up to 30 catalog titles at once, filter by DANGER / WARNING / SAFE, and display non-destructive risk badges directly on storefront cards.
• Works Anywhere via Toolbar Click: On Amazon, Etsy, TikTok Shop, 1688, or any other webpage, click the DropGuard toolbar icon anytime to open the IP Radar and 1688 Margin tabs manually.

🔒 Privacy First & Shadow DOM Isolation:
DropGuard renders its drawer inside an isolated Shadow DOM container so it never breaks host page styles. No account signup is required, and we never sell or transfer your browsing history.
```

### 中文版（若控制台配置了单独的中文语言包）

```text
DropGuard 是一款面向 Amazon、Etsy、TikTok Shop、Shopify 独立站及 1688 选品卖家的免费美国商标与 TRO 侵权排查工具，并免费附赠 Shopify 独立站选品洞察与 30+ 商品批量排查功能。

在上架商品或投放广告前快速排查商标与 TRO 冻结风险，同时测算 1688 源头成本与广告保本线：

🛡️ 免费商标与 TRO 侵权排查雷达（核心功能）
• 100,000+ USPTO 与高危 TRO 商标库：对商品标题进行秒级风险检索，排查常见高危商标与维权热点词。
• 反混淆与模糊匹配：支持识别符号替换（如 @ 替换 a、$ 替换 s、0 替换 o）、空格拆词及拼写近似变体，提前发现潜在侵权隐患。
• 电商语境消歧：结合常见电商词上下文过滤误报（如区分 Ring 门铃与环形补光灯、Polo 品牌与普通 Polo 衫、Shark/Ninja 家电与玩具服饰等）。
• 清晰分级提示：输出 SAFE、WARNING、DANGER 三级风险评估与权利人参考信息（仅供参考，不构成法律意见）。

🏭 1688 货源反查与投流保本 CPA 测算
• 一键直达货源搜索：支持一键跳转 1688 原厂批发、AliExpress、淘宝及 Google Lens 视觉图搜。
• 利润与保本广告测算：结合零售价估算 18%~28% 源头出厂成本区间、毛利空间以及 Meta/TikTok 广告保本 CPA 参考线。

🎁 免费附赠：Shopify 独立站洞察与 30+ 批量扫雷
• Shopify 自动识别：访问 Shopify 独立站时自动识别模板架构、在售规模估算及最新上架商品流。
• 一键批量侵权扫描：支持一次批量检测最多 30 款店铺商品并按高危/预警/安全筛选，在商品卡片上直观标记风险状态。
• 全平台工具栏随手调用：在 Amazon、Etsy、TikTok Shop、1688 等非 Shopify 站点，点击浏览器工具栏 DropGuard 图标即可手动开启侵权雷达与利润测算面板。

🔒 隐私保护与沙箱隔离：
DropGuard 界面完全运行在独立的 Shadow DOM 容器中，不干扰原网页排版；无需注册账号即可使用，不收集或出售个人浏览历史。
```

---

## 3. 单一用途声明 (Single Purpose Justification)

**Google 审核问卷问题**：*Explain how your extension fulfills a single, cohesive purpose.*

> **官方声明文本 (建议直接填入控制台)**：
> "DropGuard has a single, cohesive purpose: helping cross-border e-commerce sellers screen product titles for trademark and TRO infringement risks alongside unit sourcing viability before listing products. Its Trademark & TRO IP Radar, 1688 margin/sourcing estimator, and optional Shopify storefront catalog batch scan all directly serve this single pre-listing product compliance and viability workflow."

---

## 4. 权限申请理由声明 (Permission Justifications)

根据 Chrome Web Store 权限最小化审查规范，以下声明与 `extension/manifest.json` 保持逐项一致：

### 4.1 `storage` 权限 (`permissions: ["storage"]`)
- **声明理由 (Declaration)**:
  `Required to store an anonymous, randomized device identifier (UUID) generated locally via crypto.randomUUID(), as well as local UI preferences (such as selected language EN/ZH and optional API settings). No personal account credentials or tracking cookies are stored.`

### 4.2 `host_permissions` (`https://dropguard-api.dropguard.workers.dev/*`)
- **声明理由 (Declaration)**:
  `Required exclusively so the background service worker can send product title strings and optional retail price/currency parameters to DropGuard's official API backend (https://dropguard-api.dropguard.workers.dev/*) for trademark/TRO risk evaluation and sourcing margin calculation without being blocked by host page Content Security Policy (CSP).`

### 4.3 `content_scripts.matches` (`<all_urls>`)
- **声明理由 (Declaration)**:
  `Cross-border sellers browse products across custom Shopify domains (arbitrary top-level domains, not only *.myshopify.com) as well as marketplaces like Amazon, Etsy, TikTok Shop, and 1688. Because storefront domains cannot be enumerated statically, <all_urls> is required so the content script can run lightweight local Shopify detection heuristics and respond when the user clicks the extension toolbar icon on any page. On non-Shopify pages where the user does not click the toolbar icon, DropGuard performs zero DOM modifications and makes zero background API requests.`

> **注意**：`extension/manifest.json` 仅声明 `permissions: ["storage"]`、`host_permissions: ["https://dropguard-api.dropguard.workers.dev/*"]` 和 `content_scripts.matches: ["<all_urls>"]`（已移除 `activeTab`）。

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
*将在根目录生成经过 Vite 优化、包含最新多语言描述的 `dropguard-extension-v1.0.8.zip`。*

### 步骤 2：上传扩展包至 Chrome Web Store 草稿区
```bash
npm run cws:upload
```
*自动通过 OAuth2 连接 Google API，将 `dropguard-extension-v1.0.8.zip` 上传至 Extension ID `beonhmmcnpplhahoicndfabcimbbmjkm`。*

### 步骤 3：正式提交 Google 官方审核
```bash
npm run cws:publish
```
*向 Chrome Web Store API 发送发布请求，进入 Google 官方人工/自动化审核队列。*

> **提示**：如果需要一次性完成上传并提交审核，可运行：
> `node scripts/cws_deploy.js all`
