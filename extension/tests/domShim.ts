import { registerHooks } from 'node:module';

// Intercept Vite's `?inline` CSS imports when loading content/index.tsx under Node tsx
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.css?inline') || specifier.endsWith('.css')) {
      return { url: 'virtual:dropguard-inline-css', shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'virtual:dropguard-inline-css' || url.includes('.css')) {
      return {
        format: 'module',
        source: 'export default "";',
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});

export class SimpleEvent {
  type: string;
  target: any = null;
  currentTarget: any = null;
  defaultPrevented = false;
  bubbles = true;
  cancelable = true;
  constructor(type: string, init?: { bubbles?: boolean; cancelable?: boolean }) {
    this.type = type;
    if (init?.bubbles !== undefined) this.bubbles = init.bubbles;
    if (init?.cancelable !== undefined) this.cancelable = init.cancelable;
  }
  preventDefault() {
    this.defaultPrevented = true;
  }
  stopPropagation() {}
}

class SimpleStyle {
  private map = new Map<string, string>();
  position = '';
  top = '';
  left = '';
  zIndex = '';
  padding = '';
  borderRadius = '';
  fontSize = '';
  fontWeight = '';
  boxShadow = '';
  pointerEvents = '';
  backgroundColor = '';
  color = '';
  opacity = '';
  setProperty(k: string, v: string) {
    this.map.set(k, v);
  }
  getPropertyValue(k: string) {
    return this.map.get(k) || '';
  }
  removeProperty(k: string) {
    this.map.delete(k);
  }
}

export class SimpleNode {
  nodeType: number;
  parentNode: SimpleNode | null = null;
  childNodes: SimpleNode[] = [];
  ownerDocument: SimpleDocument;
  private listeners = new Map<string, Set<(e: any) => void>>();

  constructor(nodeType: number, ownerDocument: SimpleDocument) {
    this.nodeType = nodeType;
    this.ownerDocument = ownerDocument;
  }

  get isConnected(): boolean {
    let cur: SimpleNode | null = this;
    while (cur) {
      if (cur === this.ownerDocument || cur === this.ownerDocument.documentElement) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  get firstChild(): SimpleNode | null {
    return this.childNodes[0] || null;
  }

  get lastChild(): SimpleNode | null {
    return this.childNodes[this.childNodes.length - 1] || null;
  }

  get nextSibling(): SimpleNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx >= 0 && idx + 1 < this.parentNode.childNodes.length ? this.parentNode.childNodes[idx + 1] : null;
  }

  get previousSibling(): SimpleNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx > 0 ? this.parentNode.childNodes[idx - 1] : null;
  }

  get parentElement(): SimpleElement | null {
    return this.parentNode instanceof SimpleElement ? this.parentNode : null;
  }

