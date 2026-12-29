import type { RenderedBlockRange } from './articleRenderer';

interface Box {
  top: number;
  bottom: number;
}

type Anchor =
  | { kind: 'before' }
  | { kind: 'after' }
  | { kind: 'in'; index: number; frac: number }
  | { kind: 'gap'; index: number; frac: number };

function findAnchor(boxes: Box[], y: number): Anchor {
  if (!boxes.length || y <= boxes[0].top) return { kind: 'before' };
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (y <= b.bottom) {
      const h = Math.max(1, b.bottom - b.top);
      return { kind: 'in', index: i, frac: Math.max(0, Math.min(1, (y - b.top) / h)) };
    }
    if (i + 1 < boxes.length && y < boxes[i + 1].top) {
      const g = Math.max(1, boxes[i + 1].top - b.bottom);
      return { kind: 'gap', index: i, frac: (y - b.bottom) / g };
    }
  }
  return { kind: 'after' };
}

function resolveAnchorY(boxes: Box[], anchor: Anchor): number {
  if (!boxes.length) return 0;
  if (anchor.kind === 'before') return boxes[0].top;
  if (anchor.kind === 'after') return boxes[boxes.length - 1].bottom;
  if (anchor.kind === 'in') {
    const b = boxes[Math.min(anchor.index, boxes.length - 1)];
    return b.top + anchor.frac * Math.max(1, b.bottom - b.top);
  }
  const a = boxes[Math.min(anchor.index, boxes.length - 1)];
  const b = boxes[Math.min(anchor.index + 1, boxes.length - 1)];
  return a.bottom + anchor.frac * Math.max(0, b.top - a.bottom);
}

function measurePreviewBlocks(pv: HTMLElement, blocks: RenderedBlockRange[]): Box[] {
  const pvRect = pv.getBoundingClientRect();
  return blocks.map((b) => {
    const r = b.el.getBoundingClientRect();
    return {
      top: r.top - pvRect.top + pv.scrollTop,
      bottom: r.bottom - pvRect.top + pv.scrollTop,
    };
  });
}

function createEditorMirror(ta: HTMLTextAreaElement): HTMLDivElement {
  const cs = getComputedStyle(ta);
  const mirror = document.createElement('div');
  mirror.setAttribute('aria-hidden', 'true');
  const s = mirror.style;
  s.position = 'fixed';
  s.left = '-99999px';
  s.top = '0';
  s.visibility = 'hidden';
  s.pointerEvents = 'none';
  s.boxSizing = 'border-box';
  s.width = ta.clientWidth + 'px';
  s.border = '0';
  s.margin = '0';
  s.paddingTop = cs.paddingTop;
  s.paddingRight = cs.paddingRight;
  s.paddingBottom = cs.paddingBottom;
  s.paddingLeft = cs.paddingLeft;
  s.fontFamily = cs.fontFamily;
  s.fontSize = cs.fontSize;
  s.fontWeight = cs.fontWeight;
  s.fontStyle = cs.fontStyle;
  s.letterSpacing = cs.letterSpacing;
  s.lineHeight = cs.lineHeight;
  s.tabSize = cs.tabSize;
  s.whiteSpace = 'pre-wrap';
  s.overflowWrap = 'break-word';
  s.wordBreak = cs.wordBreak;
  return mirror;
}

function measureEditorBlocks(ta: HTMLTextAreaElement, src: string, blocks: RenderedBlockRange[]): Box[] {
  if (!blocks.length) return [];
  const mirror = createEditorMirror(ta);

  const spans: HTMLSpanElement[] = [];
  let pos = 0;
  for (const b of blocks) {
    if (b.srcStart > pos) {
      mirror.appendChild(document.createTextNode(src.slice(pos, b.srcStart)));
    }
    const span = document.createElement('span');
    span.textContent = src.slice(b.srcStart, b.srcEnd);
    mirror.appendChild(span);
    spans.push(span);
    pos = b.srcEnd;
  }
  if (pos < src.length) {
    mirror.appendChild(document.createTextNode(src.slice(pos)));
  }

  document.body.appendChild(mirror);
  try {
    const mirrorRect = mirror.getBoundingClientRect();
    return spans.map((sp) => {
      const r = sp.getBoundingClientRect();
      return {
        top: r.top - mirrorRect.top,
        bottom: r.bottom - mirrorRect.top,
      };
    });
  } finally {
    mirror.remove();
  }
}

export function isEditorOpenSpaceHit(
  ta: HTMLTextAreaElement,
  src: string,
  clientX: number,
  clientY: number
): boolean {
  const rect = ta.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  if (x < 0 || y < 0 || x >= ta.clientWidth || y >= ta.clientHeight) return false;
  const cs = getComputedStyle(ta);
  const padL = parseFloat(cs.paddingLeft) || 16;
  const padR = parseFloat(cs.paddingRight) || 16;
  const padT = parseFloat(cs.paddingTop) || 16;
  const padB = parseFloat(cs.paddingBottom) || 16;
  if (x <= padL || x >= ta.clientWidth - padR || y <= padT || y >= ta.clientHeight - padB) {
    return true;
  }
  if (!src) return true;

  const mirror = createEditorMirror(ta);
  const lines = src.split('\n');
  const lineEntries: Array<{ sp: HTMLSpanElement; line: string }> = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const sp = document.createElement('span');
    sp.textContent = line;
    mirror.appendChild(sp);
    if (i < lines.length - 1) {
      mirror.appendChild(document.createTextNode('\n'));
    }
    lineEntries.push({ sp, line });
  }

  document.body.appendChild(mirror);
  try {
    const mirrorRect = mirror.getBoundingClientRect();
    const mx = mirrorRect.left + x + ta.scrollLeft;
    const my = mirrorRect.top + y + ta.scrollTop;
    const range = document.createRange();

    for (const { sp, line } of lineEntries) {
      const start = line.search(/\S/);
      if (start < 0) continue;
      const br = sp.getBoundingClientRect();
      if (my < br.top || my > br.bottom) continue;
      const textNode = sp.firstChild;
      if (!textNode) continue;
      const end = line.replace(/\s+$/, '').length;
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      const rects = range.getClientRects();
      for (let j = 0; j < rects.length; j++) {
        const lr = rects[j];
        if (my >= lr.top && my <= lr.bottom && mx >= lr.left - 2 && mx <= lr.right + 4) {
          return false;
        }
      }
    }
    return true;
  } finally {
    mirror.remove();
  }
}

