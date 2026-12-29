import harmonicSeriesImg from '../assets/harmonic_series_intervals.png?inline';
import partchDiamondImg from '../assets/partch_diamond.png?inline';

const BUNDLED_IMGS: Record<string, string> = {
  'harmonic_series_intervals.png': harmonicSeriesImg,
  'partch_diamond.png': partchDiamondImg,
};

export const SAMPLE = `# How to Use This App

The left panel is the editor. This is where you write your text and keyboard code.

The right panel is the preview. It updates live to show your finished document, with clickable keyboards, formatting, and images.

No coding experience needed — just write normally, and drop a line like this wherever you want a keyboard:

[keys: 1/1, 5/4, 3/2]

You can learn the syntax for creating keyboards by looking at the examples below.

# Creating a Keyboard with Ratios, Cents, or Otonal Series


## Ratios From the Tonic

In this example, the intervals are entered in ratios relative to the tonic (1/1). Click on the keys for sound. Double-click to sustain.

[keys: 1/1, 256/243, 32/27, 4/3
caption: Diatonic tetrachord in Pythagorean tuning]

## Cents From the Tonic

Here the intervals are entered as cents. This is an approximation of the previous example, in 12 tone equal temperament.

[keys: 0, 100,300, 500
caption: Diatonic tetrachord in 12 TET]

## Ratios as Steps

Enter intervals as steps between adjacent keys using ratios or cents. This example shows al-Shirazi's Hijaz tetrachord, highlighting its superparticular ratios.

[keys: step: 12/11, 7/6, 22/21
caption: Al-Shirazi's Hijaz Tetrachord]

## Cents as Steps

Here's a Golden Ratio 8-note octave scale built from 5 large steps (175.1¢) and 3 small steps (108.2¢), where each large step is precisely φ (1.618) times wider than each small step.

[keys: steps:  175.08, 175.08, 108.20, 175.08, 175.08, 108.20,  175.08,  108.20
caption: Octatonic Golden Ratio Scale]


## Otonal Series

You can enter intervals in the form of an otonal or utonal series.

Ptolemy's equable diatonic tetrachord is represented by harmonics nine through twelve:
[keys: 9:10:11:12
caption: Ptolemy's Equable Diatonic Tetrachord]



# Labeling Keys, Changing the Tonic, Hiding Cents

Here the intervals are entered as ratios, but the keys are labeled with parallage (Byzantine solfège). Modal roles are indicated below the keys. 

The tonic is C4 (middle C) by default, but here it is set to G3. 

When keys are entered as ratios, otonal / utonal series or EDO's, cents appear below the keys by default, but here they are hidden.

[keys: 1/1, 13/12, 26/21, 4/3, 3/2, 13/8, 13/7, 2/1
label: keys:  Νη, Πα, Βου, Γα, Δι, Δι, Κε, Ζω
label: sub: Tonic, , Pivot 3rd, , Domi-nant, , , Octave
hide cents
tonic: G3
caption: Neobyzantine Ἦχος Δεύτερος - Echos Deuteros. Just ratios derived by Antonije Tot.]

Same keyboard, with ratios indicated below:

[keys: 1/1, 13/12, 26/21, 4/3, 3/2, 13/8, 13/7, 2/1
label: keys: Νη, Πα, Βου, Γα, Δι, Δι, Κε, Ζω
label: sub: ratios
tonic: G3
]

And as steps:

[keys: 1/1, 13/12, 26/21, 4/3, 3/2, 13/8, 13/7, 2/1
label: keys: Νη, Πα, Βου, Γα, Δι, Δι, Κε, Ζω
label: steps
tonic: G3
]

You can also set the tonic to a specific frequency in Hz:

[keys: 1/1, 12/11, 27/22
label: steps
tonic: 430
caption: Sikah Trichord on A 430 Hz]

# Equal Divisons of the Octave

You can create a keyboard from any EDO.

Here's an example showing how 53 EDO can be used to approximate both 3-limit and 5-limit intervals.

[keys: 53 EDO: 0, 9, 17, 22, 31, 39, 48, 53
label: sub: 1/1, ~9/8, ~5/4, ~4/3, ~3/2, ~5/3, ~15/8, 2/1
caption: 5-limit major scale approximated in 53 EDO positions]

## EDO as Steps

Byzantine music divides the octave into 72 *moria* (72 EDO). Here are two variations of the hard chromatic tetrachord, tuned with different step sizes.

Note that each example totals 30 moria, which is a perfect fourth in this system.

[key: step: 72 EDO: 6, 20, 4
label: keys: Πα, Βου, Γα, Δι
caption: Hard chromatic tetrachord, 1881 Standard]

[key: step: 72 EDO: 7, 16, 7
label: keys: Πα, Βου, Γα, Δι
caption: Hard chromatic tetrachord, Constantinopolitan style]

# Letter Names

You can enter notes in 12 TET or 24 TET using letter names with octave numbers. Octave number is 4 by default, and keys render with note names only.

***When used in a keyboard:***

- b after a letter name renders as \uE441

- # renders as ♯

- d renders as \uE443

- -b- renders as \uE442

- + renders as \uE282

- Both -b- and d flatten the note by 50¢. The only difference is how they appear on the keys.

[keys G3, Ad3, Bb3, C, D, E-b-, F, G
caption: Huseyni Scale on G in 24 TET]

# Adding Sound to an Image or Diagram

You can make any image playable by placing invisible keys over it.

Click the notes below to hear them. Double-click to sustain (click a sustained note again, or off the image, to stop).

To try it on your own image, add an image, hover over it, and click **Add Keys**. Enter your intervals in the left panel where the cursor appears, and drag the keys into place.

Or hover over the image below and click **Edit Keys** to see how these keys are arranged and drag them around.

[image: harmonic_series_intervals.png; key size 45%
caption: [Harmonic series intervals](https://commons.wikimedia.org/wiki/File:Harmonic_series_intervals.png) by [Hyacinth](https://commons.wikimedia.org/wiki/User:Hyacinth) (adapted from Leta E. Miller and Fredric Lieberman, 1999) is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Interactive audio overlay added.

keys: 1:2:3:4:5:6:7:8:9:10:11:12:13:14:15:16
tonic: C2

pos: 1@7.8% 73.1%, 2@13.3% 64.7%, 3@19% 59.6%, 4@24.5% 45.8%, 5@30.4% 43.8%, 6@35.9% 41.1%, 7@41.9% 38.6%, 8@47.6% 37.2%, 9@53% 36.4%, 10@58.3% 35%, 11@63.6% 33.7%, 12@69% 33.7%, 13@75.7% 31.1%, 14@82% 30%, 15@88.5% 30.2%, 16@94.4% 28.6%]

You can even add multiple keyboards to a single diagram.

Harry Partch’s 11-Limit Tonality Diamond maps out 29 intervals inside a single octave, anchored by the central tonic (1/1, 3/3, etc.) and organized into intersecting harmonic families:

- Up-right diagonals (/) step through Otonalities (major-leaning harmonic series).
- Down-right diagonals (\\) step through Utonalities (minor-leaning subharmonic series).

Click any ratio on the diagram to hear it.

[image: partch_diamond.png; key size 85%
caption: [Partch's 11-limit tonality diamond](https://commons.wikimedia.org/wiki/File:Partchdiamond.png) by kmbembe (public domain). Interactive audio overlay added.

keys: 8/7, 9/7, 10/7, 11/7, 12/7, 7/7
tonic: C3
pos: 1@9.1% 47.4%, 2@17.3% 40.3%, 3@25.9% 32.8%, 4@34% 25.6%, 5@42.3% 18.4%, 6@49.6% 11.1%

keys: 4/3, 9/6, 5/3, 11/6, 3/3, 7/6
tonic: C3
pos: 1@17.1% 54.6%, 2@24.9% 47%, 3@33.2% 39.5%, 4@42% 32.5%, 5@49.7% 25.1%, 6@57.9% 18.2%

keys: 16/11, 18/11, 20/11, 11/11, 12/11, 14/11
tonic: C3
pos: 1@26.9% 61.7%, 2@35.1% 54.1%, 3@42.7% 47.1%, 4@51% 39.9%, 5@59.1% 32.5%, 6@67.4% 25.2%

keys: 8/5, 9/5, 5/5, 11/10, 6/5, 7/5
tonic: C3
pos: 1@34.1% 68.9%, 2@42.4% 61.3%, 3@50.3% 54.1%, 4@59.5% 46.9%, 5@66.1% 40%, 6@74.3% 32.5%

keys: 16/9, 9/9, 10/9, 11/9, 12/9, 14/9
tonic: C3
pos: 1@42.7% 75.6%, 2@50.3% 68.3%, 3@58.9% 60.9%, 4@66.9% 54.1%, 5@72.8% 47.2%, 6@82.8% 39.2%

keys: 1/1, 9/8, 5/4, 11/8, 3/2, 7/4
tonic: C3
pos: 1@49.9% 82.7%, 2@57.9% 75.5%, 3@66.3% 68%, 4@75.1% 61.5%, 5@82.7% 54%, 6@90.3% 46.8%]

# Formatting, Shortcuts, & Tip

## Formatting

*Italics:* add one asterisk on either side

**Bold:** add two asterisks on either side.

***Bold Italics:*** add three asterisks on either side.

__Underscore__: add two underscores on either side.

> For drop quote, type > at the beginning of the line. Isn't this fun?

- use hyphens for
- a bullet list

1. Use numbers followed by .
2. for a numbered list
3. One number per line

You can add a hyperlink in this format: [link text](https://…)

For example: [this is a cool polychronic metronome app](https://polychronic.netlify.app)

## Shortcuts


- you can omit : except when separating an otonal or utonal sequence.
- you can use k for keys:
- and k\u00A0s\u00A0\u00A0for keys: step:
- when entering intervals as cents or ratios from tonic, you can omit the first number (1/1 or 0 cents)
- you can omit commas between intervals (but commas are always required between labels)

Examples:

[k 12:13:14:16
caption Bayati Tetrachord as Otonal Series]

[k s 9/8 12/11 88/81
label keys C, D, E\uE442, F
caption Zalzal's Rast Tetrachord]

## Tip

Because the left and right panels scroll independently, it's easy to get out of sync.

Double-click any open space in either panel to bring the other panel into alignment with it.

# Saving & Sharing

There are no accounts, and nothing is saved on a server. To save or share your work:

**Create Link** stores a snapshot of your document encoded in the web address itself.

- **Document Only** — a view-only link to share with readers.
- **Document in App** — a link to an editable copy, within the app itself. Because the document is encoded in the link rather than on a server, making edits won't update the link — just create a new link to keep your changes.

- **Download HTML** saves your document as an HTML file you can open in any browser (even offline), share, or post on a website. You can also reopen that file in the app later to keep editing—just drag it onto the page, or click **open a saved file** when the editor is empty.

- **Copy the editor text** if you want a simple backup of your draft, independent of this website.

*Note: Images added from your computer are included in downloaded HTML files, but not in links. Also, links can be very long, since they encode your whole document.*
`;

