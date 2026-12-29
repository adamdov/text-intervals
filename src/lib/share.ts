import { esc } from './articleRenderer';
import { runtime } from './audioRuntime';

export function getShareBaseUrl(): string {
  const url = window.location.href.split('#')[0].split('?')[0];
  if (url && !url.startsWith('about:')) {
    return url;
  }
  return '';
}

export async function pack(t: string): Promise<string> {
  const bytes = new TextEncoder().encode(t);
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = new Uint8Array(await new Response(stream).arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i++) {
    s += String.fromCharCode(buf[i]);
  }
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function unpack(t: string): Promise<string> {
  const bin = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}

export function exportDoc(
  outEl: HTMLElement,
  rawSrc?: string,
  imgs?: Record<string, string>
): string {
  const h = outEl.querySelector('h1');
  const baseCss = document.querySelector('#base')?.textContent || '';
  const bravuraEl = document.querySelector('#bravura');
  const clone = outEl.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.im-trays').forEach((el) => el.remove());
  clone.querySelectorAll('.im-editing').forEach((el) => el.classList.remove('im-editing'));
  const imgRefs: Record<string, string> = {};
  if (imgs && rawSrc) {
    const entries = Object.entries(imgs).filter(([k]) => rawSrc.includes(k));
    if (entries.length) {
      clone.querySelectorAll('.im img').forEach((el, idx) => {
        const imgSrc = el.getAttribute('src') || '';
        if (!/^data:image\//i.test(imgSrc)) return;
        const ds = el.getAttribute('data-s') || '';
        const hit =
          entries.find(
            ([k, url]) => url === imgSrc && (ds === k || (k.length > 80 && ds === k.slice(0, 80) + '…'))
          ) || entries.find(([, url]) => url === imgSrc);
        if (hit) imgRefs[String(idx)] = hit[0];
      });
    }
  }
  const sourceTag =
    rawSrc !== undefined
      ? '<script type="application/json" id="ti-source">' +
        JSON.stringify({ v: 1, src: rawSrc, imgRefs })
          .replace(/</g, '\\u003c')
          .replace(/\u2028/g, '\\u2028')
          .replace(/\u2029/g, '\\u2029') +
        '</script>'
      : '';
  const bravura = /[\uE000-\uF8FF]/.test(clone.textContent || '') && bravuraEl ? bravuraEl.outerHTML : '';
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' +
    esc(h ? h.textContent : 'Article') +
    '</title>' +
    '<style>' +
    baseCss +
    '</style>' +
    bravura +
    '</head><body><main class="article">' +
    clone.innerHTML +
    '</main>' +
    sourceTag +
    '<script>(' +
    runtime.toString() +
    ')()<' +
    '/script></body></html>'
  );
}

export function parseExportedHtml(html: string): { src: string; imgs: Record<string, string> } | null {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const el = doc.getElementById('ti-source');
    if (!el || !el.textContent) return null;
    const data = JSON.parse(el.textContent) as {
      v?: number;
      src?: unknown;
      imgRefs?: Record<string, string>;
    };
    if (!data || typeof data.src !== 'string') return null;
    const imgs: Record<string, string> = {};
    if (data.imgRefs && typeof data.imgRefs === 'object') {
      const docImgs = doc.querySelectorAll('.im img');
      for (const [idxStr, key] of Object.entries(data.imgRefs)) {
        const idx = Number(idxStr);
        if (!Number.isInteger(idx) || idx < 0 || idx >= docImgs.length || typeof key !== 'string' || !key) {
          continue;
        }
        const imgSrc = docImgs[idx].getAttribute('src') || '';
        if (/^data:image\//i.test(imgSrc)) {
          imgs[key] = imgSrc;
        }
      }
    }
    return { src: data.src, imgs };
  } catch {
    return null;
  }
}

export function readImg(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const dataUrl = String(r.result || '');
      if (file.type === 'image/svg+xml') return res(dataUrl);
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const s = Math.min(1, 1200 / im.width);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * s));
        c.height = Math.max(1, Math.round(im.height * s));
        const x = c.getContext('2d');
        if (!x) return rej(new Error('No 2d context'));
        const keepAlpha = /png|gif|webp/.test(file.type);
        if (!keepAlpha) {
          x.fillStyle = '#fff';
          x.fillRect(0, 0, c.width, c.height);
        }
        x.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', 0.85));
      };
      im.src = dataUrl;
    };
    r.readAsDataURL(file);
  });
}