  appendChild<T extends SimpleNode>(child: T): T {
    if (child instanceof SimpleDocumentFragment) {
      const items = [...child.childNodes];
      for (const item of items) {
        this.appendChild(item);
      }
      return child;
    }
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  insertBefore<T extends SimpleNode>(newNode: T, refNode: SimpleNode | null): T {
    if (!refNode) return this.appendChild(newNode);
    if (newNode instanceof SimpleDocumentFragment) {
      const items = [...newNode.childNodes];
      for (const item of items) {
        this.insertBefore(item, refNode);
      }
      return newNode;
    }
    if (newNode.parentNode) {
      newNode.parentNode.removeChild(newNode);
    }
    const idx = this.childNodes.indexOf(refNode);
    if (idx === -1) return this.appendChild(newNode);
    newNode.parentNode = this;
    this.childNodes.splice(idx, 0, newNode);
    return newNode;
  }

  removeChild<T extends SimpleNode>(child: T): T {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  remove() {
    if (this.parentNode) {
      this.parentNode.removeChild(this);
    }
  }

  addEventListener(type: string, cb: (e: any) => void) {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    set.add(cb);
  }

  removeEventListener(type: string, cb: (e: any) => void) {
    this.listeners.get(type)?.delete(cb);
  }

  dispatchEvent(event: any): boolean {
    if (!event.target) event.target = this;
    let cur: SimpleNode | null = this;
    while (cur) {
      event.currentTarget = cur;
      const set = cur.listeners.get(event.type);
      if (set) {
        for (const cb of [...set]) {
          cb.call(cur, event);
        }
      }
      cur = event.bubbles ? cur.parentNode : null;
    }
    return !event.defaultPrevented;
  }

  get textContent(): string {
    return this.childNodes.map((c) => c.textContent).join('');
  }

  set textContent(val: string) {
    this.childNodes = [];
    if (val !== undefined && val !== null && String(val) !== '') {
      this.appendChild(new SimpleText(String(val), this.ownerDocument));
    }
  }
}

export class SimpleText extends SimpleNode {
  data: string;
  constructor(data: string, doc: SimpleDocument) {
    super(3, doc);
    this.data = data;
  }
  get nodeValue() {
    return this.data;
  }
  set nodeValue(v: string) {
    this.data = v;
  }
  get textContent() {
    return this.data;
  }
  set textContent(v: string) {
    this.data = v;
  }
}

export class SimpleComment extends SimpleNode {
  data: string;
  constructor(data: string, doc: SimpleDocument) {
    super(8, doc);
    this.data = data;
  }
  get textContent() {
    return '';
  }
  set textContent(_v: string) {}
}

export class SimpleDocumentFragment extends SimpleNode {
  constructor(doc: SimpleDocument) {
    super(11, doc);
  }
  querySelector(sel: string) {
    return findMatching(this, sel)[0] || null;
  }
  querySelectorAll(sel: string) {
    return findMatching(this, sel);
  }
}

export class SimpleShadowRoot extends SimpleDocumentFragment {
  host: SimpleElement;
  mode: string;
  constructor(host: SimpleElement, mode: string, doc: SimpleDocument) {
    super(doc);
    this.host = host;
    this.mode = mode;
  }
  get isConnected(): boolean {
    return this.host.isConnected;
  }
}

export class SimpleElement extends SimpleNode {
  tagName: string;
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  attributes = new Map<string, string>();
  style = new SimpleStyle();
  shadowRoot: SimpleShadowRoot | null = null;
  value = '';
  checked = false;
  disabled = false;
  type = '';

  constructor(tagName: string, doc: SimpleDocument, ns?: string) {
    super(1, doc);
    this.tagName = tagName.toUpperCase();
    if (ns) this.namespaceURI = ns;
  }

  get id(): string {
    return this.attributes.get('id') || '';
  }
  set id(v: string) {
    this.attributes.set('id', v);
  }

  get className(): string {
    return this.attributes.get('class') || '';
  }
  set className(v: string) {
    this.attributes.set('class', v);
  }

  get classList() {
    const self = this;
    return {
      contains(cls: string) {
        return self.className.split(/\s+/).includes(cls);
      },
      add(...classes: string[]) {
        const set = new Set(self.className.split(/\s+/).filter(Boolean));
        classes.forEach((c) => set.add(c));
        self.className = Array.from(set).join(' ');
      },
      remove(...classes: string[]) {
        const set = new Set(self.className.split(/\s+/).filter(Boolean));
        classes.forEach((c) => set.delete(c));
        self.className = Array.from(set).join(' ');
      },
    };
  }

  setAttribute(name: string, value: string) {
    const valStr = String(value);
    this.attributes.set(name, valStr);
    if (name === 'value') this.value = valStr;
    if (name === 'disabled') this.disabled = true;
  }

  getAttribute(name: string): string | null {
    if (name === 'value' && this.value !== undefined) return this.attributes.get('value') ?? this.value;
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name: string): boolean {
    return this.attributes.has(name);
  }

  removeAttribute(name: string) {
    this.attributes.delete(name);
    if (name === 'disabled') this.disabled = false;
  }

  attachShadow(init: { mode: 'open' | 'closed' }): SimpleShadowRoot {
    this.shadowRoot = new SimpleShadowRoot(this, init.mode, this.ownerDocument);
    return this.shadowRoot;
  }

  querySelector(sel: string): SimpleElement | null {
    return findMatching(this, sel)[0] || null;
  }

  querySelectorAll(sel: string): SimpleElement[] {
    return findMatching(this, sel);
  }

  closest(sel: string): SimpleElement | null {
    let cur: SimpleElement | null = this;
    while (cur) {
      if (matchesSelectorList(cur, sel)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent(new SimpleEvent('click', { bubbles: true, cancelable: true }));
  }

  focus() {}
  blur() {}

  set innerHTML(html: string) {
    this.childNodes = [];
    if (html) {
      this.appendChild(new SimpleText(html, this.ownerDocument));
    }
  }
  get innerHTML(): string {
    return this.textContent;
  }
}

function matchesSingleSelector(el: SimpleElement, sel: string): boolean {
  const s = sel.trim();
  if (!s) return false;

  // Support simple descendant like "main h1"
  const parts = s.split(/\s+/);
  if (parts.length > 1) {
    const last = parts[parts.length - 1];
    if (!matchesSimpleCompound(el, last)) return false;
    let ancestor = el.parentElement;
    let idx = parts.length - 2;
    while (ancestor && idx >= 0) {
      if (matchesSimpleCompound(ancestor, parts[idx])) {
        idx--;
      }
      ancestor = ancestor.parentElement;
    }
    return idx < 0;
  }

  return matchesSimpleCompound(el, s);
}

function matchesSimpleCompound(el: SimpleElement, part: string): boolean {
  let rem = part.trim();
  if (!rem) return false;

  // Attribute selectors: [attr], [attr="val"], [attr*="val"]
  const attrRegex = /\[([a-zA-Z0-9_-]+)(?:([*^$]?)=["']([^"']*)["'])?\]/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(part)) !== null) {
    const attrName = m[1];
    const op = m[2];
    const expected = m[3];
    const actual = el.getAttribute(attrName);
    if (expected === undefined) {
      if (actual === null) return false;
    } else if (op === '*') {
      if (!actual || !actual.includes(expected)) return false;
    } else {
      if (actual !== expected) return false;
    }
  }
  rem = rem.replace(attrRegex, '');

  // Strip :not(...) simple support e.g. script:not([src])
  const notMatch = rem.match(/:not\(\[([a-zA-Z0-9_-]+)\]\)/);
  if (notMatch) {
    if (el.hasAttribute(notMatch[1])) return false;
    rem = rem.replace(/:not\(\[[^\]]+\]\)/g, '');
  }

  // #id
  const idMatch = rem.match(/#([a-zA-Z0-9_-]+)/);
  if (idMatch) {
    if (el.id !== idMatch[1]) return false;
    rem = rem.replace(/#[a-zA-Z0-9_-]+/, '');
  }

  // .class
  const classMatches = Array.from(rem.matchAll(/\.([a-zA-Z0-9_-]+)/g));
  for (const cm of classMatches) {
    if (!el.classList.contains(cm[1])) return false;
  }
  rem = rem.replace(/\.[a-zA-Z0-9_-]+/g, '');

  // tag
  if (rem && rem !== '*') {
    if (el.tagName.toLowerCase() !== rem.toLowerCase()) return false;
  }

  return true;
}

function matchesSelectorList(el: SimpleElement, selectorList: string): boolean {
  return selectorList.split(',').some((s) => matchesSingleSelector(el, s));
}

function findMatching(root: SimpleNode, selectorList: string): SimpleElement[] {
  const results: SimpleElement[] = [];
  const visit = (node: SimpleNode) => {
    for (const child of node.childNodes) {
      if (child instanceof SimpleElement) {
        if (matchesSelectorList(child, selectorList)) {
          results.push(child);
        }
        visit(child);
      }
    }
  };
  visit(root);
  return results;
}

export class SimpleDocument extends SimpleNode {
  documentElement: SimpleElement;
  head: SimpleElement;
  body: SimpleElement;
  readyState: 'loading' | 'interactive' | 'complete' = 'complete';
  title = 'Test Page';

  constructor() {
    super(9, null as any);
    this.ownerDocument = this;
    this.documentElement = new SimpleElement('html', this);
    this.head = new SimpleElement('head', this);
    this.body = new SimpleElement('body', this);
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this.appendChild(this.documentElement);
  }

  get isConnected(): boolean {
    return true;
  }

  createElement(tag: string): SimpleElement {
    return new SimpleElement(tag, this);
  }

  createElementNS(ns: string, tag: string): SimpleElement {
    return new SimpleElement(tag, this, ns);
  }

  createTextNode(text: string): SimpleText {
    return new SimpleText(text, this);
  }

  createComment(text: string): SimpleComment {
    return new SimpleComment(text, this);
  }

  createDocumentFragment(): SimpleDocumentFragment {
    return new SimpleDocumentFragment(this);
  }

  getElementById(id: string): SimpleElement | null {
    return findMatching(this.documentElement, `#${id}`)[0] || null;
  }

  querySelector(sel: string): SimpleElement | null {
    return findMatching(this.documentElement, sel)[0] || null;
  }

  querySelectorAll(sel: string): SimpleElement[] {
    return findMatching(this.documentElement, sel);
  }

  execCommand(): boolean {
    return true;
  }
}

export function installTestDom(initialHref = 'https://example.com/') {
  const doc = new SimpleDocument();
  const parsed = new URL(initialHref);

  const locationObj: any = {
    _href: parsed.href,
    get href() {
      return this._href;
    },
    set href(val: string) {
      const u = new URL(val);
      this._href = u.href;
      this.origin = u.origin;
      this.hostname = u.hostname;
      this.pathname = u.pathname;
      this.search = u.search;
      this.hash = u.hash;
    },
    origin: parsed.origin,
    hostname: parsed.hostname,
    pathname: parsed.pathname,
    search: parsed.search,
    hash: parsed.hash,
  };

  const windowListeners = new Map<string, Set<(e: any) => void>>();
  class DummyHTMLIFrameElement extends SimpleElement {}
  class DummyHTMLInputElement extends SimpleElement {}
  class DummyHTMLTextAreaElement extends SimpleElement {}
  class DummyHTMLSelectElement extends SimpleElement {}

  const win: any = {
    document: doc,
    location: locationObj,
    navigator: {
      language: 'en-US',
      userAgent: 'Mozilla/5.0 Chrome/120.0.0.0',
      clipboard: { writeText: async () => {} },
    },
    Event: SimpleEvent,
    CustomEvent: SimpleEvent,
    Node: SimpleNode,
    Element: SimpleElement,
    HTMLElement: SimpleElement,
    HTMLIFrameElement: DummyHTMLIFrameElement,
    HTMLInputElement: DummyHTMLInputElement,
    HTMLTextAreaElement: DummyHTMLTextAreaElement,
    HTMLSelectElement: DummyHTMLSelectElement,
    addEventListener(type: string, cb: (e: any) => void) {
      let set = windowListeners.get(type);
      if (!set) {
        set = new Set();
        windowListeners.set(type, set);
      }
      set.add(cb);
    },
    removeEventListener(type: string, cb: (e: any) => void) {
      windowListeners.get(type)?.delete(cb);
    },
    dispatchEvent(ev: any) {
      const set = windowListeners.get(ev.type);
      if (set) {
        for (const cb of [...set]) cb(ev);
      }
      return true;
    },
    getComputedStyle() {
      return { position: 'static' };
    },
    getListenerCount(type: string) {
      return windowListeners.get(type)?.size ?? 0;
    },
  };
  win.window = win;

  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  (globalThis as any).__DROPGUARD_SKIP_AUTO_INIT__ = true;
  (globalThis as any).window = win;
  (globalThis as any).document = doc;
  (globalThis as any).Event = SimpleEvent;
  (globalThis as any).CustomEvent = SimpleEvent;
  (globalThis as any).HTMLElement = SimpleElement;
  (globalThis as any).HTMLIFrameElement = DummyHTMLIFrameElement;
  (globalThis as any).HTMLInputElement = DummyHTMLInputElement;
  (globalThis as any).HTMLTextAreaElement = DummyHTMLTextAreaElement;
  (globalThis as any).HTMLSelectElement = DummyHTMLSelectElement;
  (globalThis as any).Element = SimpleElement;
  (globalThis as any).Node = SimpleNode;
  (globalThis as any).CSS = {
    escape: (s: string) => s.replace(/([^a-zA-Z0-9_-])/g, '\\$1'),
  };
  try {
    Object.defineProperty(globalThis, 'navigator', {
      value: win.navigator,
      configurable: true,
      writable: true,
    });
  } catch {
    // ignore if non-configurable
  }

  return {
    doc,
    win,
    location: locationObj,
    setUrl(newHref: string) {
      locationObj.href = newHref;
    },
  };
}

export const defaultTestDom = installTestDom('https://test-shop.example/');