export const SOUND_LIST: ReadonlyArray<[string, string]> = [
  ['sine', 'Sine wave'],
  ['piano', 'Piano'],
  ['oud', 'Oud'],
  ['qanun', 'Qanun'],
  ['strings', 'String ensemble'],
  ['bowed', 'Bowed string'],
  ['organ', 'Organ'],
  ['tone', 'Electronic tone'],
];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export function soundId(v: string): string {
  const norm = v.trim().toLowerCase();
  const s = SOUND_LIST.find((x) => x[0] === norm || x[1].toLowerCase() === norm);
  if (!s) {
    throw new Error('Unknown sound “' + norm + '”. Choose from: ' + SOUND_LIST.map((x) => x[1]).join(', '));
  }
  return s[0];
}

const smenu =
  '<div class="smenu" hidden>' +
  SOUND_LIST.map((s) => '<button data-snd="' + s[0] + '">' + s[1] + '</button>').join('') +
  '</div>';

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

export function safeHref(raw: string): { href: string; external: boolean } | null {
  const s = raw.trim();
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return null;
  if (s.startsWith('#')) {
    return s.length > 1 && !/\s/.test(s) ? { href: s, external: false } : null;
  }
  if (/^mailto:/i.test(s)) {
    return /^mailto:[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/i.test(s) ? { href: s, external: false } : null;
  }
  if (!/^https?:\/\//i.test(s)) return null;
  try {
    const u = new URL(s);
    if ((u.protocol === 'http:' || u.protocol === 'https:') && u.hostname) {
      return { href: s, external: true };
    }
  } catch {
    return null;
  }
  return null;
}

const fmtR = (r: [number, number]): string => r[0] + '/' + r[1];
const fmtC = (c: number): string => String(Math.round(c * 10) / 10);
const red = (n: number, d: number): [number, number] => {
  const g = gcd(n, d);
  return [n / g, d / g];
};
const cents = (n: number, d: number): number => 1200 * Math.log2(n / d);

interface PitchDisplay {
  r?: [number, number] | [string, string];
  apx?: string;
  u?: boolean;
  o?: number;
  c?: string;
}

interface KeyStep {
  r?: [number, number];
  c?: string;
  e?: number;
  l?: string;
}

interface KeyNote {
  c: number;
  r: [number, number] | null;
  e?: number;
  un?: string;
  f?: number;
  d: PitchDisplay;
  txt: string;
  step?: KeyStep;
  label?: string;
  kl?: string;
  hideCt?: boolean;
  showCt?: boolean;
}

type KeyList = KeyNote[] & {
  caption?: string;
  edo?: number | null;
  sound?: string;
};

function parseTonic(s: string): number {
  const t = s.trim();
  if (!t) return 261.6256;
  const hm = t.match(/^(\d+(?:\.\d+)?)(?:\s*hz)?$/i);
  if (hm) return +hm[1];
  const m = t.match(/^([A-Ga-g])(#|♯|b|♭|x)?(-?\d+)?$/);
  if (!m) {
    throw new Error('Can’t read tonic “' + t + '”. Use a pitch like D3, a pitch class like D, or Hz like 220.');
  }
  const pcMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const accMap: Record<string, number> = { '#': 1, '♯': 1, x: 2, b: -1, '♭': -1 };
  const pc = pcMap[m[1].toUpperCase()];
  const acc = m[2] ? accMap[m[2]] || 0 : 0;
  const oct = m[3] !== undefined ? +m[3] : pc + acc > 6 ? 3 : 4;
  return 440 * Math.pow(2, (12 * (oct + 1) + pc + acc - 69) / 12);
}

interface ParsedPitch {
  midi: number;
  f: number;
  txt: string;
}

function pitchOf(t: string): ParsedPitch | null {
  const m = t.match(/^([A-Ga-g])(#|♯|b|♭|\+|d|-b-)?(-?\d+)?$/);
  if (!m) return null;
  const pcMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const accMap: Record<string, number> = { '#': 1, '♯': 1, b: -1, '♭': -1, '+': 0.5, d: -0.5, '-b-': -0.5 };
  const symMap: Record<string, string> = {
    '#': '♯',
    '♯': '♯',
    b: '\uE441',
    '♭': '♭',
    '+': '\uE000',
    d: '\uE443',
    '-b-': '\uE442',
  };
  const pc = pcMap[m[1].toUpperCase()];
  const acc = m[2] ? accMap[m[2]] || 0 : 0;
  const oct = m[3] !== undefined ? +m[3] : 4;
  const midi = 12 * (oct + 1) + pc + acc;
  return {
    midi,
    f: 440 * Math.pow(2, (midi - 69) / 12),
    txt: m[1].toUpperCase() + (m[2] ? symMap[m[2]] || '' : ''),
  };
}

export function parseKeys(raw: string): KeyList {
  const secs = raw
    .replace(/^\s*:/, '')
    .split(/;|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  let notes: string | null = null;
  let tonic = '';
  let caption = '';
  let sound = '';
  let hideC = false;
  let showC = false;
  let labels: string[] | null = null;
  let klabels: string[] | null = null;
  let subMode: 'c' | 'r' | null = null;
  let stepLabel: 'c' | 'r' | null = null;
  let stepLabels: string[] = [];
  let steps = false;

  secs.forEach((s) => {
    if (/^hide\s+cents?$/i.test(s)) {
      hideC = true;
      showC = false;
      return;
    }
    if (/^show\s+cents?$/i.test(s)) {
      showC = true;
      hideC = false;
      return;
    }
    const m = s.match(/^(keys?|k|tonic|caption|sound|labels?|steps?|s)(?:\s*:\s*|\s+|$)(.*)$/i);
    if (m) {
      const k = m[1].toLowerCase();
      if (k === 'k' || k.startsWith('key')) {
        const sm = m[2].match(/^(?:steps?|s)(?:\s*:\s*|\s+|$)(.*)$/i);
        if (sm) {
          steps = true;
          notes = sm[1];
        } else {
          notes = m[2];
        }
      } else if (k === 'tonic') {
        tonic = m[2];
      } else if (k === 'caption') {
        caption = m[2].trim();
      } else if (k === 'sound') {
        sound = soundId(m[2]);
      } else if (k.startsWith('label')) {
        const modMatch = m[2].trim().match(/^(sub|keys?|steps?)(?:\s*:\s*|\s+|$)([\s\S]*)$/i);
        if (!modMatch) {
          throw new Error('Put sub, key, or step after label, like label sub D, E, F');
        }
        const mod = modMatch[1].toLowerCase();
        const val = modMatch[2].trim();
        if (mod.startsWith('step')) {
          if (!val) {
            stepLabel = 'r';
          } else {
            const st = val.match(/^(cents?|ratios?)$/i);
            if (st) {
              stepLabel = st[1][0].toLowerCase() === 'c' ? 'c' : 'r';
            } else {
              stepLabels = val.split(',').map((x) => x.trim());
            }
          }
        } else if (mod === 'sub') {
          const sc = val.match(/^(cents?|ratios?)$/i);
          if (sc) {
            subMode = sc[1][0].toLowerCase() === 'c' ? 'c' : 'r';
          } else {
            if (!val) {
              throw new Error('Put labels after label sub, like label sub D, E, F');
            }
            labels = val.split(',').map((x) => x.trim());
          }
        } else {
          if (!val) {
            throw new Error('Put labels after label key, like label key A, B, C');
          }
          klabels = val.split(',').map((x) => x.trim());
        }
      } else {
        if (notes !== null || !m[2].trim()) {
          throw new Error('Put step right after keys, like [keys step 9/8, 9/8]');
        }
        steps = true;
        notes = m[2];
      }
    } else if (notes === null) {
      notes = s;
    } else {
      throw new Error('Don’t understand “' + s + '”');
    }
  });

  let edo: number | null = null;
  let nstr: string = notes || '';
  const em = nstr.match(/^\s*(\d+)\s*edo(?:\s*:\s*|\s+|$)(.*)$/i);
  if (em) {
    edo = +em[1];
    nstr = em[2];
    if (edo < 1) throw new Error('EDO must be at least 1');
    if (!steps) {
      const esm = nstr.match(/^\s*(?:steps?|s)(?:\s*:\s*|\s+|$)(.*)$/i);
      if (esm) {
        steps = true;
        nstr = esm[1];
      }
    }
  }
  const toks = (/^\s*\d+(\s*:\s*\d+)+\s*$/.test(nstr) ? nstr.replace(/\s+/g, '') : nstr)
    .split(/[\s,]+/)
    .filter(Boolean);
  const ut = nstr.trim().split(/\s*:\s*/);
  const isU = edo === null && ut.length > 1 && ut.every((t) => /^\d+\/\d+$/.test(t));
  if (!toks.length) throw new Error('No notes given');

  const hz = parseTonic(tonic);
  const list: KeyList = [];
  let auto = false;

  if (edo !== null) {
    const nums = toks.map((t) => {
      if (!/^-?\d+$/.test(t)) throw new Error('Can’t read “' + t + '” as a step of ' + edo + ' EDO');
      return +t;
    });
    if (steps) {
      auto = true;
      list.push({ c: 0, r: null, e: 0, d: { c: '0' }, txt: '0' });
      let curStep = 0;
      nums.forEach((v) => {
        curStep += v;
        list.push({
          c: (1200 * curStep) / edo!,
          r: null,
          e: curStep,
          d: { c: String(curStep) },
          txt: String(curStep),
          step: { e: v },
        });
      });
    } else {
      nums.forEach((v) =>
        list.push({ c: (1200 * v) / edo!, r: null, e: v, d: { c: String(v) }, txt: String(v) })
      );
      if (!nums.includes(0)) {
        auto = true;
        list.unshift({ c: 0, r: null, e: 0, d: { c: '0' }, txt: '0' });
      }
    }
  } else if (toks.every((t) => pitchOf(t))) {
    if (steps) throw new Error('steps can’t be used with note names');
    const pit = toks.map((t) => pitchOf(t)!);
    pit.forEach((p) =>
      list.push({ c: (p.midi - pit[0].midi) * 100, r: null, f: p.f, d: { c: p.txt }, txt: p.txt })
    );
  } else if (isU) {
    const fr = ut.map((t) => t.split('/').map(Number));
    if (fr.some((f) => f[0] <= 0 || f[1] <= 0)) throw new Error('Can’t read “' + nstr.trim() + '”');
    fr.forEach((f) => {
      const a = f[0] * fr[0][1];
      const b = f[1] * fr[0][0];
      list.push({
        c: cents(a, b),
        r: red(a, b),
        d: { r: [f[0], f[1]], u: true },
        txt: f[0] + '/' + f[1],
        un: f[0] + '/' + f[1],
      });
    });
  } else if (toks.some((t) => t.includes(':'))) {
    if (toks.length > 1) throw new Error('An otonal sequence like 4:5:6 must be the only notes');
    const nums = toks[0].split(':').map(Number);
    if (nums.length < 2 || nums.some((n) => !Number.isInteger(n) || n <= 0)) {
      throw new Error('Can’t read “' + toks[0] + '”');
    }
    nums.forEach((n) =>
      list.push({ c: cents(n, nums[0]), r: red(n, nums[0]), d: { o: n }, txt: String(n) })
    );
  } else {
    type ParsedTok = { r: [number, number]; raw: [number, number]; label: string } | { v: number; label: string; r?: undefined };
    const parsed: ParsedTok[] = toks.map((t) => {
      const m = t.match(/^(\d+)\/(\d+)$/);
      if (m && +m[1] > 0 && +m[2] > 0) return { r: red(+m[1], +m[2]), raw: [+m[1], +m[2]], label: t };
      if (/^-?\d+(\.\d+)?$/.test(t)) return { v: +t, label: t };
      throw new Error('Can’t read “' + t + '”');
    });
    let cur: { c: number; r: [number, number] | null } = { c: 0, r: [1, 1] };
    parsed.forEach((p) => {
      if (steps) {
        if (p.r) {
          cur = {
            c: cur.c + cents(p.r[0], p.r[1]),
            r: cur.r && red(cur.r[0] * p.r[0], cur.r[1] * p.r[1]),
          };
        } else {
          cur = { c: cur.c + p.v, r: null };
        }
        list.push({
          ...cur,
          d: cur.r ? { r: cur.r } : { c: fmtC(cur.c) },
          txt: cur.r ? fmtR(cur.r) : fmtC(cur.c),
          step: p.r ? { r: p.raw } : { c: p.label },
        });
      } else if (p.r) {
        list.push({ c: cents(p.r[0], p.r[1]), r: p.r, d: { r: p.raw }, txt: p.label });
      } else {
        list.push({ c: p.v, r: null, d: { c: p.label }, txt: p.label });
      }
    });
    const hasUnison = steps
      ? false
      : parsed.some((p) => (p.r ? p.r[0] === 1 && p.r[1] === 1 : p.v === 0));
    if (!hasUnison) {
      const f = parsed[0];
      auto = true;
      list.unshift(
        f.r ? { c: 0, r: [1, 1], d: { r: [1, 1] }, txt: '1/1' } : { c: 0, r: null, d: { c: '0' }, txt: '0' }
      );
    }
  }

  const labelPairs: Array<[string[] | null, 'label' | 'kl']> = [
    [labels, 'label'],
    [klabels, 'kl'],
  ];
  labelPairs.forEach(([arr, key]) => {
    if (!arr) return;
    const off = auto && arr.length === list.length - 1 ? 1 : 0;
    arr.forEach((l, i) => {
      if (!list[i + off]) return;
      if (key === 'kl' || l) list[i + off][key] = l;
    });
  });

  if (subMode) {
    list.forEach((n) => {
      if (subMode === 'c') {
        n.label = fmtC(n.c) + ' ¢';
        n.hideCt = true;
      } else if (n.r) {
        n.label = fmtR(n.r);
      }
    });
  }
  if (stepLabel) {
    list.forEach((n, i) => {
      if (i && !n.step) {
        const p = list[i - 1];
        n.step =
          stepLabel === 'r' && n.r && p.r
            ? { r: red(n.r[0] * p.r[1], n.r[1] * p.r[0]) }
            : { c: fmtC(n.c - p.c) };
      }
    });
  }
  if (stepLabels.length) {
    stepLabels.forEach((lbl, i) => {
      const n = list[i + 1];
      if (!n || !lbl) return;
      if (n.step) n.step.l = lbl;
      else n.step = { l: lbl };
    });
  }
  list.forEach((n) => {
    if (n.f === undefined) n.f = hz * Math.pow(2, n.c / 1200);
  });
  if (hideC) list.forEach((n) => { n.hideCt = true; });
  if (showC) list.forEach((n) => { if (subMode !== 'c') n.showCt = true; });
  list.caption = caption;
  list.edo = edo;
  list.sound = sound;
  return list;
}

function toOtonal(ns: KeyList): number[] | null {
  if (ns.some((x) => !x.r)) return null;
  let L = 1;
  for (const x of ns) {
    L = (L / gcd(L, x.r![1])) * x.r![1];
    if (L > 1e6) return null;
  }
  let a = ns.map((x) => (x.r![0] * L) / x.r![1]);
  const g = a.reduce(gcd);
  a = a.map((x) => x / g);
  return Math.max(...a) > 1e6 ? null : a;
}

function gridHTML(ns: KeyList): string {
  const cells = (arr: Array<string | number>) =>
    arr.map((v, i) => '<td data-c="' + i + '">' + v + '</td>').join('');
  const row = (name: string, arr: Array<string | number>) =>
    '<tr><th scope="row">' + name + '</th>' + cells(arr) + '</tr>';

  const candidates: Array<{
    name: string;
    vals: Array<string | number>;
    match?: (v: string | number, i: number) => boolean;
  }> = [];
  if (ns.every((n) => n.e !== undefined)) {
    candidates.push({ name: ns.edo + '-EDO position', vals: ns.map((n) => n.e!) });
    if (ns.length > 1) {
      candidates.push({
        name: 'Step of ' + ns.edo + '-EDO',
        vals: ns.map((n, i) => (i ? (n.step?.e !== undefined ? n.step.e : n.e! - ns[i - 1].e!) : '—')),
      });
    }
  }
  if (ns.every((n) => n.un !== undefined)) {
    candidates.push({ name: 'Utonal', vals: ns.map((n) => n.un!) });
  }
  if (ns.some((n) => n.r)) {
    candidates.push({ name: 'Ratio from tonic', vals: ns.map((n) => (n.r ? fmtR(n.r) : '—')) });
    if (ns.length > 1 && ns.every((n) => n.r)) {
      candidates.push({
        name: 'Step ratio',
        vals: ns.map((n, i) => (i ? fmtR(red(n.r![0] * ns[i - 1].r![1], n.r![1] * ns[i - 1].r![0])) : '—')),
      });
    }
  }
  const o = toOtonal(ns);
  if (o) {
    candidates.push({ name: 'Otonal', vals: o });
  }
  const keyText = (n: KeyNote) => (n.kl !== undefined ? n.kl : n.txt);

  candidates.push({
    name: 'Cents from tonic',
    vals: ns.map((n) => fmtC(n.c)),
    match: (v, i) => {
      const top = keyText(ns[i]).replace(/\s*¢$/, '').trim();
      return top === String(v) || (/^-?\d+(?:\.\d+)?$/.test(top) && fmtC(+top) === String(v));
    },
  });
  if (ns.length > 1) {
    candidates.push({
      name: 'Step cents',
      vals: ns.map((n, i) => (i ? fmtC(n.c - ns[i - 1].c) : '—')),
    });
  }

  let topLabel = '';
  const bodyRows: typeof candidates = [];
  for (const r of candidates) {
    const sameAsTop =
      !topLabel &&
      r.vals.every((v, i) => (r.match ? r.match(v, i) : keyText(ns[i]).trim() === String(v)));
    if (sameAsTop) {
      topLabel = r.name;
    } else {
      bodyRows.push(r);
    }
  }

  let h =
    '<table><thead><tr>' +
    (topLabel ? '<th scope="row">' + topLabel + '</th>' : '<th></th>') +
    ns.map((n, i) => '<th data-c="' + i + '">' + gl(esc(keyText(n))) + '</th>').join('') +
    '</tr></thead><tbody>';
  for (const r of bodyRows) {
    h += row(r.name, r.vals);
  }
  return h + '</tbody></table>';
}

const fs = (m: number): number => (m <= 2 ? 1.05 : m === 3 ? 0.9 : m === 4 ? 0.75 : m === 5 ? 0.62 : 0.52);
const fam = (z: number): string => (z < 0.75 ? ';font-family:Helvetica,Arial,Intervals Accidentals,sans-serif' : '');
const accw = (s: string): string =>
  s.replace(
    /(&(?:amp|lt|gt|quot|#39);)|([\p{L}\p{N}])([\uE260-\uE4FF]+)|[\uE260-\uE4FF]+/gu,
    (m, ent: string | undefined, ch: string | undefined, acc: string | undefined) => {
      if (ent) return ent;
      if (ch && acc) {
        const isKm = acc[0] === '\uE441' && /\p{L}/u.test(ch);
        return ch + '<span class="' + (isKm ? 'acc acc-km' : 'acc') + '">' + acc + '</span>';
      }
      return '<span class="acc acc-solo">' + m + '</span>';
    }
  );
const gl = (s: string): string =>
  accw(s)
    .replace(
      /\uE000/g,
      '<svg class="hs" viewBox="0 0 10 20" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M5 2v16" stroke-width="1.4"/><path d="M1 8.5l8-2M1 13.5l8-2" stroke-width="2"/></svg>'
    )
    .replace(/\uE001/g, '<span class="hf">♭</span>');

function fracOf(t: string): { r: [string, string]; apx: string } | null {
  const m = String(t)
    .trim()
    .match(/^([≈~]\s*)?(\d+)\/(\d+)$/);
  return m ? { r: [m[2], m[3]], apx: m[1] ? m[1].trim() : '' } : null;
}

function labHTML(t: string): string {
  const f = fracOf(t);
  if (!f) return accw(esc(t));
  const a = f.r[0];
  const b = f.r[1];
  const z = fs(Math.max(a.length, b.length)) * 0.85;
  return f.apx
    ? '<span class="apx" style="font-size:' +
        z +
        'rem' +
        fam(z) +
        '"><span>' +
        f.apx +
        '</span><span class="fr"><span>' +
        a +
        '</span><span>' +
        b +
        '</span></span></span>'
    : '<span class="fr" style="font-size:' + z + 'rem' + fam(z) + '"><span>' + a + '</span><span>' + b + '</span></span>';
}

function stepHTML(s: KeyStep): string {
  let v: string;
  if (s.l !== undefined) {
    v = labHTML(s.l);
  } else if (s.r) {
    const a = String(s.r[0]);
    const b = String(s.r[1]);
    const z = fs(Math.max(a.length, b.length)) * 0.85;
    v =
      '<span class="fr" style="font-size:' +
      z +
      'rem' +
      fam(z) +
      '"><span>' +
      a +
      '</span><span>' +
      b +
      '</span></span>';
  } else if (s.e !== undefined) {
    v = String(s.e);
  } else {
    v = esc(s.c) + ' ¢';
  }
  return '<span class="step"><span class="br"></span><span class="sv">' + v + '</span></span>';
}

function face(d: PitchDisplay): string {
  if (d.r) {
    const a = String(d.r[0]);
    const b = String(d.r[1]);
    const z = fs(Math.max(a.length, b.length)) * (d.apx ? 0.85 : 1);
    return d.apx
      ? '<span class="apx" style="font-size:' +
          z +
          'rem' +
          fam(z) +
          '"><span>' +
          d.apx +
          '</span><span class="fr"><span>' +
          a +
          '</span><span>' +
          b +
          '</span></span></span>'
      : '<span class="fr" style="font-size:' +
          z +
          'rem' +
          fam(z) +
          '"><span>' +
          a +
          '</span><span>' +
          b +
          '</span></span>';
  }
  const t = d.o !== undefined ? String(d.o) : String(d.c);
  return '<span style="font-size:' + fs(t.length) + 'rem' + fam(fs(t.length)) + '">' + gl(esc(t)) + '</span>';
}

function kbHTML(ns: KeyList): string {
  const oto = ns.every((n) => n.d.o !== undefined || n.d.u === true);
  const stp = ns.some((n) => n.step);
  const keys = ns
    .map(
      (n, i) =>
        (oto && i ? '<span class="colon">:</span>' : '') +
        '<button class="k" data-i="' +
        i +
        '"><span class="sq">' +
        (n.kl !== undefined ? face(fracOf(n.kl) || { c: n.kl }) : face(n.d)) +
        '</span>' +
        (stp && ns[i + 1] && ns[i + 1].step ? stepHTML(ns[i + 1].step!) : '') +
        (n.label ? '<span class="lab">' + labHTML(n.label) + '</span>' : '') +
        ((n.d.c === undefined || n.e !== undefined) && (!stp || n.showCt) && !n.hideCt
          ? '<span class="ct">' + fmtC(n.c) + ' ¢</span>'
          : '') +
        '</button>'
    )
    .join('');

  return (
    '<figure class="kb" data-f="' +
    esc(JSON.stringify(ns.map((n) => n.f))) +
    '"' +
    (ns.sound ? ' data-sound="' + esc(ns.sound) + '"' : '') +
    '>' +
    (ns.caption ? '<figcaption>' + fmt(ns.caption) + '</figcaption>' : '') +
    '<div class="keys' +
    (stp ? ' stp' : '') +
    '">' +
    keys +
    '</div>' +
    '<div class="ctl"><button data-act="grid" title="Show all" aria-label="Show all details" aria-expanded="false"><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5l5 5 5-5"/></svg></button><button data-act="snd" title="Sound" aria-label="Choose sound"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><ellipse cx="7.6" cy="18.4" rx="4.4" ry="3.2" transform="rotate(-24 7.6 18.4)"/><path d="M11.1 18.2V2.4h1.6v.4c.6 3.4 5.6 4.6 5.6 10.1 0 1.6-.6 3.1-1.6 4.4.4-3.4-.4-5.6-4-7.4v8.3z"/></svg></button>' +
    smenu +
    '</div>' +
    '<div class="grid" hidden>' +
    gridHTML(ns) +
    '</div></figure>'
  );
}

export interface KeySpotPos {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

export interface KeyedImgGroup {
  groupIdx: number;
  notes: KeyList | null;
  err: string;
  empty: boolean;
  spots: Array<KeySpotPos | null>;
}

const DEFAULT_IMG_KEY_SIZE = 100;

interface ParsedImg {
  n: number;
  u: string;
  resolvedSrc: string;
  cap: string;
  altText: string;
  al: string;
  fl: boolean;
  wCss: string;
  keySize: number;
  dataS: string;
  groups: KeyedImgGroup[];
}

function parsePosSection(val: string, len: number): Array<KeySpotPos | null> {
  const spots: Array<KeySpotPos | null> = new Array(len).fill(null);
  if (!val || !len) return spots;
  val
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((tok) => {
      const m = tok.match(
        /^(\d+)@(-?\d+(?:\.\d+)?)%?\s+(-?\d+(?:\.\d+)?)%?(?:\s+(-?\d+(?:\.\d+)?)%?\s+(-?\d+(?:\.\d+)?)%?)?$/
      );
      if (!m) return;
      const idx = +m[1] - 1;
      if (idx < 0 || idx >= len) return;
      const clampPct = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
      const pos: KeySpotPos = { x: clampPct(+m[2]), y: clampPct(+m[3]) };
      if (m[4] !== undefined && m[5] !== undefined) {
        pos.w = Math.max(2, Math.min(100, Math.round(+m[4] * 10) / 10));
        pos.h = Math.max(2, Math.min(100, Math.round(+m[5] * 10) / 10));
      }
      spots[idx] = pos;
    });
  return spots;
}

function soundLabel(id: string): string {
  const found = SOUND_LIST.find((x) => x[0] === id);
  return found ? found[1] : id;
}

function isKeyGroupStart(s: string): RegExpMatchArray | null {
  if (/^key[\s-]*size(?:\s*:|\s+|$)/i.test(s)) return null;
  return s.match(/^(keys?|k)(?:\s*:\s*|\s+|$)([\s\S]*)$/i);
}

function parseImg(raw: string, n: number, imgs: Record<string, string>): ParsedImg {
  const secs = raw
    .replace(/^\s*:/, '')
    .split(/;|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  let u = '';
  let cap = '';
  let alt = '';
  let w = '';
  let al = '';
  let ksRaw = '';
  const drafts: Array<{ kbSecs: string[]; posSec: string; emptyBody: boolean }> = [];

  secs.forEach((s) => {
    const imgProp = s.match(/^(caption|alt|width|align|key[\s-]*size)(?:\s*:\s*|\s+|$)(.*)$/i);
    if (imgProp) {
      const k = imgProp[1].toLowerCase().replace(/[\s-]+/g, '');
      if (k === 'caption') cap = imgProp[2].trim();
      else if (k === 'alt') alt = imgProp[2].trim();
      else if (k === 'align') al = imgProp[2].trim().toLowerCase();
      else if (k === 'keysize') ksRaw = imgProp[2].trim();
      else w = imgProp[2].trim();
      return;
    }
    const km = isKeyGroupStart(s);
    if (km) {
      let body = km[2].trim();
      const sm = body.match(/^(?:steps?|s)(?:\s*:\s*|\s+|$)(.*)$/i);
      if (sm) body = sm[1].trim();
      drafts.push({ kbSecs: [s], posSec: '', emptyBody: !body });
      return;
    }
    if (drafts.length > 0) {
      const cur = drafts[drafts.length - 1];
      const pm = s.match(/^pos(?:\s*:\s*|\s+|$)(.*)$/i);
      if (pm) {
        cur.posSec = pm[1].trim();
        return;
      }
      if (
        /^hide\s+cents?$/i.test(s) ||
        /^show\s+cents?$/i.test(s) ||
        /^(tonic|sound|labels?|steps?|s)(?:\s*:\s*|\s+|$)/i.test(s)
      ) {
        cur.kbSecs.push(s);
        return;
      }
    }
    if (!u) {
      u = s;
    } else {
      throw new Error('Don’t understand “' + s + '”');
    }
  });
  if (!u) throw new Error('No image given');
  if (al && !['left', 'right', 'center', 'none'].includes(al)) {
    throw new Error('align must be left, right, center, or none');
  }
  if (al === 'none') al = '';
  const fl = al === 'left' || al === 'right';
  if (fl && !w) w = '40%';
  const emb = imgs[u] || BUNDLED_IMGS[u];
  if (!emb && u.includes(':') && !/^https?:\/\//i.test(u)) {
    throw new Error('An image address must start with http:// or https://');
  }
  let wCss = '';
  if (w) {
    if (!/^\d+(\.\d+)?(%|px)?$/.test(w)) throw new Error('Can’t read width “' + w + '”');
    wCss = /\D$/.test(w) ? w : w + 'px';
  }
  let keySize = DEFAULT_IMG_KEY_SIZE;
  if (ksRaw) {
    const km = ksRaw.match(/^(\d+(?:\.\d+)?)%?$/);
    if (!km) throw new Error('Can’t read key size “' + ksRaw + '”');
    keySize = Math.max(20, Math.min(300, Math.round(+km[1])));
  }

  const groups: KeyedImgGroup[] = drafts.map((d, groupIdx) => {
    if (d.emptyBody) {
      return { groupIdx, notes: null, err: '', empty: true, spots: [] };
    }
    try {
      const notes = parseKeys(d.kbSecs.join('\n'));
      const spots = parsePosSection(d.posSec, notes.length);
      return { groupIdx, notes, err: '', empty: false, spots };
    } catch (e) {
      return {
        groupIdx,
        notes: null,
        err: e instanceof Error ? e.message : String(e),
        empty: false,
        spots: [],
      };
    }
  });

  return {
    n,
    u,
    resolvedSrc: emb || u,
    cap,
    altText: alt || cap,
    al,
    fl,
    wCss,
    keySize,
    dataS: u.length > 80 ? u.slice(0, 80) + '…' : u,
    groups,
  };
}

function buildKeyedParts(p: ParsedImg): {
  isKeyed: boolean;
  freqs: number[];
  spotsHtml: string;
  traysHtml: string;
} {
  if (!p.groups.length) {
    return { isKeyed: false, freqs: [], spotsHtml: '', traysHtml: '' };
  }
  const freqs: number[] = [];
  let flatIdx = 0;
  let spotsHtml = '';
  const trayBlocks: string[] = [];
  const multi = p.groups.length > 1;

  p.groups.forEach((g) => {
    const headHtml = multi
      ? '<div class="im-tray-head">Keyboard ' +
        (g.groupIdx + 1) +
        (g.notes?.sound ? ' · ' + esc(soundLabel(g.notes.sound)) : '') +
        '</div>'
      : '';
    if (g.empty) {
      trayBlocks.push(
        '<div class="im-tray" data-g="' +
          g.groupIdx +
          '">' +
          headHtml +
          '<div class="im-kempty">Type intervals after <code>keys:</code> in the editor, then drag keys onto the image.</div></div>'
      );
      return;
    }
    if (g.err || !g.notes) {
      trayBlocks.push(
        '<div class="im-tray" data-g="' +
          g.groupIdx +
          '">' +
          headHtml +
          '<div class="im-kerr">' +
          esc(g.err || 'Keyboard not drawn') +
          '</div></div>'
      );
      return;
    }
    const sndAttr = g.notes.sound ? ' data-sound="' + esc(g.notes.sound) + '"' : '';
    let trayKeysHtml = '';
    let unplacedCount = 0;
    g.notes.forEach((n, keyIdx) => {
      const myIdx = flatIdx++;
      freqs.push(n.f!);
      const sqInner = n.kl !== undefined ? face(fracOf(n.kl) || { c: n.kl }) : face(n.d);
      const sqHtml = '<span class="sq">' + sqInner + '</span>';
      const spot = g.spots[keyIdx];
      if (spot) {
        spotsHtml +=
          '<button type="button" class="im-spot" data-i="' +
          myIdx +
          '" data-g="' +
          g.groupIdx +
          '" data-k="' +
          keyIdx +
          '" data-hz="' +
          n.f +
          '"' +
          sndAttr +
          ' style="left:' +
          spot.x +
          '%;top:' +
          spot.y +
          '%">' +
          sqHtml +
          '</button>';
      } else {
        unplacedCount++;
        trayKeysHtml +=
          '<button type="button" class="k" data-i="' +
          myIdx +
          '" data-g="' +
          g.groupIdx +
          '" data-k="' +
          keyIdx +
          '" data-hz="' +
          n.f +
          '"' +
          sndAttr +
          '>' +
          sqHtml +
          '</button>';
      }
    });
    if (unplacedCount) {
      trayBlocks.push(
        '<div class="im-tray" data-g="' +
          g.groupIdx +
          '">' +
          headHtml +
          '<div class="keys">' +
          trayKeysHtml +
          '</div></div>'
      );
    }
  });

  return {
    isKeyed: true,
    freqs,
    spotsHtml,
    traysHtml: trayBlocks.length ? '<div class="im-trays">' + trayBlocks.join('') + '</div>' : '',
  };
}

function imgHTMLFromParsed(p: ParsedImg): string {
  const figSt = p.fl && p.wCss ? ' style="width:' + p.wCss + '"' : '';
  const parts = buildKeyedParts(p);
  const stageStyleParts: string[] = [];
  if (!p.fl && p.wCss) stageStyleParts.push('width:' + p.wCss);
  if (parts.isKeyed && p.keySize !== DEFAULT_IMG_KEY_SIZE) {
    stageStyleParts.push('--im-ksize:' + p.keySize / 100);
  }
  const stageSt = stageStyleParts.length ? ' style="' + stageStyleParts.join(';') + '"' : '';
  const imgSt = !p.fl && p.wCss ? ' style="width:100%"' : '';
  const fAttr = parts.freqs.length ? ' data-f="' + esc(JSON.stringify(parts.freqs)) + '"' : '';
  const keyedAttr = parts.isKeyed ? ' data-keyed="1"' : '';
  const kSizeAttr = parts.isKeyed && p.keySize !== DEFAULT_IMG_KEY_SIZE ? ' data-ksize="' + p.keySize + '"' : '';
  return (
    '<figure class="im' +
    (p.al ? ' al-' + p.al : '') +
    '" data-n="' +
    p.n +
    '"' +
    keyedAttr +
    kSizeAttr +
    fAttr +
    figSt +
    '><div class="im-stage"' +
    stageSt +
    '><img src="' +
    esc(p.resolvedSrc) +
    '" alt="' +
    esc(p.altText) +
    '" data-s="' +
    esc(p.dataS) +
    '"' +
    imgSt +
    ' onerror="this.replaceWith(Object.assign(document.createElement(\'p\'),{className:\'err\',textContent:\'Could not load image: \'+this.dataset.s}))">' +
    (parts.isKeyed ? '<div class="im-spots">' + parts.spotsHtml + '</div>' : '') +
    '</div>' +
    (parts.isKeyed && parts.traysHtml ? parts.traysHtml : '') +
    (p.cap ? '<figcaption>' + fmt(p.cap) + '</figcaption>' : '') +
    '</figure>'
  );
}

function imgHTML(raw: string, n: number, imgs: Record<string, string>): string {
  return imgHTMLFromParsed(parseImg(raw, n, imgs));
}

function transformImageBlock(
  src: string,
  targetImgN: number,
  fn: (body: string) => { body: string; cursorDelta?: number }
): { nextSrc: string; cursorPos: number | null } {
  let i = 0;
  let cursorPos: number | null = null;
  const nextSrc = src.replace(
    new RegExp(IMAGE_BLOCK_RE.source, 'gi'),
    (all, body: string, offset: number, full: string) => {
    if (full[offset + all.length] === '(' && /^\([^)\n]+\)/.test(full.slice(offset + all.length))) return all;
    if (body && !/^[:\s]/.test(body)) return all;
    if (i++ !== targetImgN) return all;
    const res = fn(body);
    if (res.cursorDelta !== undefined) {
      cursorPos = offset + '[image'.length + res.cursorDelta;
    }
    return '[image' + res.body + ']';
  });
  return { nextSrc, cursorPos };
}

export function appendKeyGroupToImageBlock(
  src: string,
  targetImgN: number
): { nextSrc: string; cursorPos: number | null } {
  return transformImageBlock(src, targetImgN, (body) => {
    const trimmed = body.replace(/[ \t\n]+$/, '');
    const parts = trimmed.split(/(;|\n)/);
    let groupCount = 0;
    for (let idx = 0; idx < parts.length; idx += 2) {
      const cleaned = (idx === 0 ? parts[idx].replace(/^\s*:/, '') : parts[idx]).trim();
      if (cleaned && isKeyGroupStart(cleaned)) groupCount++;
    }
    if (groupCount >= 1) {
      for (let idx = parts.length - 1; idx >= 0; idx -= 2) {
        if (/^pos(?:\s*:\s*|\s+|$)/i.test(parts[idx].trim())) {
          let prev = idx - 1;
          while (
            prev >= 2 &&
            parts[prev] === '\n' &&
            parts[prev - 1].trim() === '' &&
            parts[prev - 2] === '\n'
          ) {
            parts.splice(prev - 2, 2);
            idx -= 2;
            prev -= 2;
          }
        }
      }
    }
    const nextBody = parts.join('').replace(/[ \t\n]+$/, '') + '\n\nkeys: ';
    return { body: nextBody, cursorDelta: nextBody.length };
  });
}

export function updateKeySpotInImageBlock(
  src: string,
  targetImgN: number,
  groupIdx: number,
  keyIdx: number,
  spot: KeySpotPos | null
): string {
  return transformImageBlock(src, targetImgN, (body) => {
    const parts = body.split(/(;|\n)/);
    let totalGroups = 0;
    let gCount = -1;
    let startSec = -1;
    let endSec = parts.length;
    for (let idx = 0; idx < parts.length; idx += 2) {
      const cleaned = (idx === 0 ? parts[idx].replace(/^\s*:/, '') : parts[idx]).trim();
      if (!cleaned) continue;
      if (isKeyGroupStart(cleaned)) {
        totalGroups++;
        gCount++;
        if (gCount === groupIdx) {
          startSec = idx;
        } else if (gCount === groupIdx + 1) {
          endSec = idx;
        }
      }
    }
    if (startSec < 0) return { body };

    let posSecIdx = -1;
    let lastNonEmptySec = startSec;
    const spotsMap = new Map<number, KeySpotPos>();

    for (let idx = startSec; idx < endSec; idx += 2) {
      const cleaned = parts[idx].trim();
      if (!cleaned) continue;
      lastNonEmptySec = idx;
      const pm = cleaned.match(/^pos(?:\s*:\s*|\s+|$)(.*)$/i);
      if (pm) {
        posSecIdx = idx;
        pm[1]
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
          .forEach((tok) => {
            const tm = tok.match(
              /^(\d+)@(-?\d+(?:\.\d+)?)%?\s+(-?\d+(?:\.\d+)?)%?(?:\s+(-?\d+(?:\.\d+)?)%?\s+(-?\d+(?:\.\d+)?)%?)?$/
            );
            if (!tm) return;
            const k = +tm[1] - 1;
            if (k < 0) return;
            const p: KeySpotPos = { x: +tm[2], y: +tm[3] };
            if (tm[4] !== undefined && tm[5] !== undefined) {
              p.w = +tm[4];
              p.h = +tm[5];
            }
            spotsMap.set(k, p);
          });
      }
    }

    const fmtPct = (v: number) => String(Math.round(Math.max(0, Math.min(100, v)) * 10) / 10);
    if (spot === null) {
      spotsMap.delete(keyIdx);
    } else {
      const existing = spotsMap.get(keyIdx);
      const nextSpot: KeySpotPos = { x: Math.round(Math.max(0, Math.min(100, spot.x)) * 10) / 10, y: Math.round(Math.max(0, Math.min(100, spot.y)) * 10) / 10 };
      if (spot.w !== undefined && spot.h !== undefined) {
        nextSpot.w = spot.w;
        nextSpot.h = spot.h;
      } else if (existing?.w !== undefined && existing?.h !== undefined) {
        nextSpot.w = existing.w;
        nextSpot.h = existing.h;
      }
      spotsMap.set(keyIdx, nextSpot);
    }

    const serialized = [...spotsMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(
        ([k, p]) =>
          `${k + 1}@${fmtPct(p.x)}% ${fmtPct(p.y)}%` +
          (p.w !== undefined && p.h !== undefined ? ` ${fmtPct(p.w)}% ${fmtPct(p.h)}%` : '')
      )
      .join(', ');

    if (!serialized) {
      if (posSecIdx >= 0) {
        if (
          posSecIdx >= 3 &&
          parts[posSecIdx - 1] === '\n' &&
          parts[posSecIdx - 2].trim() === '' &&
          parts[posSecIdx - 3] === '\n'
        ) {
          parts.splice(posSecIdx - 3, 4);
        } else if (posSecIdx > 0) {
          parts.splice(posSecIdx - 1, 2);
        } else {
          parts.splice(0, Math.min(2, parts.length));
        }
      }
    } else {
      const line = 'pos: ' + serialized;
      if (posSecIdx >= 0) {
        parts[posSecIdx] = line;
      } else {
        parts[lastNonEmptySec] = parts[lastNonEmptySec].replace(/[ \t]+$/, '');
        parts.splice(lastNonEmptySec + 1, 0, totalGroups > 1 ? '\n' : '\n\n', line);
      }
    }

    return { body: parts.join('') };
  }).nextSrc;
}

function fmtInline(s: string): string {
  return accw(
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<u>$1</u>')
      .replace(/\*([^\s*](?:.*?[^\s*])?)\*/g, '<em>$1</em>')
  );
}

function renderAnchor(label: string, rawUrl: string): string | null {
  const safe = safeHref(rawUrl);
  if (!safe) return null;
  const attrs = safe.external ? ' target="_blank" rel="noopener noreferrer"' : '';
  return '<a href="' + esc(safe.href) + '"' + attrs + '>' + fmtInline(label) + '</a>';
}

function fmt(s: string): string {
  const tokens: string[] = [];
  const clean = s.replace(/\u0000/g, '');
  const withMdLinks = clean.replace(
    /\[([^\]\n]+)\]\(\s*([^\s()<>]+(?:\([^\s()<>]*\)[^\s()<>]*)*)\s*\)/g,
    (full, label: string, url: string) => {
      const html = renderAnchor(label, url);
      if (!html) return full;
      const idx = tokens.push(html) - 1;
      return '\u0000L' + idx + '\u0000';
    }
  );
  const withAutoLinks = withMdLinks.replace(
    /\bhttps?:\/\/(?:[^\s<>()]+|\([^\s<>()]*\))+/gi,
    (raw) => {
      const trailingMatch = raw.match(/^(.*?)([.,;:!?]+)$/);
      const url = trailingMatch ? trailingMatch[1] : raw;
      const trailing = trailingMatch ? trailingMatch[2] : '';
      const html = renderAnchor(url, url);
      if (!html) return raw;
      const idx = tokens.push(html) - 1;
      return '\u0000L' + idx + '\u0000' + trailing;
    }
  );
  return fmtInline(withAutoLinks).replace(/\u0000L(\d+)\u0000/g, (_, i) => tokens[+i] || '');
}

interface CachedTxtBlock {
  tag: string;
  inner: string;
  html: string;
}

function paraBlock(p: string): CachedTxtBlock {
  const m = p.match(/^(#{1,2})\s+(.*)$/);
  if (m) {
    const tag = 'H' + m[1].length;
    const inner = fmt(m[2]);
    return { tag, inner, html: '<h' + m[1].length + '>' + inner + '</h' + m[1].length + '>' };
  }
  const lines = p.split('\n');
  if (lines.every((l) => /^\s*>/.test(l))) {
    const inner = '<p>' + fmt(lines.map((l) => l.replace(/^\s*>\s?/, '').trim()).join(' ')) + '</p>';
    return { tag: 'BLOCKQUOTE', inner, html: '<blockquote>' + inner + '</blockquote>' };
  }
  const bm = /^\s*[-*•]\s+(.*)$/;
  const nm = /^\s*\d+[.)]\s+(.*)$/;
  const kind = bm.test(lines[0]) ? 'ul' : nm.test(lines[0]) ? 'ol' : null;
  if (kind) {
    const items: string[] = [];
    lines.forEach((l) => {
      const x = l.match(bm) || l.match(nm);
      if (x) items.push(x[1]);
      else if (items.length) items[items.length - 1] += ' ' + l.trim();
    });
    const inner = items.map((i) => '<li>' + fmt(i) + '</li>').join('');
    return { tag: kind.toUpperCase(), inner, html: '<' + kind + '>' + inner + '</' + kind + '>' };
  }
  const inner = fmt(p).replace(/\n/g, ' ');
  return { tag: 'P', inner, html: '<p>' + inner + '</p>' };
}

const para = (t: string): string =>
  t
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => paraBlock(p).html)
    .join('');

const MD_LINK_RE_SRC = '\\[[^\\]\\n]+\\]\\(\\s*[^\\s()<>]+(?:\\([^\\s()<>]*\\)[^\\s()<>]*)*\\s*\\)';
const BLOCK_BODY_SRC = '(?:' + MD_LINK_RE_SRC + '|[^\\]])*';
export const IMAGE_BLOCK_RE = new RegExp('\\[image\\b(' + BLOCK_BODY_SRC + ')\\]', 'gi');
const BLOCK_RE = new RegExp(
  '\\[\\s*(keys?|k|image|caption|labels?|tonic|sound)\\b(' + BLOCK_BODY_SRC + ')\\]',
  'gi'
);

export function renderArticle(src: string, imgs: Record<string, string> = {}): string {
  const re = new RegExp(BLOCK_RE.source, 'gi');
  let last = 0;
  let html = '';
  let m: RegExpExecArray | null;
  let imgN = 0;
  while ((m = re.exec(src))) {
    if (src[re.lastIndex] === '(' && /^\([^)\n]+\)/.test(src.slice(re.lastIndex))) continue;
    if (m[2] && !/^[:\s]/.test(m[2])) continue;
    const lead = /^(keys?|k|image)$/.test(m[1].toLowerCase());
    if (!lead && !/(^|[;\n])\s*(keys?|k)(?:\s*:|\s+)/i.test(m[2])) continue;
    html += para(src.slice(last, m.index));
    try {
      html +=
        m[1].toLowerCase() === 'image'
          ? imgHTML(m[2], imgN++, imgs)
          : kbHTML(parseKeys(lead ? m[2] : m[1] + m[2]));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      html +=
        '<p class="err">' +
        (m[1].toLowerCase() === 'image' ? 'Image not shown: ' : 'Keyboard not drawn: ') +
        esc(msg) +
        '</p>';
    }
    last = re.lastIndex;
  }
  return html + para(src.slice(last));
}

interface BlockSpec {
  kind: 'txt' | 'kb' | 'img';
  key: string;
  raw: string;
  srcStart: number;
  srcEnd: number;
  cachedTxt?: CachedTxtBlock;
  kbHtml?: string;
  parsedImg?: ParsedImg;
  imgErrHtml?: string;
}

interface TrackedNode {
  el: Element;
  kind: 'txt' | 'kb' | 'img';
  key: string;
  raw: string;
  srcStart: number;
  srcEnd: number;
  resolvedSrc?: string;
  imgErr?: boolean;
  imgN?: number;
}

interface ArticlePatchState {
  nodes: TrackedNode[];
  txtCache: Map<string, CachedTxtBlock>;
  kbCache: Map<string, string>;
}

const patchStates = new WeakMap<HTMLElement, ArticlePatchState>();

function createElementFromHTML(html: string): Element {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content.firstElementChild!;
}

function patchImgFigure(fig: HTMLElement, p: ParsedImg): void {
  const editing = fig.classList.contains('im-editing');
  const cls = 'im' + (p.al ? ' al-' + p.al : '') + (editing ? ' im-editing' : '');
  if (fig.className !== cls) fig.className = cls;
  const nStr = String(p.n);
  if (fig.dataset.n !== nStr) fig.dataset.n = nStr;
  const figW = p.fl && p.wCss ? p.wCss : '';
  if (fig.style.width !== figW) fig.style.width = figW;

  const parts = buildKeyedParts(p);
  if (parts.isKeyed) fig.dataset.keyed = '1';
  else delete fig.dataset.keyed;

  if (parts.isKeyed && p.keySize !== DEFAULT_IMG_KEY_SIZE) fig.dataset.ksize = String(p.keySize);
  else delete fig.dataset.ksize;

  const fJson = parts.freqs.length ? JSON.stringify(parts.freqs) : '';
  if (fJson) fig.dataset.f = fJson;
  else delete fig.dataset.f;

  const stage = fig.querySelector('.im-stage') as HTMLElement | null;
  const img = fig.querySelector('img');
  if (stage) {
    const stageW = !p.fl && p.wCss ? p.wCss : '';
    if (stage.style.width !== stageW) stage.style.width = stageW;
    if (parts.isKeyed && p.keySize !== DEFAULT_IMG_KEY_SIZE) {
      stage.style.setProperty('--im-ksize', String(p.keySize / 100));
    } else {
      stage.style.removeProperty('--im-ksize');
    }
    if (img) {
      if (img.alt !== p.altText) img.alt = p.altText;
      if (img.dataset.s !== p.dataS) img.dataset.s = p.dataS;
      const imgW = !p.fl && p.wCss ? '100%' : '';
      if (img.style.width !== imgW) img.style.width = imgW;
    }
    let spotsEl = stage.querySelector('.im-spots') as HTMLElement | null;
    if (parts.isKeyed) {
      if (!spotsEl) {
        spotsEl = document.createElement('div');
        spotsEl.className = 'im-spots';
        stage.appendChild(spotsEl);
      }
      if (spotsEl.innerHTML !== parts.spotsHtml) spotsEl.innerHTML = parts.spotsHtml;
    } else if (spotsEl) {
      spotsEl.remove();
    }
  } else if (img) {
    if (img.alt !== p.altText) img.alt = p.altText;
    if (img.dataset.s !== p.dataS) img.dataset.s = p.dataS;
    const imgW = !p.fl && p.wCss ? p.wCss : '';
    if (img.style.width !== imgW) img.style.width = imgW;
  }

  let fc = fig.querySelector('figcaption');
  let traysEl = fig.querySelector('.im-trays') as HTMLElement | null;
  if (parts.isKeyed && parts.traysHtml) {
    const tpl = document.createElement('template');
    tpl.innerHTML = parts.traysHtml;
    const newTrays = tpl.content.firstElementChild as HTMLElement;
    if (!traysEl) {
      fig.insertBefore(newTrays, fc || null);
    } else if (traysEl.innerHTML !== newTrays.innerHTML) {
      traysEl.innerHTML = newTrays.innerHTML;
    }
  } else if (traysEl) {
    traysEl.remove();
  }

  if (p.cap) {
    const capHtml = fmt(p.cap);
    if (!fc) {
      fc = document.createElement('figcaption');
      fig.appendChild(fc);
    }
    if (fc.innerHTML !== capHtml) fc.innerHTML = capHtml;
  } else if (fc) {
    fc.remove();
  }
}

function specHTML(spec: BlockSpec): string {
  if (spec.kind === 'txt') return spec.cachedTxt!.html;
  if (spec.kind === 'kb') return spec.kbHtml!;
  return spec.imgErrHtml ?? imgHTMLFromParsed(spec.parsedImg!);
}

function trackedFromSpec(el: Element, spec: BlockSpec): TrackedNode {
  if (spec.kind === 'img') {
    return {
      el,
      kind: 'img',
      key: spec.key,
      raw: spec.raw,
      srcStart: spec.srcStart,
      srcEnd: spec.srcEnd,
      resolvedSrc: spec.parsedImg?.resolvedSrc,
      imgErr: spec.imgErrHtml !== undefined,
      imgN: spec.parsedImg?.n,
    };
  }
  return {
    el,
    kind: spec.kind,
    key: spec.key,
    raw: spec.raw,
    srcStart: spec.srcStart,
    srcEnd: spec.srcEnd,
  };
}

export function patchArticle(outEl: HTMLElement, src: string, imgs: Record<string, string> = {}): void {
  let state = patchStates.get(outEl);
  if (!state) {
    state = { nodes: [], txtCache: new Map(), kbCache: new Map() };
    patchStates.set(outEl, state);
  }

  const nextTxtCache = new Map<string, CachedTxtBlock>();
  const nextKbCache = new Map<string, string>();
  const occ = new Map<string, number>();
  const specs: BlockSpec[] = [];

  const nextKey = (base: string): string => {
    const n = occ.get(base) || 0;
    occ.set(base, n + 1);
    return base + '#' + n;
  };

  const pushParaBlocks = (slice: string, baseOffset: number) => {
    if (!slice) return;
    const sepRe = /\n\s*\n/g;
    let pos = 0;
    let sepMatch: RegExpExecArray | null;
    const emitPart = (rawStart: number, rawEnd: number) => {
      const rawPart = slice.slice(rawStart, rawEnd);
      const leadWs = rawPart.length - rawPart.trimStart().length;
      const trailWs = rawPart.length - rawPart.trimEnd().length;
      const p = rawPart.trim();
      if (!p) return;
      const srcStart = baseOffset + rawStart + leadWs;
      const srcEnd = baseOffset + rawEnd - trailWs;
      let cached = nextTxtCache.get(p) || state!.txtCache.get(p);
      if (!cached) cached = paraBlock(p);
      nextTxtCache.set(p, cached);
      specs.push({
        kind: 'txt',
        key: nextKey('txt:' + p),
        raw: p,
        srcStart,
        srcEnd,
        cachedTxt: cached,
      });
    };
    while ((sepMatch = sepRe.exec(slice))) {
      emitPart(pos, sepMatch.index);
      pos = sepMatch.index + sepMatch[0].length;
    }
    emitPart(pos, slice.length);
  };

  const re = new RegExp(BLOCK_RE.source, 'gi');
  let last = 0;
  let m: RegExpExecArray | null;
  let imgN = 0;
  while ((m = re.exec(src))) {
    if (src[re.lastIndex] === '(' && /^\([^)\n]+\)/.test(src.slice(re.lastIndex))) continue;
    if (m[2] && !/^[:\s]/.test(m[2])) continue;
    const lead = /^(keys?|k|image)$/.test(m[1].toLowerCase());
    if (!lead && !/(^|[;\n])\s*(keys?|k)(?:\s*:|\s+)/i.test(m[2])) continue;

    pushParaBlocks(src.slice(last, m.index), last);
    const raw = m[0];
    const srcStart = m.index;
    const srcEnd = re.lastIndex;
    if (m[1].toLowerCase() === 'image') {
      const n = imgN++;
      try {
        const parsedImg = parseImg(m[2], n, imgs);
        specs.push({
          kind: 'img',
          key: nextKey('img:' + parsedImg.u),
          raw,
          srcStart,
          srcEnd,
          parsedImg,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        specs.push({
          kind: 'img',
          key: nextKey('imgerr:' + raw),
          raw,
          srcStart,
          srcEnd,
          imgErrHtml: '<p class="err">Image not shown: ' + esc(msg) + '</p>',
        });
      }
    } else {
      let kbHtml = nextKbCache.get(raw) || state.kbCache.get(raw);
      if (!kbHtml) {
        try {
          kbHtml = kbHTML(parseKeys(lead ? m[2] : m[1] + m[2]));
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          kbHtml = '<p class="err">Keyboard not drawn: ' + esc(msg) + '</p>';
        }
      }
      nextKbCache.set(raw, kbHtml);
      specs.push({
        kind: 'kb',
        key: nextKey('kb:' + raw),
        raw,
        srcStart,
        srcEnd,
        kbHtml,
      });
    }
    last = re.lastIndex;
  }
  pushParaBlocks(src.slice(last), last);

  state.txtCache = nextTxtCache;
  state.kbCache = nextKbCache;

  if (specs.length === 0) {
    outEl.textContent = '';
    state.nodes = [];
    return;
  }

  const prevNodes = state.nodes;
  const domValid =
    prevNodes.length > 0 &&
    outEl.children.length === prevNodes.length &&
    prevNodes.every((n, i) => outEl.children[i] === n.el);

  if (!domValid) {
    outEl.innerHTML = specs.map(specHTML).join('');
    if (outEl.children.length === specs.length) {
      state.nodes = specs.map((spec, i) => trackedFromSpec(outEl.children[i], spec));
    } else {
      state.nodes = [];
    }
    return;
  }

  const syncMatched = (oldNode: TrackedNode, spec: BlockSpec): TrackedNode => {
    oldNode.srcStart = spec.srcStart;
    oldNode.srcEnd = spec.srcEnd;
    if (spec.kind !== 'img') return oldNode;
    if (
      !oldNode.imgErr &&
      spec.imgErrHtml === undefined &&
      oldNode.resolvedSrc === spec.parsedImg!.resolvedSrc
    ) {
      if (oldNode.raw !== spec.raw || oldNode.imgN !== spec.parsedImg!.n) {
        patchImgFigure(oldNode.el as HTMLElement, spec.parsedImg!);
        oldNode.raw = spec.raw;
        oldNode.imgN = spec.parsedImg!.n;
      }
      return oldNode;
    }
    if (oldNode.imgErr && spec.imgErrHtml !== undefined && oldNode.raw === spec.raw) {
      return oldNode;
    }
    const newEl = createElementFromHTML(specHTML(spec));
    outEl.replaceChild(newEl, oldNode.el);
    return trackedFromSpec(newEl, spec);
  };

  let head = 0;
  while (head < prevNodes.length && head < specs.length && prevNodes[head].key === specs[head].key) {
    prevNodes[head] = syncMatched(prevNodes[head], specs[head]);
    head++;
  }

  let tailOld = prevNodes.length - 1;
  let tailNew = specs.length - 1;
  while (tailOld >= head && tailNew >= head && prevNodes[tailOld].key === specs[tailNew].key) {
    prevNodes[tailOld] = syncMatched(prevNodes[tailOld], specs[tailNew]);
    tailOld--;
    tailNew--;
  }

  const nextNodes: TrackedNode[] = new Array(specs.length);
  for (let i = 0; i < head; i++) nextNodes[i] = prevNodes[i];
  for (let i = tailNew + 1, j = tailOld + 1; i < specs.length; i++, j++) nextNodes[i] = prevNodes[j];

  if (head <= tailNew || head <= tailOld) {
    const middleByKey = new Map<string, TrackedNode>();
    for (let i = head; i <= tailOld; i++) {
      middleByKey.set(prevNodes[i].key, prevNodes[i]);
    }

    const reused = new Set<TrackedNode>();
    const middleResolved: Array<TrackedNode | null> = new Array(tailNew - head + 1).fill(null);

    for (let j = head; j <= tailNew; j++) {
      const hit = middleByKey.get(specs[j].key);
      if (hit) {
        reused.add(hit);
        middleResolved[j - head] = syncMatched(hit, specs[j]);
      }
    }

    const spareTxt: TrackedNode[] = [];
    for (let i = head; i <= tailOld; i++) {
      const n = prevNodes[i];
      if (!reused.has(n) && n.kind === 'txt') spareTxt.push(n);
    }

    for (let j = head; j <= tailNew; j++) {
      if (middleResolved[j - head]) continue;
      const spec = specs[j];
      if (spec.kind === 'txt') {
        const spareIdx = spareTxt.findIndex((n) => n.el.tagName === spec.cachedTxt!.tag);
        if (spareIdx >= 0) {
          const spare = spareTxt.splice(spareIdx, 1)[0];
          reused.add(spare);
          if (spare.el.innerHTML !== spec.cachedTxt!.inner) {
            spare.el.innerHTML = spec.cachedTxt!.inner;
          }
          spare.key = spec.key;
          spare.raw = spec.raw;
          spare.srcStart = spec.srcStart;
          spare.srcEnd = spec.srcEnd;
          middleResolved[j - head] = spare;
          continue;
        }
      }
      const newEl = createElementFromHTML(specHTML(spec));
      middleResolved[j - head] = trackedFromSpec(newEl, spec);
    }

    for (let i = head; i <= tailOld; i++) {
      if (!reused.has(prevNodes[i])) {
        prevNodes[i].el.remove();
      }
    }

    let cursor: Element | null = tailOld + 1 < prevNodes.length ? prevNodes[tailOld + 1].el : null;
    for (let k = middleResolved.length - 1; k >= 0; k--) {
      const node = middleResolved[k]!;
      if (node.el.parentNode !== outEl || node.el.nextElementSibling !== cursor) {
        outEl.insertBefore(node.el, cursor);
      }
      cursor = node.el;
      nextNodes[head + k] = node;
    }
  }

  state.nodes = nextNodes;
}

export interface RenderedBlockRange {
  el: Element;
  srcStart: number;
  srcEnd: number;
}

export function getBlockRanges(outEl: HTMLElement): RenderedBlockRange[] {
  const state = patchStates.get(outEl);
  if (!state) return [];
  return state.nodes.map((n) => ({ el: n.el, srcStart: n.srcStart, srcEnd: n.srcEnd }));
}

