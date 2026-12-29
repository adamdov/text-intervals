/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ACC_ALL, AccidentalItem } from './data/accidentals';
import {
  appendKeyGroupToImageBlock,
  IMAGE_BLOCK_RE,
  getBlockRanges,
  patchArticle,
  SAMPLE,
  updateKeySpotInImageBlock,
} from './lib/articleRenderer';
import { initAudioRuntime, resetAudioSound } from './lib/audioRuntime';
import {
  applyAnchorToEditor,
  applyAnchorToPreview,
  captureEditorAnchor,
  capturePreviewAnchor,
  isEditorOpenSpaceHit,
  MobileScrollAnchor,
  syncEditorToPreview,
  syncPreviewToEditor,
} from './lib/scrollSync';
import { exportDoc, getShareBaseUrl, pack, parseExportedHtml, readImg, unpack } from './lib/share';
import { FeedbackModal } from './components/FeedbackModal';

interface DialogState {
  open: boolean;
  msg: string;
  yesLabel: string;
  action: (() => void) | null;
}

type SaveFilePickerFn = (options?: {
  suggestedName?: string;
  types?: Array<{ description?: string; accept: Record<string, string[]> }>;
}) => Promise<{
  createWritable: () => Promise<{
    write: (data: Blob | string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}>;

const sanitizeFilename = (raw: string): string =>
  Array.from(raw, (ch) => (ch.charCodeAt(0) < 32 ? ' ' : ch))
    .join('')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '');

export default function App() {
  const [src, setSrc] = useState<string>('');
  const [msg, setMsg] = useState<string>('');
  const [lbOpen, setLbOpen] = useState<boolean>(false);
  const [lbUrl, setLbUrl] = useState<string>('');
  const [lbKind, setLbKind] = useState<'e' | 'v' | null>(null);
  const [lbHit, setLbHit] = useState<boolean>(false);
  const [lbFade, setLbFade] = useState<boolean>(false);

  const [dlg, setDlg] = useState<DialogState>({
    open: false,
    msg: '',
    yesLabel: 'Clear',
    action: null,
  });

  const [accOpen, setAccOpen] = useState<boolean>(false);
  const [accQuery, setAccQuery] = useState<string>('');
  const [accCat, setAccCat] = useState<string>('');
  const [accHoverNote, setAccHoverNote] = useState<string>('');
  const [accPos, setAccPos] = useState<{ top: number; left: number }>({ top: 0, left: 8 });

  const [szOpen, setSzOpen] = useState<boolean>(false);
  const [szPos, setSzPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [szVal, setSzVal] = useState<number>(100);
  const [keySizeVal, setKeySizeVal] = useState<number>(100);
  const [keySizeDrag, setKeySizeDrag] = useState<boolean>(false);
  const [keySizeTapOpen, setKeySizeTapOpen] = useState<boolean>(false);
  const [curImgN, setCurImgN] = useState<number | null>(null);
  const [curImgKeyed, setCurImgKeyed] = useState<boolean>(false);
  const [editingImgN, setEditingImgN] = useState<number | null>(null);
  const [fbOpen, setFbOpen] = useState<boolean>(false);
  const [dlOpen, setDlOpen] = useState<boolean>(false);
  const [dlName, setDlName] = useState<string>('Text and Intervals.html');
  const [dlEmptyOpen, setDlEmptyOpen] = useState<boolean>(false);
  const [dlEmptyAlignLeft, setDlEmptyAlignLeft] = useState<boolean>(false);
  const [donateOpen, setDonateOpen] = useState<boolean>(false);
  const [dirOpen, setDirOpen] = useState<boolean>(false);
  const [dirAlignRight, setDirAlignRight] = useState<boolean>(false);
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [shareMenuOpen, setShareMenuOpen] = useState<boolean>(false);
  const [shareMenuAlignLeft, setShareMenuAlignLeft] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [isInstructions, setIsInstructions] = useState<boolean>(false);
  const [fileDragOver, setFileDragOver] = useState<boolean>(false);

  const dlHtmlRef = useRef<string>('');
  const dlInputRef = useRef<HTMLInputElement>(null);
  const dlBtnRef = useRef<HTMLButtonElement>(null);
  const dlEmptyRef = useRef<HTMLDivElement>(null);
  const dlEmptyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const donateBtnRef = useRef<HTMLButtonElement>(null);
  const dirBtnRef = useRef<HTMLButtonElement>(null);
  const dirPopoverRef = useRef<HTMLDivElement>(null);
  const guideBtnRef = useRef<HTMLButtonElement>(null);
  const shareBtnRef = useRef<HTMLButtonElement>(null);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const srcRef = useRef<HTMLTextAreaElement>(null);
  const outRef = useRef<HTMLElement>(null);
  const pvRef = useRef<HTMLDivElement>(null);
  const szBarRef = useRef<HTMLDivElement>(null);
  const lbInputRef = useRef<HTMLInputElement>(null);
  const fImgRef = useRef<HTMLInputElement>(null);
  const fHtmlRef = useRef<HTMLInputElement>(null);
  const dlgNoRef = useRef<HTMLButtonElement>(null);
  const accBtnRef = useRef<HTMLButtonElement>(null);
  const accGlyph1Ref = useRef<HTMLSpanElement>(null);
  const accGlyph2Ref = useRef<HTMLSpanElement>(null);
  const accBaseRef = useRef<HTMLElement>(null);
  const accBase2Ref = useRef<HTMLElement>(null);
  const accBoxRef = useRef<HTMLDivElement>(null);
  const accQRef = useRef<HTMLInputElement>(null);
  const themeBtnRef = useRef<HTMLButtonElement>(null);
  const themeGlyphRef = useRef<HTMLSpanElement>(null);
  const themeBaseRef = useRef<HTMLElement>(null);

  const imgsRef = useRef<Record<string, string>>({});
  const curNRef = useRef<number | null>(null);
  const curImgRef = useRef<HTMLImageElement | null>(null);
  const editingImgNRef = useRef<number | null>(null);
  editingImgNRef.current = editingImgN;
  const suppressImgClickUntilRef = useRef<number>(0);
  const hideBarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lbFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lbHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const msgTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCursorRef = useRef<[number, number] | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const immediatePreviewRef = useRef<boolean>(true);
  const latestSrcRef = useRef<string>(src);
  latestSrcRef.current = src;
  const pendingMobileAnchorRef = useRef<{ pane: 'editor' | 'preview'; saved: MobileScrollAnchor } | null>(null);
  const dragDepthRef = useRef<number>(0);

  const say = useCallback((t: string) => {
    setMsg(t);
    if (msgTimerRef.current) clearTimeout(msgTimerRef.current);
    msgTimerRef.current = setTimeout(() => {
      setMsg((cur) => (cur === t ? '' : cur));
    }, 3000);
  }, []);

  const positionBarForImg = useCallback((im: HTMLImageElement) => {
    const pv = pvRef.current;
    const out = outRef.current;
    const barEl = szBarRef.current;
    if (!pv || !out || !barEl || barEl.hidden || !barEl.offsetHeight) return;
    const r = im.getBoundingClientRect();
    const p = pv.getBoundingClientRect();
    const barW = barEl.offsetWidth;
    const barH = barEl.offsetHeight;
    const maxLeft = Math.max(8, pv.clientWidth - barW - 8);
    const nextTop = Math.max(4, Math.round(r.top - p.top + pv.scrollTop - barH - 6));
    const nextLeft = Math.max(8, Math.round(Math.min(r.left - p.left + pv.scrollLeft, maxLeft)));
    setSzPos((prev) =>
      prev.top === nextTop && prev.left === nextLeft ? prev : { top: nextTop, left: nextLeft }
    );
  }, []);

  const syncEditingSpotScale = useCallback((fig: HTMLElement, overridePct?: number) => {
    const out = outRef.current;
    const cs = out ? getComputedStyle(out) : null;
    const artW = out && cs ? out.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : 600;
    const basePx = Math.min(44, (artW || 600) * (44 / 600));
    const pct = overridePct ?? +(fig.dataset.ksize || 100);
    const px = basePx * (pct / 100);
    const scale = Math.min(1.45, Math.max(0.25, px / 44));
    fig.style.setProperty('--im-kscale', scale.toFixed(3));
  }, []);

  const updatePreview = useCallback(
    (text: string) => {
      if (previewTimerRef.current) {
        clearTimeout(previewTimerRef.current);
        previewTimerRef.current = null;
      }
      const out = outRef.current;
      if (!out) return;
      patchArticle(out, text, imgsRef.current);
      resetAudioSound();
      const editN = editingImgNRef.current;
      if (editN !== null) {
        const activeFig = out.querySelector('.im[data-n="' + editN + '"]') as HTMLElement | null;
        if (!activeFig) {
          setEditingImgN(null);
          setSzOpen(false);
        } else {
          setCurImgKeyed(activeFig.dataset.keyed === '1');
          setKeySizeVal(+(activeFig.dataset.ksize || 100));
          syncEditingSpotScale(activeFig);
          const im = activeFig.querySelector('img') as HTMLImageElement | null;
          if (im) {
            curImgRef.current = im;
            positionBarForImg(im);
          }
        }
      }
    },
    [positionBarForImg, syncEditingSpotScale]
  );

  useEffect(() => {
    initAudioRuntime();
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      if (lbFadeTimerRef.current) clearTimeout(lbFadeTimerRef.current);
      if (lbHideTimerRef.current) clearTimeout(lbHideTimerRef.current);
      if (dlEmptyTimerRef.current) clearTimeout(dlEmptyTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (immediatePreviewRef.current) {
      immediatePreviewRef.current = false;
      updatePreview(src);
    } else {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      previewTimerRef.current = setTimeout(() => {
        previewTimerRef.current = null;
        updatePreview(latestSrcRef.current);
      }, 150);
    }
    if (pendingCursorRef.current && srcRef.current) {
      const [a, b] = pendingCursorRef.current;
      pendingCursorRef.current = null;
      srcRef.current.focus();
      srcRef.current.setSelectionRange(a, b);
    }
  }, [src, updatePreview]);

  useEffect(() => {
    const loadHash = async () => {
      const h = window.location.hash.slice(1);
      if (!h) {
        document.body.classList.remove('view');
        if (new URLSearchParams(window.location.search).has('instructions')) {
          imgsRef.current = {};
          immediatePreviewRef.current = true;
          setIsInstructions(true);
          setMobilePane('preview');
          setSrc(SAMPLE);
          return;
        }
        setIsInstructions(false);
        if (!window.matchMedia('(max-width: 800px)').matches) {
          requestAnimationFrame(() => srcRef.current?.focus());
        }
        return;
      }
      setIsInstructions(false);
      if (h.length > 1 && (h[0] === 'e' || h[0] === 'v')) {
        try {
          const text = await unpack(h.slice(1));
          immediatePreviewRef.current = true;
          setSrc(text);
          document.body.classList.toggle('view', h[0] === 'v');
        } catch {
          // ignore malformed hash
        }
      }
    };
    loadHash();
    window.addEventListener('hashchange', loadHash);
    return () => window.removeEventListener('hashchange', loadHash);
  }, []);

  const switchMobilePane = useCallback(
    (next: 'editor' | 'preview') => {
      if (next === mobilePane) return;
      if (previewTimerRef.current) {
        updatePreview(latestSrcRef.current);
      }
      const ta = srcRef.current;
      const pv = pvRef.current;
      const out = outRef.current;
      if (window.matchMedia('(max-width: 800px)').matches && ta && pv && out) {
        const blocks = getBlockRanges(out);
        const saved =
          mobilePane === 'editor'
            ? captureEditorAnchor(ta, latestSrcRef.current, blocks)
            : capturePreviewAnchor(pv, blocks);
        pendingMobileAnchorRef.current = { pane: next, saved };
      } else {
        pendingMobileAnchorRef.current = null;
      }
      if (next === 'editor') {
        setSzOpen(false);
        setGuideOpen(false);
      }
      setMobilePane(next);
    },
    [mobilePane, updatePreview]
  );

  useLayoutEffect(() => {
    const pending = pendingMobileAnchorRef.current;
    if (!pending || pending.pane !== mobilePane) return;
    pendingMobileAnchorRef.current = null;
    const ta = srcRef.current;
    const pv = pvRef.current;
    const out = outRef.current;
    if (!ta || !pv || !out) return;
    const blocks = getBlockRanges(out);
    if (mobilePane === 'editor') {
      applyAnchorToEditor(ta, latestSrcRef.current, blocks, pending.saved);
    } else {
      applyAnchorToPreview(pv, blocks, pending.saved);
    }
  }, [mobilePane]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDlg((d) => (d.open ? { ...d, open: false } : d));
        setLbOpen(false);
        setLbKind(null);
        setLbHit(false);
        setLbFade(false);
        setAccOpen(false);
        setFbOpen(false);
        setDlOpen(false);
        setDlEmptyOpen(false);
        setEditingImgN(null);
        setSzOpen(false);
        setDonateOpen((wasOpen) => {
          if (wasOpen && document.activeElement?.closest('#donateWrap')) {
            requestAnimationFrame(() => donateBtnRef.current?.focus());
          }
          return false;
        });
        setShareMenuOpen((wasOpen) => {
          if (wasOpen && document.activeElement?.closest('#shareWrap')) {
            requestAnimationFrame(() => shareBtnRef.current?.focus());
          }
          return false;
        });
        setDirOpen((wasOpen) => {
          if (wasOpen && document.activeElement?.closest('#dirWrap')) {
            requestAnimationFrame(() => dirBtnRef.current?.focus());
          }
          return false;
        });
        setGuideOpen((wasOpen) => {
          if (wasOpen && document.activeElement?.closest('#guidePanel')) {
            requestAnimationFrame(() => guideBtnRef.current?.focus());
          }
          return false;
        });
      }
    };
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (editingImgNRef.current !== null) {
        if (
          target.closest('.pv') &&
          !target.closest('.im.im-editing') &&
          !target.closest('#szbar') &&
          !target.closest('.smenu')
        ) {
          setEditingImgN(null);
          setSzOpen(false);
        }
      } else if (!target.closest('#szbar') && !target.closest('.im-stage')) {
        setSzOpen(false);
      }
      if (!target.closest('#acc') && !target.closest('#bAcc')) {
        setAccOpen(false);
      }
      if (!target.closest('#donateWrap')) {
        setDonateOpen(false);
      }
      if (!target.closest('#dirWrap')) {
        setDirOpen(false);
      }
      if (!target.closest('#shareWrap')) {
        setShareMenuOpen(false);
      }
      if (!target.closest('#dlWrap')) {
        setDlEmptyOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onDocClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  const showBar = useCallback(
    (im: HTMLImageElement) => {
      if (document.body.classList.contains('view')) return;
      if (hideBarTimerRef.current) clearTimeout(hideBarTimerRef.current);
      curImgRef.current = im;
      const fig = im.closest('.im') as HTMLElement | null;
      const n = fig ? +(fig.dataset.n || 0) : 0;
      curNRef.current = n;
      setCurImgN(n);
      setCurImgKeyed(fig?.dataset.keyed === '1');
      setKeySizeVal(+(fig?.dataset.ksize || 100));
      const out = outRef.current;
      if (!out) return;
      const r = im.getBoundingClientRect();
      const cs = getComputedStyle(out);
      const colW = out.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const pct = Math.round((r.width / colW) * 100);
      setSzVal(Math.min(100, Math.max(10, pct)));
      setSzOpen(true);
      positionBarForImg(im);
    },
    [positionBarForImg]
  );

  const schedHide = useCallback(() => {
    if (editingImgNRef.current !== null) return;
    if (hideBarTimerRef.current) clearTimeout(hideBarTimerRef.current);
    hideBarTimerRef.current = setTimeout(() => {
      if (editingImgNRef.current === null) setSzOpen(false);
    }, 100);
  }, []);

  useLayoutEffect(() => {
    const out = outRef.current;
    if (!out) return;
    out.querySelectorAll('.im').forEach((el) => {
      const fig = el as HTMLElement;
      const active = editingImgN !== null && +(fig.dataset.n || -1) === editingImgN;
      fig.classList.toggle('im-editing', active);
    });
    if (editingImgN !== null) {
      const activeFig = out.querySelector('.im[data-n="' + editingImgN + '"]') as HTMLElement | null;
      if (!activeFig) {
        setEditingImgN(null);
        setSzOpen(false);
        return;
      }
      syncEditingSpotScale(activeFig);
      if (curNRef.current === editingImgN) {
        setCurImgKeyed(activeFig.dataset.keyed === '1');
        setKeySizeVal(+(activeFig.dataset.ksize || 100));
        const im = activeFig.querySelector('img') as HTMLImageElement | null;
        if (im) {
          curImgRef.current = im;
          if (szOpen) positionBarForImg(im);
        }
      }
    } else if (szOpen && curNRef.current !== null) {
      const curFig = out.querySelector('.im[data-n="' + curNRef.current + '"]') as HTMLElement | null;
      setCurImgKeyed(curFig?.dataset.keyed === '1');
      const im =
        (curFig?.querySelector('img') as HTMLImageElement | null) ||
        (curImgRef.current?.isConnected ? curImgRef.current : null);
      if (im) {
        curImgRef.current = im;
        positionBarForImg(im);
      }
    }
  }, [editingImgN, src, szOpen, curImgN, curImgKeyed, szPos.top, szPos.left, positionBarForImg, syncEditingSpotScale]);

  useEffect(() => {
    if (editingImgN === null) {
      setKeySizeDrag(false);
      setKeySizeTapOpen(false);
      return;
    }
    const onResize = () => {
      const activeFig = outRef.current?.querySelector('.im[data-n="' + editingImgN + '"]') as HTMLElement | null;
      if (!activeFig) return;
      syncEditingSpotScale(activeFig);
      const im = activeFig.querySelector('img') as HTMLImageElement | null;
      if (im) positionBarForImg(im);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [editingImgN, positionBarForImg, syncEditingSpotScale]);

  useEffect(() => {
    const out = outRef.current;
    if (!out) return;
    const imgFromStage = (el: HTMLElement | null): HTMLImageElement | null => {
      const stage = el?.closest('.im-stage') as HTMLElement | null;
      return (stage?.querySelector('img') as HTMLImageElement | null) || null;
    };
    const onMouseOver = (e: MouseEvent) => {
      if (editingImgNRef.current !== null) return;
      const im = imgFromStage(e.target as HTMLElement | null);
      if (im) showBar(im);
    };
    const onMouseOut = (e: MouseEvent) => {
      if (editingImgNRef.current !== null) return;
      if ((e.target as HTMLElement | null)?.closest('.im-stage')) schedHide();
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.im-spot, .im-tray')) return;
      const im = imgFromStage(target);
      if (im && (editingImgNRef.current === null || +(im.closest('.im')?.getAttribute('data-n') || -1) === editingImgNRef.current)) {
        showBar(im);
      }
    };
    const onCaptureClick = (e: MouseEvent) => {
      if (Date.now() < suppressImgClickUntilRef.current) {
        e.stopPropagation();
        e.preventDefault();
        suppressImgClickUntilRef.current = 0;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const editN = editingImgNRef.current;
      if (editN === null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      const fig = target?.closest('.im.im-editing') as HTMLElement | null;
      if (!fig) return;
      const btn = target?.closest('.im-spot, .im-tray .k') as HTMLElement | null;
      if (!btn) return;
      const gIdx = +(btn.dataset.g ?? -1);
      const kIdx = +(btn.dataset.k ?? -1);
      if (gIdx < 0 || kIdx < 0) return;
      const stage = fig.querySelector('.im-stage') as HTMLElement | null;
      if (!stage) return;

      const isPlacedSpot = btn.classList.contains('im-spot');
      const startX = e.clientX;
      const startY = e.clientY;
      const pid = e.pointerId;
      let didDrag = false;
      let ghost: HTMLDivElement | null = null;
      const traysEl = fig.querySelector('.im-trays') as HTMLElement | null;

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        btn.classList.remove('drag-src');
      };

      const isOverRemoveZone = (cx: number, cy: number, stageRect: DOMRect): boolean => {
        if (!isPlacedSpot) return false;
        if (traysEl) {
          const tr = traysEl.getBoundingClientRect();
          if (cx >= tr.left && cx <= tr.right && cy >= tr.top && cy <= tr.bottom) return true;
        }
        const xPct = ((cx - stageRect.left) / stageRect.width) * 100;
        const yPct = ((cy - stageRect.top) / stageRect.height) * 100;
        return xPct < -5 || xPct > 105 || yPct < -5 || yPct > 105;
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pid) return;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!didDrag && dist <= 4) return;
        if (!didDrag) {
          didDrag = true;
          btn.classList.add('drag-src');
          ghost = document.createElement('div');
          ghost.className = 'im-drag-ghost';
          const outEl = outRef.current;
          const outCs = outEl ? getComputedStyle(outEl) : null;
          const artW = outEl && outCs ? outEl.clientWidth - parseFloat(outCs.paddingLeft) - parseFloat(outCs.paddingRight) : 600;
          const basePx = Math.min(44, (artW || 600) * (44 / 600));
          const kPct = +(fig.dataset.ksize || 100);
          const gPx = Math.max(16, (basePx * kPct) / 100);
          ghost.style.setProperty('--im-gpx', gPx.toFixed(1) + 'px');
          ghost.style.setProperty('--im-gscale', String(Math.min(1.45, Math.max(0.25, gPx / 44))));
          const sq = btn.querySelector('.sq');
          if (sq) ghost.appendChild(sq.cloneNode(true));
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          const sr = stage.getBoundingClientRect();
          const remove = isOverRemoveZone(ev.clientX, ev.clientY, sr);
          ghost.classList.toggle('over-remove', remove);
        }
      };

      const onUp = (ev: PointerEvent) => {
        if (ev.pointerId !== pid) return;
        cleanup();
        if (!didDrag) return;
        suppressImgClickUntilRef.current = Date.now() + 300;
        const sr = stage.getBoundingClientRect();
        if (!sr.width || !sr.height) return;
        const xPct = ((ev.clientX - sr.left) / sr.width) * 100;
        const yPct = ((ev.clientY - sr.top) / sr.height) * 100;
        const remove = isOverRemoveZone(ev.clientX, ev.clientY, sr);
        if (remove) {
          const next = updateKeySpotInImageBlock(latestSrcRef.current, editN, gIdx, kIdx, null);
          immediatePreviewRef.current = true;
          setSrc(next);
          return;
        }
        if (xPct < -5 || xPct > 105 || yPct < -5 || yPct > 105) {
          return;
        }
        const next = updateKeySpotInImageBlock(latestSrcRef.current, editN, gIdx, kIdx, {
          x: Math.max(0, Math.min(100, xPct)),
          y: Math.max(0, Math.min(100, yPct)),
        });
        immediatePreviewRef.current = true;
        setSrc(next);
      };

      const onCancel = (ev: PointerEvent) => {
        if (ev.pointerId !== pid) return;
        cleanup();
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    };

    const onImgLoad = (e: Event) => {
      const im = e.target;
      if (im instanceof HTMLImageElement && im === curImgRef.current && szBarRef.current && !szBarRef.current.hidden) {
        positionBarForImg(im);
      }
    };

    out.addEventListener('mouseover', onMouseOver);
    out.addEventListener('mouseout', onMouseOut);
    out.addEventListener('click', onCaptureClick, true);
    out.addEventListener('click', onClick);
    out.addEventListener('pointerdown', onPointerDown);
    out.addEventListener('load', onImgLoad, true);
    return () => {
      out.removeEventListener('mouseover', onMouseOver);
      out.removeEventListener('mouseout', onMouseOut);
      out.removeEventListener('click', onCaptureClick, true);
      out.removeEventListener('click', onClick);
      out.removeEventListener('pointerdown', onPointerDown);
      out.removeEventListener('load', onImgLoad, true);
    };
  }, [showBar, schedHide, positionBarForImg]);

  useLayoutEffect(() => {
    let cancelled = false;
    const mobileAccQuery = window.matchMedia('(max-width: 800px), (pointer: coarse)');

    const measureInk = (
      glyph: string,
      cs: CSSStyleDeclaration,
      fontSize: number
    ): { minX: number; maxX: number; minY: number; maxY: number; drawX: number; drawY: number; scale: number } | null => {
      const scale = Math.max(4, Math.ceil(window.devicePixelRatio || 1) * 2);
      const box = Math.ceil(fontSize * 4);
      const canvas = document.createElement('canvas');
      canvas.width = box * scale;
      canvas.height = box * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.scale(scale, scale);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      const drawX = box * 0.25;
      const drawY = box * 0.6;
      ctx.fillStyle = '#000';
      ctx.fillText(glyph, drawX, drawY);

      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let minX = canvas.width;
      let maxX = -1;
      let minY = canvas.height;
      let maxY = -1;
      for (let y = 0; y < canvas.height; y++) {
        const row = y * canvas.width * 4;
        for (let x = 0; x < canvas.width; x++) {
          if (data[row + x * 4 + 3] >= 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return null;
      return { minX, maxX, minY, maxY, drawX, drawY, scale };
    };

    const centerThemeGlyph = () => {
      if (cancelled) return;
      const btn = themeBtnRef.current;
      const span = themeGlyphRef.current;
      const base = themeBaseRef.current;
      if (!btn || !span || !base) return;

      const cs = getComputedStyle(span);
      const fontSize = parseFloat(cs.fontSize);
      if (!fontSize) return;

      const ink = measureInk('\u25D0', cs, fontSize);
      if (!ink) return;

      const inkOffsetX = (ink.minX + ink.maxX + 1) / (2 * ink.scale) - ink.drawX;
      const inkOffsetY = (ink.minY + ink.maxY + 1) / (2 * ink.scale) - ink.drawY;

      span.style.transform = '';
      const btnRect = btn.getBoundingClientRect();
      const spanRect = span.getBoundingClientRect();
      const baseRect = base.getBoundingClientRect();
      if (!btnRect.width || !btnRect.height) return;

      const dx = btnRect.left + btnRect.width / 2 - (spanRect.left + inkOffsetX);
      const dy = btnRect.top + btnRect.height / 2 - (baseRect.bottom + inkOffsetY);
      span.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    };

    const centerAccGlyphsOnMobile = () => {
      if (cancelled) return;
      const btn = accBtnRef.current;
      const s1 = accGlyph1Ref.current;
      const s2 = accGlyph2Ref.current;
      const base1 = accBaseRef.current;
      const base2 = accBase2Ref.current;
      if (!btn || !s1 || !s2 || !base1 || !base2) return;

      s1.style.transform = '';
      s2.style.transform = '';
      if (!mobileAccQuery.matches) return;

      const btnRect = btn.getBoundingClientRect();
      if (!btnRect.width || !btnRect.height) return;
      const btnCenterY = btnRect.top + btnRect.height / 2;

      const cs1 = getComputedStyle(s1);
      const cs2 = getComputedStyle(s2);
      const fs1 = parseFloat(cs1.fontSize);
      const fs2 = parseFloat(cs2.fontSize);
      if (!fs1 || !fs2) return;

      const ink1 = measureInk('\uE442', cs1, fs1);
      const ink2 = measureInk('\uE444', cs2, fs2);
      const base1Rect = base1.getBoundingClientRect();
      const base2Rect = base2.getBoundingClientRect();
      if (!ink1 || !ink2 || !base1Rect.height || !base2Rect.height) return;

      const minOffset = Math.min(
        ink1.minY / ink1.scale - ink1.drawY,
        ink2.minY / ink2.scale - ink2.drawY
      );
      const maxOffset = Math.max(
        (ink1.maxY + 1) / ink1.scale - ink1.drawY,
        (ink2.maxY + 1) / ink2.scale - ink2.drawY
      );
      const unitCenterOffsetY = (minOffset + maxOffset) / 2;
      const targetBaselineY = btnCenterY - unitCenterOffsetY;

      s1.style.transform = `translateY(${(targetBaselineY - base1Rect.bottom).toFixed(2)}px)`;
      s2.style.transform = `translateY(${(targetBaselineY - base2Rect.bottom).toFixed(2)}px)`;
    };

    const centerIcons = () => {
      centerThemeGlyph();
      centerAccGlyphsOnMobile();
    };

    centerIcons();
    document.fonts?.ready?.then(centerIcons);
    document.fonts?.addEventListener?.('loadingdone', centerIcons);
    window.addEventListener('resize', centerIcons);
    mobileAccQuery.addEventListener?.('change', centerIcons);
    return () => {
      cancelled = true;
      document.fonts?.removeEventListener?.('loadingdone', centerIcons);
      window.removeEventListener('resize', centerIcons);
      mobileAccQuery.removeEventListener?.('change', centerIcons);
    };
  }, []);

  const clearLbTimers = useCallback(() => {
    if (lbFadeTimerRef.current) {
      clearTimeout(lbFadeTimerRef.current);
      lbFadeTimerRef.current = null;
    }
    if (lbHideTimerRef.current) {
      clearTimeout(lbHideTimerRef.current);
      lbHideTimerRef.current = null;
    }
  }, []);

  const fadeBar = useCallback(() => {
    setLbFade(true);
    if (lbHideTimerRef.current) clearTimeout(lbHideTimerRef.current);
    lbHideTimerRef.current = setTimeout(() => {
      lbHideTimerRef.current = null;
      setLbOpen(false);
      setLbFade(false);
      setLbKind(null);
      setLbHit(false);
    }, 300);
  }, []);

  const scheduleFadeBar = useCallback(
    (delayMs: number) => {
      clearLbTimers();
      lbFadeTimerRef.current = setTimeout(() => {
        lbFadeTimerRef.current = null;
        fadeBar();
      }, delayMs);
    },
    [clearLbTimers, fadeBar]
  );

  const toggleDir = () => {
    if (dirOpen) {
      setDirOpen(false);
      return;
    }
    setDirOpen(true);
    requestAnimationFrame(() => {
      const btn = dirBtnRef.current;
      const pop = dirPopoverRef.current;
      if (btn && pop) {
        const r = btn.getBoundingClientRect();
        setDirAlignRight(r.left + pop.offsetWidth > window.innerWidth - 8);
      }
    });
  };

  const toggleShareMenu = () => {
    if (shareMenuOpen) {
      setShareMenuOpen(false);
      return;
    }
    setShareMenuOpen(true);
    requestAnimationFrame(() => {
      const btn = shareBtnRef.current;
      const menu = shareMenuRef.current;
      if (btn && menu) {
        const r = btn.getBoundingClientRect();
        setShareMenuAlignLeft(r.right < menu.offsetWidth + 8);
      }
    });
  };

  const share = async (kind: 'e' | 'v') => {
    setShareMenuOpen(false);
    if (!src.trim()) {
      say('Nothing to share yet');
      return;
    }
    try {
      clearLbTimers();
      const packed = await pack(src);
      setLbUrl(getShareBaseUrl() + '#' + kind + packed);
      setLbKind(kind);
      setLbHit(false);
      setLbFade(false);
      setLbOpen(true);
      setGuideOpen(false);
      if (kind === 'v') {
        setEditingImgN(null);
        setSzOpen(false);
      }
      requestAnimationFrame(() => {
        lbInputRef.current?.select();
      });
    } catch {
      say('Couldn’t make a link here');
    }
  };

  const handleCopyLink = async () => {
    const inp = lbInputRef.current;
    if (!inp) return;
    inp.focus();
    inp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    if (!ok && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(inp.value);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setLbHit(true);
      scheduleFadeBar(300);
    } else {
      say('Press Cmd/Ctrl+C to copy');
    }
  };

  const handleTheme = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme
      ? r.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark';
  };

  const hasWork = () => !!src.trim() || Object.keys(imgsRef.current).length > 0;

  const ask = (dialogMsg: string, label: string, fn: () => void) => {
    setDlg({ open: true, msg: dialogMsg, yesLabel: label, action: fn });
    requestAnimationFrame(() => dlgNoRef.current?.focus());
  };

  const doClear = () => {
    imgsRef.current = {};
    immediatePreviewRef.current = true;
    setSrc('');
    setLbOpen(false);
    setLbKind(null);
    setLbHit(false);
    setGuideOpen(false);
    setEditingImgN(null);
    setSzOpen(false);
    requestAnimationFrame(() => srcRef.current?.focus());
  };

  const instructionsHref = useMemo(() => {
    const base = getShareBaseUrl();
    return (base || window.location.pathname) + '?instructions';
  }, []);

  const handleClear = () => {
    if (!hasWork()) {
      doClear();
      return;
    }
    ask('Clear everything? This can’t be undone.', 'Clear', doClear);
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const url = await readImg(f);
      const base =
        f.name
          .replace(/[;[\]\n\r]/g, '')
          .replace(/^:+/, '')
          .trim() || 'image';
      let name = base;
      let n = 2;
      while (imgsRef.current[name] && imgsRef.current[name] !== url) {
        name = base.replace(/(\.\w+)?$/, '-' + n++ + '$1');
      }
      imgsRef.current[name] = url;
      const code = '\n\n[image ' + name + '; caption ]\n\n';
      const p = srcRef.current?.selectionStart != null ? srcRef.current.selectionStart : latestSrcRef.current.length;
      const next = latestSrcRef.current.slice(0, p) + code + latestSrcRef.current.slice(p);
      const q = p + code.length - 3;
      pendingCursorRef.current = [q, q];
      immediatePreviewRef.current = true;
      setSrc(next);
      setGuideOpen(false);
    } catch {
      say('Couldn’t read that picture');
    }
  };

  const applyLoadedDoc = useCallback((loaded: { src: string; imgs: Record<string, string> }) => {
    imgsRef.current = loaded.imgs;
    immediatePreviewRef.current = true;
    setSrc(loaded.src);
    setIsInstructions(false);
    setLbOpen(false);
    setLbKind(null);
    setLbHit(false);
    setGuideOpen(false);
    setEditingImgN(null);
    setSzOpen(false);
    if (srcRef.current) srcRef.current.scrollTop = 0;
    if (pvRef.current) pvRef.current.scrollTop = 0;
    say('Opened');
  }, [say]);

  const openHtmlFile = useCallback(
    async (f: File) => {
      const isHtml = /\.html?$/i.test(f.name) || f.type === 'text/html';
      if (!isHtml) {
        say('Please choose an HTML file saved from this app');
        return;
      }
      try {
        const text = await f.text();
        const loaded = parseExportedHtml(text);
        if (!loaded) {
          say('This HTML file doesn’t have editable text saved inside it');
          return;
        }
        if (latestSrcRef.current.trim()) {
          ask('Replace the current document? Any unsaved changes will be lost.', 'Open', () =>
            applyLoadedDoc(loaded)
          );
          return;
        }
        applyLoadedDoc(loaded);
      } catch {
        say('Couldn’t open that file');
      }
    },
    [applyLoadedDoc, say]
  );

  const handleHtmlSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) void openHtmlFile(f);
  };

  useEffect(() => {
    const isFileDrag = (e: DragEvent) =>
      !document.body.classList.contains('view') &&
      Boolean(e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files'));

    const onDragEnter = (e: DragEvent) => {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setFileDragOver(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    };
    const onDragLeave = (e: DragEvent) => {
      if (!dragDepthRef.current) return;
      e.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setFileDragOver(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!isFileDrag(e) && !dragDepthRef.current) return;
      e.preventDefault();
      dragDepthRef.current = 0;
      setFileDragOver(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) void openHtmlFile(f);
    };
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [openHtmlFile]);

  const setProp = (k: string, v: string) => {
    const targetN = curNRef.current;
    if (targetN === null) return;
    let i = 0;
    const next = latestSrcRef.current.replace(
      new RegExp(IMAGE_BLOCK_RE.source, 'gi'),
      (all, body: string, offset: number, full: string) => {
      if (full[offset + all.length] === '(' && /^\([^)\n]+\)/.test(full.slice(offset + all.length))) return all;
      if (body && !/^[:\s]/.test(body)) return all;
      if (i++ !== targetN) return all;
      let hit = false;
      let updated = body.replace(
        /(^|[;\n])(\s*)(caption|alt|width|align|key[\s-]*size)(\s*:\s*|\s+)([^;\n]*)/gi,
        (_s, a, b, name, sep) => {
          if (name.toLowerCase().replace(/[\s-]+/g, ' ') === k) {
            hit = true;
            return a + b + name + (sep.includes(':') ? ': ' : ' ') + v;
          }
          return _s;
        }
      );
      if (!hit) {
        const km = updated.match(/(\n|;)\s*(?:keys|key(?![\s-]*size\b)|k)(?:\s*:|\s+|$)/i);
        if (km && km.index !== undefined) {
          updated = updated.slice(0, km.index) + '; ' + k + ' ' + v + updated.slice(km.index);
        } else {
          updated = updated.replace(/\s*$/, '') + '; ' + k + ' ' + v;
        }
      }
      return '[image' + updated + ']';
    });
    immediatePreviewRef.current = true;
    setSrc(next);
    requestAnimationFrame(() => {
      const im = outRef.current?.querySelectorAll('.im img')[targetN] as HTMLImageElement | undefined;
      if (im) showBar(im);
      else setSzOpen(false);
    });
  };

  const setWidth = (pct: number) => setProp('width', pct + '%');

  const handleAddKeys = () => {
    const targetN = curNRef.current;
    if (targetN === null) return;
    const { nextSrc, cursorPos } = appendKeyGroupToImageBlock(latestSrcRef.current, targetN);
    if (cursorPos !== null) pendingCursorRef.current = [cursorPos, cursorPos];
    immediatePreviewRef.current = true;
    setSrc(nextSrc);
    setGuideOpen(false);
    setEditingImgN(targetN);
    setSzOpen(true);
  };

  const handleEditKeys = () => {
    const targetN = curNRef.current;
    if (targetN === null) return;
    setEditingImgN(targetN);
    setSzOpen(true);
  };

  const handleDoneKeys = () => {
    setEditingImgN(null);
    schedHide();
  };

  const suggestBaseName = (): string => {
    const heading = outRef.current?.querySelector('h1')?.textContent ?? '';
    const cleaned = sanitizeFilename(heading);
    return cleaned ? cleaned.slice(0, 80).trim() : 'Text and Intervals';
  };

  const toHtmlFilename = (raw: string): string => {
    const cleaned = sanitizeFilename(raw) || 'Text and Intervals';
    return /\.html?$/i.test(cleaned) ? cleaned : `${cleaned}.html`;
  };

  const triggerBlobDownload = (html: string, filename: string) => {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const showDlEmpty = () => {
    if (dlEmptyTimerRef.current) clearTimeout(dlEmptyTimerRef.current);
    setDlEmptyOpen(true);
    dlEmptyTimerRef.current = setTimeout(() => {
      dlEmptyTimerRef.current = null;
      setDlEmptyOpen(false);
    }, 3000);
    requestAnimationFrame(() => {
      const btn = dlBtnRef.current;
      const pop = dlEmptyRef.current;
      if (btn && pop) {
        const r = btn.getBoundingClientRect();
        setDlEmptyAlignLeft(r.right < pop.offsetWidth + 8);
      }
    });
  };

  const handleDownload = async () => {
    if (!src.trim()) {
      showDlEmpty();
      return;
    }
    setDlEmptyOpen(false);
    if (dlEmptyTimerRef.current) {
      clearTimeout(dlEmptyTimerRef.current);
      dlEmptyTimerRef.current = null;
    }
    try {
      if (!outRef.current) {
        say('Download not available here');
        return;
      }
      if (previewTimerRef.current) {
        updatePreview(latestSrcRef.current);
      }
      const html = exportDoc(outRef.current, latestSrcRef.current, imgsRef.current);
      const baseName = suggestBaseName();
      const suggestedName = toHtmlFilename(baseName);

      const claude = (window as unknown as { claude?: { use: (cap: string) => Promise<{ save: (arg: { filename: string; data: string }) => Promise<void> } | null> } }).claude;
      const dl = claude ? await claude.use('downloads') : null;
      if (dl) {
        await dl.save({ filename: suggestedName, data: html });
        say('Saved');
        return;
      }

      const picker = (window as unknown as { showSaveFilePicker?: SaveFilePickerFn }).showSaveFilePicker;
      if (picker) {
        try {
          const handle = await picker({
            suggestedName,
            types: [{ description: 'HTML document', accept: { 'text/html': ['.html', '.htm'] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(new Blob([html], { type: 'text/html;charset=utf-8' }));
          await writable.close();
          say('Saved');
          return;
        } catch (err) {
          const name = err instanceof Error ? err.name : (err as { name?: string })?.name;
          if (name === 'AbortError') {
            say('Cancelled');
            return;
          }
          // Fall through to the confirmation modal if native picker is blocked (e.g., SecurityError in an iframe)
        }
      }

      dlHtmlRef.current = html;
      setDlName(suggestedName);
      setDlOpen(true);
      requestAnimationFrame(() => {
        const inp = dlInputRef.current;
        if (inp) {
          inp.focus();
          inp.setSelectionRange(0, baseName.length);
        }
      });
    } catch (e) {
      const err = e as { code?: string };
      say(err && err.code === 'declined' ? 'Cancelled' : 'Download not available here');
    }
  };

  const confirmDownloadModal = (e: React.FormEvent) => {
    e.preventDefault();
    const filename = toHtmlFilename(dlName);
    const html = dlHtmlRef.current;
    dlHtmlRef.current = '';
    setDlOpen(false);
    if (!html) return;
    triggerBlobDownload(html, filename);
    say('Saved');
  };

  const accCategories = useMemo(
    () => ACC_ALL.map((x) => x.k).filter((k, i, a) => a.indexOf(k) === i),
    []
  );

  const accRows = useMemo(() => {
    const q = accQuery.trim().toLowerCase();
    const out: Array<{ type: 'cat'; key: string; label: string } | { type: 'btn'; item: AccidentalItem; idx: number }> = [];
    let last = '';
    ACC_ALL.forEach((x, i) => {
      if (accCat && x.k !== accCat) return;
      if (q && x.n.toLowerCase().indexOf(q) < 0 && x.k.toLowerCase().indexOf(q) < 0) return;
      if (!accCat && x.k !== last) {
        out.push({ type: 'cat', key: 'cat-' + i, label: x.k });
        last = x.k;
      }
      out.push({ type: 'btn', item: x, idx: i });
    });
    return out;
  }, [accQuery, accCat]);

  const toggleAccPicker = () => {
    if (accOpen) {
      setAccOpen(false);
      return;
    }
    setAccOpen(true);
    requestAnimationFrame(() => {
      const btn = accBtnRef.current;
      const box = accBoxRef.current;
      if (btn && box) {
        const r = btn.getBoundingClientRect();
        setAccPos({
          top: r.bottom + 6,
          left: Math.max(8, Math.min(r.left, window.innerWidth - box.offsetWidth - 8)),
        });
      }
      accQRef.current?.focus();
    });
  };

  const insertAccidental = (idx: number) => {
    const ch = ACC_ALL[idx].c;
    const ta = srcRef.current;
    const a = ta ? ta.selectionStart : latestSrcRef.current.length;
    const z = ta ? ta.selectionEnd : latestSrcRef.current.length;
    const next = latestSrcRef.current.slice(0, a) + ch + latestSrcRef.current.slice(z);
    pendingCursorRef.current = [a + ch.length, a + ch.length];
    immediatePreviewRef.current = true;
    setSrc(next);
  };

  const handleEditorMouseDown = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    if (e.detail !== 2 || e.button !== 0) return;
    const ta = srcRef.current;
    if (!ta) return;
    if (isEditorOpenSpaceHit(ta, latestSrcRef.current, e.clientX, e.clientY)) {
      e.preventDefault();
    }
  };

  const handleEditorDoubleClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    const ta = srcRef.current;
    const pv = pvRef.current;
    const out = outRef.current;
    if (!ta || !pv || !out) return;
    if (!isEditorOpenSpaceHit(ta, latestSrcRef.current, e.clientX, e.clientY)) return;
    if (previewTimerRef.current) {
      updatePreview(latestSrcRef.current);
    }
    syncPreviewToEditor(ta, pv, latestSrcRef.current, getBlockRanges(out), e.clientY);
  };

  const handlePreviewDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (document.body.classList.contains('view')) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('button, a, input, select, textarea, summary, table, img, .smenu, #szbar, .k, .im-stage, .im-trays')) {
      return;
    }
    const ta = srcRef.current;
    const pv = pvRef.current;
    const out = outRef.current;
    if (!ta || !pv || !out) return;
    const pvRect = pv.getBoundingClientRect();
    if (e.clientX - pvRect.left >= pv.clientWidth) return;
    const sel = window.getSelection();
    if (
      sel &&
      !sel.isCollapsed &&
      sel.rangeCount > 0 &&
      sel.toString().trim().length > 0 &&
      sel.anchorNode &&
      pv.contains(sel.anchorNode)
    ) {
      const rects = Array.from(sel.getRangeAt(0).getClientRects());
      const hitText = rects.some(
        (r) =>
          r.width > 0 &&
          r.height > 0 &&
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
      );
      if (hitText) return;
      sel.removeAllRanges();
    }
    if (previewTimerRef.current) {
      updatePreview(latestSrcRef.current);
    }
    syncEditorToPreview(pv, ta, latestSrcRef.current, getBlockRanges(out), e.clientY);
  };

  return (
    <>
      <div className="app">
        <div className="top">
          <h1>Text &amp; Intervals</h1>
          <div id="donateWrap" className="donate-wrap">
            <button
              id="bDonate"
              ref={donateBtnRef}
              className="soft"
              type="button"
              aria-haspopup="menu"
              aria-expanded={donateOpen}
              aria-controls="donateMenu"
              onClick={() => setDonateOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              Donate
            </button>
            <div id="donateMenu" role="menu" aria-label="Donation options" hidden={!donateOpen}>
              <a
                role="menuitem"
                href="https://paypal.me/AdamDovG"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDonateOpen(false)}
              >
                <span>PayPal</span>
                <span className="donate-sub" aria-hidden="true">
                  ↗
                </span>
              </a>
              <a
                role="menuitem"
                href="https://venmo.com/u/Adam-Greenberg-44860"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDonateOpen(false)}
              >
                <span>Venmo</span>
                <span className="donate-sub">@Adam-Greenberg-44860 ↗</span>
              </a>
              <a
                role="menuitem"
                href="https://buy.stripe.com/bJe28s28Y8yA6xucHvefC00"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDonateOpen(false)}
              >
                <span>Other payment options</span>
                <span className="donate-sub">Stripe ↗</span>
              </a>
            </div>
          </div>
          <button id="bFeedback" className="soft" type="button" onClick={() => setFbOpen(true)}>
            Contact
          </button>
          <div id="dirWrap" className="dir-wrap">
            <button
              id="bDir"
              ref={dirBtnRef}
              className="soft"
              type="button"
              aria-haspopup="dialog"
              aria-expanded={dirOpen}
              aria-controls="dirPopover"
              onClick={toggleDir}
            >
              Directory
            </button>
            <div
              id="dirPopover"
              ref={dirPopoverRef}
              role="dialog"
              aria-label="Directory"
              className={dirAlignRight ? 'align-right' : undefined}
              hidden={!dirOpen}
            >
              <p className="dir-title">Coming soon</p>
              <p>
                If you’ve used this app to publish or write something - even just personal notes on scales, modes, or tunings you’ve been exploring - I’d love to include it here.
              </p>
              <p>
                <button
                  type="button"
                  className="dir-contact"
                  onClick={() => {
                    setDirOpen(false);
                    setFbOpen(true);
                  }}
                >
                  Send me a message
                </button>{' '}
                with a link to your document or website.
              </p>
            </div>
          </div>
          <span id="msg">{msg}</span>
          <button
            id="bAcc"
            ref={accBtnRef}
            type="button"
            aria-haspopup="dialog"
            title="Accidentals"
            aria-label="Accidentals"
            onClick={toggleAccPicker}
          >
            <span ref={accGlyph1Ref} aria-hidden="true">
              {'\uE442'}
              <i ref={accBaseRef} aria-hidden="true" />
            </span>
            <span ref={accGlyph2Ref} aria-hidden="true">
              {'\uE444'}
              <i ref={accBase2Ref} aria-hidden="true" />
            </span>
          </button>
          <button
            id="bTheme"
            ref={themeBtnRef}
            type="button"
            title="Light / Dark"
            aria-label="Light / Dark"
            onClick={handleTheme}
          >
            <span ref={themeGlyphRef} aria-hidden="true">
              {'\u25D0'}
              <i ref={themeBaseRef} aria-hidden="true" />
            </span>
          </button>
          <button
            id="bGuide"
            ref={guideBtnRef}
            type="button"
            className={guideOpen ? 'on' : undefined}
            aria-expanded={guideOpen}
            aria-controls="guidePanel"
            onClick={() => {
              if (!guideOpen && window.matchMedia('(max-width: 800px)').matches && mobilePane === 'editor') {
                switchMobilePane('preview');
              }
              setGuideOpen((o) => !o);
            }}
          >
            Guide
          </button>
          <a
            id="bEx"
            className="top-btn"
            href={instructionsHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instructions
          </a>
          <div className="top-actions">
            <button id="bImg" type="button" onClick={() => fImgRef.current?.click()}>
              + Image
            </button>
            <input ref={fImgRef} type="file" id="fImg" accept="image/*" hidden onChange={handleImageSelected} />
            <button id="bClear" type="button" onClick={handleClear}>
              Clear
            </button>
            <div id="shareWrap" className="share-wrap">
              <button
                id="bShare"
                ref={shareBtnRef}
                type="button"
                className={lbOpen || shareMenuOpen ? 'on' : undefined}
                aria-haspopup="menu"
                aria-expanded={shareMenuOpen}
                aria-controls="shareMenu"
                onClick={toggleShareMenu}
              >
                Create Link
              </button>
              <div
                id="shareMenu"
                ref={shareMenuRef}
                role={src.trim() ? 'menu' : 'status'}
                aria-label={src.trim() ? 'Link options' : undefined}
                className={shareMenuAlignLeft ? 'align-left' : undefined}
                hidden={!shareMenuOpen}
              >
                {src.trim() ? (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      className={lbOpen && lbKind === 'v' ? 'sel' : undefined}
                      onClick={() => share('v')}
                    >
                      Document Only
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className={lbOpen && lbKind === 'e' ? 'sel' : undefined}
                      onClick={() => share('e')}
                    >
                      Document in App
                    </button>
                    {Object.keys(imgsRef.current).some((k) => src.includes(k)) && (
                      <div className="share-note">
                        Note: Images added from your computer are not included in the link.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="share-empty">Nothing to share yet</div>
                )}
              </div>
            </div>
            <div id="dlWrap" className="dl-wrap">
              <button id="bDl" ref={dlBtnRef} className="go" type="button" onClick={handleDownload}>
                Download HTML
              </button>
              <div
                id="dlEmptyPopover"
                ref={dlEmptyRef}
                role="status"
                className={dlEmptyAlignLeft ? 'align-left' : undefined}
                hidden={!dlEmptyOpen}
              >
                <div className="dl-empty">Nothing to download yet</div>
              </div>
            </div>
          </div>
        </div>

        <div id="lbw">
          <div className={lbFade ? 'linkbar fade' : 'linkbar'} id="lb" hidden={!lbOpen}>
            <input
              id="lbI"
              ref={lbInputRef}
              readOnly
              value={lbUrl}
              onCopy={() => {
                setLbHit(true);
                scheduleFadeBar(400);
              }}
            />
            <button id="lbC" type="button" className={lbHit ? 'hit' : undefined} onClick={handleCopyLink}>
              Copy
            </button>
            <button
              id="lbX"
              type="button"
              aria-label="Close"
              onClick={() => {
                clearLbTimers();
                setLbOpen(false);
                setLbKind(null);
                setLbHit(false);
                setLbFade(false);
              }}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="mobile-tabs" role="tablist" aria-label="Editor or Preview">
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'editor'}
            className={mobilePane === 'editor' ? 'on' : undefined}
            onClick={() => switchMobilePane('editor')}
          >
            Editor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'preview'}
            className={mobilePane === 'preview' ? 'on' : undefined}
            onClick={() => switchMobilePane('preview')}
          >
            Preview
          </button>
        </div>

        {isInstructions && (
          <p className="mobile-inst-note">
            Switch between Editor and Preview above (instead of left and right). Creating documents is easiest on a desktop or tablet.
          </p>
        )}

        <div className="panes" data-mobile-pane={mobilePane}>
          <div className="ed">
            <div className="ed-wrap">
              <textarea
                id="src"
                ref={srcRef}
                spellCheck={false}
                value={src}
                onMouseDown={handleEditorMouseDown}
                onDoubleClick={handleEditorDoubleClick}
                onChange={(e) => {
                  setSrc(e.target.value);
                  if (editingImgNRef.current === null) setSzOpen(false);
                }}
              />
              {!src && (
                <div className="ed-empty">
                  <div>Write here…</div>
                  <div className="ed-empty-sub">
                    or{' '}
                    <button
                      type="button"
                      className="ed-reopen"
                      onClick={() => fHtmlRef.current?.click()}
                    >
                      open a saved file
                    </button>
                  </div>
                </div>
              )}
              <input
                ref={fHtmlRef}
                type="file"
                id="fHtml"
                accept=".html,.htm,text/html"
                hidden
                onChange={handleHtmlSelected}
              />
            </div>
          </div>

          <div className="pv-col">
            <aside id="guidePanel" role="region" aria-label="Guide" hidden={!guideOpen}>
              <div className="guide-head">
                <span className="guide-title">Guide</span>
                <button
                  type="button"
                  className="guide-close"
                  aria-label="Close guide"
                  onClick={() => {
                    setGuideOpen(false);
                    requestAnimationFrame(() => guideBtnRef.current?.focus());
                  }}
                >
                  ✕
                </button>
              </div>
              <div className="guide-body">
                <p>
                  Put <code>[keys: …]</code> (or <code>[key: …]</code>, or just <code>[k …]</code>) anywhere in your
                  text. Separate settings with <code>;</code> or a new line (colons are optional except inside otonal
                  and utonal sequences).
                </p>
                <p>
                  <code>[keys: 9/8 81/64 4/3]</code> ratios from the tonic (commas optional)
                  <br />
                  <code>[keys: 0, 204, 408]</code> cents from the tonic
                  <br />
                  <code>[keys: 64:72:81]</code> otonal sequence
                  <br />
                  <code>[keys: 1/6:1/5:1/4]</code> utonal sequence: fractions separated by colons (the numerator can be
                  more than 1)
                  <br />
                  <code>[keys: 17 EDO: 0 3 6 10]</code> steps of an equal division of the octave (any whole number); the
                  step numbers show on the keys
                  <br />
                  <code>[keys: 17 EDO: steps: 3 3 4]</code> (or <code>[k 17 edo s 3 3 4]</code> /{' '}
                  <code>[k s 17 edo 3 3 4]</code>) builds an EDO keyboard from step counts between adjacent keys
                  <br />
                  <code>[keys: C D Eb F# G3 bb2]</code> note names in equal temperament: <code>C</code> is middle C, a
                  number sets the octave, <code>#</code> is sharp, a lowercase <code>b</code> after a letter is flat.{' '}
                  <code>+</code> after a letter is a half sharp (50 cents up) and a lowercase <code>d</code> or{' '}
                  <code>-b-</code> after a letter is a half flat (50 cents down, rendered as a backwards flat or a flat
                  with a line through the stem), so <code>E+</code>, <code>Ed</code>, and <code>E-b-</code>; a lone{' '}
                  <code>d</code> is the note D. Octave numbers set the pitch but are not shown on the keys. Upper or
                  lower case both work.
                  <br />
                  <code>[keys: step: 9/8, 9/8]</code> each value is measured from the previous note (ratios or cents).
                  Shorthand: <code>[k s 9/8, 9/8]</code>
                  <br />
                  <code>tonic: D3</code> or <code>D</code> or <code>220</code> (Hz); default is middle C<br />
                  <code>caption: Pythagorean third</code> a title shown above the keyboard (don’t use a semicolon inside
                  it)
                  <br />
                  <code>hide cents</code> on its own line, hides the small cents shown under the keys (or{' '}
                  <code>show cents</code> to show them on a steps keyboard)
                  <br />
                  <code>sound: Oud</code> the sound for this keyboard only (Electronic tone, Sine wave, Organ, String
                  ensemble, Bowed string, Piano, Qanun, Oud). Keyboards without it use the piano by default. Readers can
                  change the sound with the sound button under any keyboard.
                  <br />
                  <code>label: key: A, B, C</code> replaces what is printed on the keys
                  <br />
                  <code>label: sub: D, E, F</code> puts a label under the keys (below any steps)
                  <br />
                  <code>label: sub: cents</code> or <code>label: sub: ratio</code> fills the labels under the keys with
                  the cents or ratios automatically
                  <br />
                  <code>label: step: ratios</code> adds the step sizes between the keys as ratios (or just{' '}
                  <code>label: step</code>; <code>label: step: cents</code> shows them in cents, and a comma-separated
                  list like <code>label: step: T, T, S</code> adds custom labels on the brackets)
                  <br />
                  Always put <code>key</code>, <code>sub</code>, or <code>step</code> after <code>label:</code>. Commas
                  are required for custom labels, and you can leave a slot blank (like{' '}
                  <code>label: key: , , C</code> or <code>label: sub: , , third</code>) to skip or leave keys blank.{' '}
                  <code>labels</code> also works.
                </p>
                <p>
                  Start a line with <code>#</code> for a title, <code>##</code> for a heading. Blank lines separate
                  paragraphs.
                </p>
                <p>
                  Text formatting: <code>**bold**</code>, <code>*italic*</code>, <code>__underline__</code>,{' '}
                  <code>[link text](https://…)</code>. Start a line with <code>&gt; </code> for a block quote,{' '}
                  <code>- </code> for a bulleted list, or <code>1. </code> for a numbered list (one item per line).
                </p>
                <p>
                  Images: Click <b>+ Image</b> to add an image from your computer, or link to one on the web using{' '}
                  <code>[image: https://example.com/pic.jpg; caption: …; alt: description]</code>. Hover over (or tap)
                  an image in the preview to adjust its size and alignment (<b>Left</b> and <b>Right</b> wrap text
                  around it).
                </p>
                <p>
                  Images added from your computer are included in <b>Download HTML</b> files, but not in share links.
                  You can also reopen a saved HTML file in the app later to keep editing—just drag it onto the page, or
                  click <b>open a saved file</b> when the editor is empty.
                </p>
                <p>
                  Keyed images: To turn any image into a playable diagram, hover over (or tap) the image and click{' '}
                  <b>Add Keys</b>. Type intervals after <code>keys:</code> inside the image’s brackets (along with
                  options like <code>tonic:</code>, <code>sound:</code>, or <code>label: key:</code>), then drag the
                  keys onto the image. A quick click plays a note; double-clicking sustains it (click the note again,
                  or click off the image, to stop). Drag a placed key off the image to return it to the tray, or delete
                  its <code>pos:</code> line to reset placements. In Edit Keys mode, use the <b>Key size</b> slider (where{' '}
                  <code>100%</code> is normal key size, or write <code>key size: 60%</code>) to scale all hotspots
                  together, and click <b>Add Keys</b> again to add another keyboard group. Click <b>Done</b>, press Escape, or click elsewhere in the output panel to
                  hide the keys and leave clickable hotspots.
                </p>
                <p>
                  Aligning panels: Double-click any open space in either panel to bring the other panel into alignment
                  with it.
                </p>
              </div>
            </aside>
            <div className="pv" ref={pvRef} onDoubleClick={handlePreviewDoubleClick}>
              <main className="article" id="out" ref={outRef} />
              <div
                id="szbar"
                ref={szBarRef}
                hidden={!szOpen}
                style={{ top: szPos.top + 'px', left: szPos.left + 'px' }}
                onMouseEnter={() => {
                  if (hideBarTimerRef.current) clearTimeout(hideBarTimerRef.current);
                }}
                onMouseLeave={schedHide}
              >
                <div className="sz-main">
                  <div className="sz-row">
                    <button type="button" data-w="33" onClick={() => setWidth(33)}>
                      S
                    </button>
                    <button type="button" data-w="60" onClick={() => setWidth(60)}>
                      M
                    </button>
                    <button type="button" data-w="100" onClick={() => setWidth(100)}>
                      L
                    </button>
                    <input
                      type="range"
                      id="szr"
                      min={10}
                      max={100}
                      step={1}
                      value={szVal}
                      aria-label="Picture width"
                      onInput={(e) => {
                        const v = +(e.target as HTMLInputElement).value;
                        setSzVal(v);
                        const im = curImgRef.current;
                        if (!im) return;
                        const fig = im.closest('.im') as HTMLElement | null;
                        const stage = im.closest('.im-stage') as HTMLElement | null;
                        if (fig && (fig.classList.contains('al-left') || fig.classList.contains('al-right'))) {
                          fig.style.width = v + '%';
                        } else if (stage) {
                          stage.style.width = v + '%';
                          im.style.width = '100%';
                        } else {
                          im.style.width = v + '%';
                        }
                        if (fig && editingImgNRef.current === curNRef.current) {
                          syncEditingSpotScale(fig);
                        }
                      }}
                      onChange={(e) => setWidth(+(e.target as HTMLInputElement).value)}
                    />
                    <span id="szv">{szVal}%</span>
                  </div>
                  <div className="sz-row">
                    <button type="button" data-al="left" onClick={() => setProp('align', 'left')}>
                      Left
                    </button>
                    <button type="button" data-al="center" onClick={() => setProp('align', 'center')}>
                      Center
                    </button>
                    <button type="button" data-al="right" onClick={() => setProp('align', 'right')}>
                      Right
                    </button>
                    <button type="button" data-al="none" onClick={() => setProp('align', 'none')}>
                      None
                    </button>
                  </div>
                </div>
                <div className="sz-keys">
                  <button type="button" onClick={handleAddKeys}>
                    Add Keys
                  </button>
                  {curImgKeyed && editingImgN !== curImgN && (
                    <button type="button" onClick={handleEditKeys}>
                      Edit Keys
                    </button>
                  )}
                  {editingImgN !== null && editingImgN === curImgN && (
                    <button type="button" className="sz-go" onClick={handleDoneKeys}>
                      Done
                    </button>
                  )}
                </div>
                {editingImgN !== null && editingImgN === curImgN && (
                  <div
                    className={'sz-ksize' + (keySizeDrag ? ' dragging' : '') + (keySizeTapOpen ? ' open' : '')}
                    onMouseLeave={() => setKeySizeTapOpen(false)}
                  >
                    <button
                      type="button"
                      aria-expanded={keySizeTapOpen}
                      onClick={() => setKeySizeTapOpen((o) => !o)}
                    >
                      Key size
                    </button>
                    <div className="sz-ksize-pop">
                      <div className="sz-ksize-card">
                        <input
                          type="range"
                          id="kszr"
                          min={25}
                          max={200}
                          step={5}
                          value={keySizeVal}
                          aria-label="Key size"
                          onPointerDown={() => {
                            setKeySizeDrag(true);
                            const done = () => {
                              setKeySizeDrag(false);
                              window.removeEventListener('pointerup', done);
                              window.removeEventListener('pointercancel', done);
                            };
                            window.addEventListener('pointerup', done);
                            window.addEventListener('pointercancel', done);
                          }}
                          onInput={(e) => {
                            const v = +(e.target as HTMLInputElement).value;
                            setKeySizeVal(v);
                            const im = curImgRef.current;
                            const fig = im?.closest('.im') as HTMLElement | null;
                            const stage = im?.closest('.im-stage') as HTMLElement | null;
                            if (stage) {
                              if (v === 100) stage.style.removeProperty('--im-ksize');
                              else stage.style.setProperty('--im-ksize', String(v / 100));
                            }
                            if (fig) {
                              if (v === 100) delete fig.dataset.ksize;
                              else fig.dataset.ksize = String(v);
                              syncEditingSpotScale(fig, v);
                            }
                          }}
                          onChange={(e) => setProp('key size', +(e.target as HTMLInputElement).value + '%')}
                        />
                        <span className="sz-ksize-val">{keySizeVal}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="acc"
        ref={accBoxRef}
        hidden={!accOpen}
        role="dialog"
        aria-label="Accidentals"
        style={{ top: accPos.top + 'px', left: accPos.left + 'px' }}
      >
        <div className="accH">
          <input
            id="accQ"
            ref={accQRef}
            type="search"
            placeholder="Search"
            aria-label="Search accidentals"
            value={accQuery}
            onChange={(e) => setAccQuery(e.target.value)}
          />
          <select id="accC" aria-label="Category" value={accCat} onChange={(e) => setAccCat(e.target.value)}>
            <option value="">All categories</option>
            {accCategories.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <button id="accX" type="button" aria-label="Close" onClick={() => setAccOpen(false)}>
            ✕
          </button>
        </div>
        <div
          id="accG"
          onMouseOver={(e) => {
            const b = (e.target as HTMLElement | null)?.closest('button');
            if (!b) {
              setAccHoverNote('');
              return;
            }
            const idx = +(b.dataset.i || 0);
            const ch = b.textContent || '';
            const cp = ch.codePointAt(0);
            setAccHoverNote(ACC_ALL[idx].n + ' · U+' + (cp !== undefined ? cp.toString(16).toUpperCase() : ''));
          }}
        >
          {accRows.length === 0 ? (
            <div className="accCat">No matches</div>
          ) : (
            accRows.map((row) =>
              row.type === 'cat' ? (
                <div key={row.key} className="accCat">
                  {row.label}
                </div>
              ) : (
                <button
                  key={row.idx}
                  type="button"
                  data-i={row.idx}
                  title={row.item.n}
                  onClick={() => insertAccidental(row.idx)}
                >
                  <span>{row.item.c}</span>
                </button>
              )
            )
          )}
        </div>
        <div id="accN">{accHoverNote}</div>
      </div>

      <div
        id="dlg"
        hidden={!dlg.open}
        onClick={(e) => {
          if (e.target === e.currentTarget) setDlg((d) => ({ ...d, open: false }));
        }}
      >
        <div className="dbox" role="dialog" aria-modal="true" aria-labelledby="dlgT">
          <p id="dlgT">{dlg.msg}</p>
          <div className="dbtns">
            <button id="dlgNo" ref={dlgNoRef} type="button" onClick={() => setDlg((d) => ({ ...d, open: false }))}>
              Cancel
            </button>
            <button
              id="dlgYes"
              type="button"
              onClick={() => {
                const fn = dlg.action;
                setDlg((d) => ({ ...d, open: false }));
                if (fn) fn();
              }}
            >
              {dlg.yesLabel}
            </button>
          </div>
        </div>
      </div>

      <div
        id="dlDlg"
        hidden={!dlOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            dlHtmlRef.current = '';
            setDlOpen(false);
          }
        }}
      >
        <div className="dbox fb-box" role="dialog" aria-modal="true" aria-labelledby="dlTitle">
          <h2 id="dlTitle">Download HTML</h2>
          <p className="dl-desc">Save this document as a self-contained HTML file.</p>
          <form onSubmit={confirmDownloadModal}>
            <label className="fb-label" htmlFor="dlName">
              File name
            </label>
            <input
              id="dlName"
              ref={dlInputRef}
              className="fb-input"
              type="text"
              value={dlName}
              onChange={(e) => setDlName(e.target.value)}
            />
            <div className="dbtns">
              <button
                type="button"
                onClick={() => {
                  dlHtmlRef.current = '';
                  setDlOpen(false);
                }}
              >
                Cancel
              </button>
              <button className="fb-send" type="submit">
                Download
              </button>
            </div>
          </form>
        </div>
      </div>

      <FeedbackModal open={fbOpen} onClose={() => setFbOpen(false)} onSent={say} currentSrc={src} />
      {fileDragOver && (
        <div className="file-drop-overlay" aria-hidden="true">
          <div className="file-drop-box">Drop saved HTML file to reopen</div>
        </div>
      )}
    </>
  );
}