function clampTargetRelY(sourcePane: HTMLElement, targetPane: HTMLElement, clientY: number): number {
  const sourceRect = sourcePane.getBoundingClientRect();
  const relY = clientY - sourceRect.top;
  return Math.max(0, Math.min(targetPane.clientHeight - 24, relY));
}

export interface MobileScrollAnchor {
  atTop: boolean;
  anchor: Anchor;
}

function getViewportAnchorOffset(el: HTMLElement): number {
  return Math.min(24, el.clientHeight * 0.12);
}

export function captureEditorAnchor(
  ta: HTMLTextAreaElement,
  src: string,
  blocks: RenderedBlockRange[]
): MobileScrollAnchor {
  if (!blocks.length || ta.scrollTop <= 4) {
    return { atTop: true, anchor: { kind: 'before' } };
  }
  const sourceY = ta.scrollTop + getViewportAnchorOffset(ta);
  const editorBoxes = measureEditorBlocks(ta, src, blocks);
  return { atTop: false, anchor: findAnchor(editorBoxes, sourceY) };
}

export function capturePreviewAnchor(
  pv: HTMLElement,
  blocks: RenderedBlockRange[]
): MobileScrollAnchor {
  if (!blocks.length || pv.scrollTop <= 4) {
    return { atTop: true, anchor: { kind: 'before' } };
  }
  const sourceY = pv.scrollTop + getViewportAnchorOffset(pv);
  const previewBoxes = measurePreviewBlocks(pv, blocks);
  return { atTop: false, anchor: findAnchor(previewBoxes, sourceY) };
}

export function applyAnchorToEditor(
  ta: HTMLTextAreaElement,
  src: string,
  blocks: RenderedBlockRange[],
  saved: MobileScrollAnchor
): void {
  if (saved.atTop || !blocks.length) {
    ta.scrollTop = 0;
    return;
  }
  const editorBoxes = measureEditorBlocks(ta, src, blocks);
  const targetY = resolveAnchorY(editorBoxes, saved.anchor);
  const offset = getViewportAnchorOffset(ta);
  const maxScroll = Math.max(0, ta.scrollHeight - ta.clientHeight);
  ta.scrollTop = Math.max(0, Math.min(maxScroll, targetY - offset));
}

export function applyAnchorToPreview(
  pv: HTMLElement,
  blocks: RenderedBlockRange[],
  saved: MobileScrollAnchor
): void {
  if (saved.atTop || !blocks.length) {
    pv.scrollTop = 0;
    return;
  }
  const previewBoxes = measurePreviewBlocks(pv, blocks);
  const targetY = resolveAnchorY(previewBoxes, saved.anchor);
  const offset = getViewportAnchorOffset(pv);
  const maxScroll = Math.max(0, pv.scrollHeight - pv.clientHeight);
  pv.scrollTop = Math.max(0, Math.min(maxScroll, targetY - offset));
}

export function syncPreviewToEditor(
  ta: HTMLTextAreaElement,
  pv: HTMLElement,
  src: string,
  blocks: RenderedBlockRange[],
  clientY: number
): void {
  if (!blocks.length) return;
  const taRect = ta.getBoundingClientRect();
  const sourceY = ta.scrollTop + (clientY - taRect.top);
  const editorBoxes = measureEditorBlocks(ta, src, blocks);
  const anchor = findAnchor(editorBoxes, sourceY);
  const previewBoxes = measurePreviewBlocks(pv, blocks);
  const targetY = resolveAnchorY(previewBoxes, anchor);
  const relY = clampTargetRelY(ta, pv, clientY);
  const maxScroll = Math.max(0, pv.scrollHeight - pv.clientHeight);
  pv.scrollTo({
    top: Math.max(0, Math.min(maxScroll, targetY - relY)),
    behavior: 'smooth',
  });
}

export function syncEditorToPreview(
  pv: HTMLElement,
  ta: HTMLTextAreaElement,
  src: string,
  blocks: RenderedBlockRange[],
  clientY: number
): void {
  if (!blocks.length) return;
  const pvRect = pv.getBoundingClientRect();
  const sourceY = pv.scrollTop + (clientY - pvRect.top);
  const previewBoxes = measurePreviewBlocks(pv, blocks);
  const anchor = findAnchor(previewBoxes, sourceY);
  const editorBoxes = measureEditorBlocks(ta, src, blocks);
  const targetY = resolveAnchorY(editorBoxes, anchor);
  const relY = clampTargetRelY(pv, ta, clientY);
  const maxScroll = Math.max(0, ta.scrollHeight - ta.clientHeight);
  ta.scrollTo({
    top: Math.max(0, Math.min(maxScroll, targetY - relY)),
    behavior: 'smooth',
  });
}
