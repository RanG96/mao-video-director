import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

// ── 9:16 竖屏基础画布与抖音安全区常量 ─────────────────────────────
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const SAFE = {
  left: 60,
  right: 930,        // 避开抖音右侧点赞/评论/收藏栏 (x > 940)
  width: 870,
  topAnchorY: 160,   // 顶栏锚点带 y: 160-310
  stageY: 340,       // 中央母题舞台 y: 340-1220
  stageH: 880,
  capY: 1315,        // 中下字幕带 y: 1260-1500（避开 y > 1540 底部文案栏）
} as const;

export const PAPER_HI = '#F5EFE0';

// ── 三套锁定色板：宣纸版画 / 玄墨余烬 / 瑞士冷白 ──────────────────────
export const PAPER_THEME = {
  bg: '#ECE3CF',
  bg2: '#E2D7BE',
  ink: '#221D18',
  ink2: '#4A4239',
  mute: '#7A6F60',
  red: '#B3301D',
  gold: '#9A7536',
} as const;

export const DARK_THEME = {
  bg: '#131110',
  bg2: '#1E1A18',
  ink: '#F4EDE0',
  ink2: '#C7BEB0',
  mute: '#8B8175',
  red: '#FF6B3D',
  quote: '#FFBF8A',
} as const;

export const SWISS_THEME = {
  bg: '#F7F5F0',
  bg2: '#ECE8DF',
  ink: '#141414',
  ink2: '#404040',
  mute: '#A8A29E',
  red: '#C8281E',
  gold: '#85652B',
} as const;

// ── 汇文明朝体缺字与字重补丁（禁止对 Huiwen-mincho 加 bold） ──────────
const HW_FIX_CHARS = '让认论绳内蒋贰别匀钟离讲继真铁虚页题每骗→';
if (typeof document !== 'undefined' && !document.getElementById('hwfix')) {
  const st = document.createElement('style');
  st.id = 'hwfix';
  const range = Array.from(HW_FIX_CHARS)
    .map((c) => 'U+' + c.codePointAt(0)!.toString(16).toUpperCase())
    .join(',');
  st.textContent = `@font-face{font-family:"HWfix";src:local("STSongti-SC-Regular"),local("Songti SC Regular"),local("STSong");unicode-range:${range};}`;
  document.head.appendChild(st);
}

export const F = {
  ming: '"HWfix", "Huiwen-mincho", "汇文明朝体", "Songti SC", serif',
  song: '"Songti SC", "STSong", serif',
  kai: '"Kaiti SC", "STKaiti", serif',
  hei: '"PingFang SC", "Heiti SC", sans-serif',
} as const;

// ── 缓动与插值原语 ───────────────────────────────────────────────
export const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  io: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
};

export const s = (sec: number) => Math.round(sec * FPS);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, startFrame: number, dur = 18, ease = E.out) =>
  interpolate(f, [startFrame, startFrame + Math.max(1, dur)], [0, 1], { ...CL, easing: ease });

export const env = (f: number, startFrame: number, endFrame: number, fi = 12, fo = 12) =>
  Math.min(prog(f, startFrame, fi), 1 - prog(f, endFrame - fo, fo, E.in));

// ── 动效组件：淡入位移 & 盖章砸下 ─────────────────────────────────
export const In: React.FC<{
  at: number;
  out?: number;
  d?: number;
  y?: number;
  x?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ at, out, d = 18, y = 24, x = 0, style, children }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, d);
  const o = out !== undefined ? 1 - prog(f, out, 12, E.in) : 1;
  if (p <= 0 || o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        ...style,
        opacity: p * o,
        transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) ${style?.transform ?? ''}`,
      }}
    >
      {children}
    </div>
  );
};

export const Stamp: React.FC<{
  at: number;
  out?: number;
  rot?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ at, out, rot = -5, style, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = prog(f, at, 10, E.back);
  const o = out !== undefined ? 1 - prog(f, out, 10, E.in) : 1;
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        ...style,
        opacity: clamp(p * 1.4) * o,
        transform: `rotate(${rot}deg) scale(${lerp(1.55, 1, p)})`,
      }}
    >
      {children}
    </div>
  );
};

// ── 安全逐字遮罩升起（严禁给单字加 CSS blur，防止 Chrome 合成崩溃） ───
export type StyledChar = { ch: string; hi: boolean };

export function tokenizeHighlight(text: string): StyledChar[] {
  const out: StyledChar[] = [];
  let hi = false;
  for (const ch of Array.from(text)) {
    if (ch === '「') hi = true;
    out.push({ ch, hi });
    if (ch === '」') hi = false;
  }
  return out;
}

function charWidthUnits(ch: string): number {
  if (/[0-9A-Za-z\s]/.test(ch)) return 0.56;
  if (/[，。；：、！？「」]/.test(ch)) return 0.72;
  return 1.0;
}

function measureUnits(tokens: StyledChar[]): number {
  return tokens.reduce((acc, t) => acc + charWidthUnits(t.ch), 0);
}

/** 单行律：按标点贪心拆成不超宽的单行段，保持「」高亮跨段不丢失 */
export function splitSingleLines(text: string, maxUnits: number): StyledChar[][] {
  const tokens = tokenizeHighlight(text.replace(/\n/g, ''));
  if (measureUnits(tokens) <= maxUnits) return [tokens];

  const chunks: StyledChar[][] = [];
  let cur: StyledChar[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    cur.push(tk);
    const isBreakPunct = /[，。；：、！？]/.test(tk.ch);
    const nextIsCloseQuote = i + 1 < tokens.length && tokens[i + 1].ch === '」';
    if (isBreakPunct && !nextIsCloseQuote) {
      chunks.push(cur);
      cur = [];
    } else if (tk.ch === '」' && cur.length > 1 && /[，。；：、！？]/.test(tokens[i - 1]?.ch ?? '')) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length > 0) chunks.push(cur);

  const fittedChunks: StyledChar[][] = [];
  for (const ck of chunks) {
    if (measureUnits(ck) <= maxUnits) {
      fittedChunks.push(ck);
      continue;
    }
    let part: StyledChar[] = [];
    let u = 0;
    for (const tk of ck) {
      const w = charWidthUnits(tk.ch);
      if (u + w > maxUnits && part.length > 0) {
        fittedChunks.push(part);
        part = [];
        u = 0;
      }
      part.push(tk);
      u += w;
    }
    if (part.length > 0) fittedChunks.push(part);
  }

  const lines: StyledChar[][] = [];
  let line: StyledChar[] = [];
  let lineUnits = 0;
  for (const ck of fittedChunks) {
    const cu = measureUnits(ck);
    if (line.length > 0 && lineUnits + cu > maxUnits) {
      lines.push(line);
      line = [...ck];
      lineUnits = cu;
    } else {
      line.push(...ck);
      lineUnits += cu;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

export const SafeChars: React.FC<{
  text?: string;
  tokens?: StyledChar[];
  startFrame: number;
  step?: number;
  dur?: number;
  size: number;
  color: string;
  hiColor?: string;
  font?: string;
  nowrap?: boolean;
}> = ({
  text = '',
  tokens,
  startFrame,
  step = 1,
  dur = 12,
  size,
  color,
  hiColor = PAPER_THEME.red,
  font = F.song,
  nowrap = true,
}) => {
  const f = useCurrentFrame();
  const list = tokens ?? tokenizeHighlight(text);

  return (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: nowrap ? 'nowrap' : 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        fontFamily: font,
        fontSize: size,
        lineHeight: 1.38,
        whiteSpace: nowrap ? 'nowrap' : 'normal',
      }}
    >
      {list.map((tk, k) => {
        if (tk.ch === '\n') {
          return <div key={k} style={{ flexBasis: '100%', height: 0 }} />;
        }
        const p = prog(f, startFrame + k * step, dur, E.out);
        return (
          <span
            key={k}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              paddingBottom: size * 0.14,
              marginBottom: -size * 0.14,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                color: tk.hi ? hiColor : color,
                transform: `translateY(${(1 - p) * 105}%)`,
                opacity: clamp(p * 1.6),
              }}
            >
              {tk.ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// ── 六级字幕视图（单行律 + 宋体批注 + 朱砂手绘弧线 + hook 第 0 帧首段完整） ──
export type Cue = { s: number; e: number; k: string; x: string; hero?: boolean };

export const CueView: React.FC<{
  cue: Cue;
  dark?: boolean;
}> = ({ cue, dark = false }) => {
  const f = useCurrentFrame();
  if (cue.hero) return null;

  const t = f / FPS;
  const isHook = cue.k === 'hook';
  if (t < cue.s - 0.02 || t > cue.e + 0.25) return null;

  const theme = dark ? DARK_THEME : PAPER_THEME;
  const hasAt = (cue.k === 'quote' || cue.k === 'climax') && cue.x.includes('@');
  const [mainText, sourceText] = hasAt ? cue.x.split('@') : [cue.x, ''];

  const baseSize = isHook ? 50 : cue.k === 'big' || cue.k === 'climax' ? 48 : 46;
  const maxUnits = isHook ? 15.8 : 16.8;
  const segments = splitSingleLines(mainText, maxUnits);

  const totalUnits = Math.max(1, segments.reduce((acc, seg) => acc + Math.max(2, measureUnits(seg)), 0));
  const cueDur = Math.max(0.5, cue.e - cue.s);
  let cursor = cue.s;
  let activeSegIdx = segments.length - 1;
  let segStart = cue.s;
  let segEnd = cue.e;

  for (let i = 0; i < segments.length; i++) {
    const share = (Math.max(2, measureUnits(segments[i])) / totalUnits) * cueDur;
    const nextCursor = i === segments.length - 1 ? cue.e : cursor + share;
    if (t <= nextCursor + 0.01 || i === segments.length - 1) {
      activeSegIdx = i;
      segStart = cursor;
      segEnd = nextCursor;
      break;
    }
    cursor = nextCursor;
  }

  const activeTokens = segments[activeSegIdx];
  const isFirstSeg = activeSegIdx === 0;
  const isLastSeg = activeSegIdx === segments.length - 1;

  const segStartFrame = isHook && isFirstSeg ? -18 : s(segStart);
  const segEndFrame = s(segEnd) + (isLastSeg ? 6 : 0);

  const fadeIn = isHook && isFirstSeg ? 1 : prog(f, segStartFrame, 7, E.out);
  const fadeOut = f >= segEndFrame - 7 ? prog(f, segEndFrame - 7, 7, E.in) : 0;
  const alpha = clamp(fadeIn * (1 - fadeOut));
  if (alpha <= 0.01) return null;

  const units = Math.max(4, measureUnits(activeTokens));
  const underlineW = clamp(units * baseSize * 0.88, 180, SAFE.width - 40);

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        width: SAFE.width,
        top: SAFE.capY,
        opacity: alpha,
        transform: `translateY(${-fadeOut * 10}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <SafeChars
        tokens={activeTokens}
        startFrame={segStartFrame}
        step={isHook && isFirstSeg ? 0 : 1}
        dur={isHook && isFirstSeg ? 1 : 10}
        size={baseSize}
        color={theme.ink}
        hiColor={dark ? DARK_THEME.quote : PAPER_THEME.red}
        font={F.song}
        nowrap
      />
      <svg
        width={underlineW}
        height={18}
        viewBox={`0 0 ${underlineW} 18`}
        style={{ marginTop: 8, overflow: 'visible' }}
      >
        <path
          d={`M 6 11 Q ${underlineW * 0.48} 2 ${underlineW - 6} 12`}
          fill="none"
          stroke={theme.red}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.9}
        />
      </svg>
      {sourceText && (
        <div
          style={{
            marginTop: 10,
            fontFamily: F.hei,
            fontSize: 24,
            color: theme.mute,
            letterSpacing: 2,
          }}
        >
          {sourceText}
        </div>
      )}
    </div>
  );
};

// ── 确定性微震动（配合盖章、撞击或密集弹窗） ─────────────────────────
export const shake = (tSec: number, atSec: number, amp = 8, durSec = 0.4): { x: number; y: number } => {
  const dt = tSec - atSec;
  if (dt < 0 || dt > durSec) return { x: 0, y: 0 };
  const decay = 1 - dt / durSec;
  return {
    x: Math.sin(dt * 95) * amp * decay,
    y: Math.cos(dt * 78) * amp * 0.7 * decay,
  };
};

// ── 一镜到底虚拟摄影机：大画布漫游 & 穿镜缩放 ──────────────────────────
export const Camera: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  originX?: number;
  originY?: number;
  children?: React.ReactNode;
}> = ({ x = 0, y = 0, scale = 1, rot = 0, originX = W / 2, originY = H / 2, children }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: W,
      height: H,
      transformOrigin: `${originX}px ${originY}px`,
      transform: `translate(${-x}px, ${-y}px) scale(${scale}) rotate(${rot}deg)`,
    }}
  >
    {children}
  </div>
);

// ── 零外链背景层：宣纸/冷纸微噪点 + 暗角，消除静态 PPT 感 ──────────────
export const Backdrop: React.FC<{ theme?: 'paper' | 'dark' | 'swiss' }> = ({ theme = 'paper' }) => {
  const palette = theme === 'dark' ? DARK_THEME : theme === 'swiss' ? SWISS_THEME : PAPER_THEME;
  const isDark = theme === 'dark';
  return (
    <div style={{ position: 'absolute', inset: 0, background: palette.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: isDark ? 0.07 : 0.12 }}>
        <filter id="bg-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#bg-grain)" />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(34,29,24,0.12) 100%)',
        }}
      />
    </div>
  );
};

// ── 等宽数字滚动组件（tabular-nums 防抖动，适用于人口/里程/年份/账本） ───
export const Count: React.FC<{
  startFrame: number;
  dur?: number;
  from?: number;
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({ startFrame, dur = 36, from = 0, to, decimals = 0, prefix = '', suffix = '', style }) => {
  const f = useCurrentFrame();
  const p = prog(f, startFrame, dur, E.out);
  const val = lerp(from, to, p);
  const text = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('zh-CN');
  return (
    <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
};

// ── SVG 路径生长组件（strokeDashoffset 驱动，无 <mask> ID 冲突） ──────────
export const Draw: React.FC<{
  d: string;
  length: number;
  startFrame: number;
  dur?: number;
  stroke: string;
  strokeWidth?: number;
  opacity?: number;
  dash?: string;
}> = ({ d, length, startFrame, dur = 32, stroke, strokeWidth = 5, opacity = 1, dash }) => {
  const f = useCurrentFrame();
  const p = prog(f, startFrame, dur, E.io);
  if (p <= 0) return null;
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={dash ?? length}
      strokeDashoffset={dash ? undefined : length * (1 - p)}
      pathLength={dash ? undefined : length}
    />
  );
};

// ── 宣纸朱砂版画雕版原语（承载图形叙事，避免裸矩形与文字卡片堆砌） ───────
export const WoodPlate: React.FC<{
  width: number;
  height: number;
  bg?: string;
  borderColor?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ width, height, bg = PAPER_HI, borderColor = PAPER_THEME.ink, style, children }) => (
  <div
    style={{
      width,
      height,
      background: bg,
      border: `3px solid ${borderColor}`,
      boxShadow: '12px 14px 0 rgba(34,29,24,0.13)',
      boxSizing: 'border-box',
      position: 'relative',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 10,
        border: `1px solid ${PAPER_THEME.ink}`,
        opacity: 0.2,
        pointerEvents: 'none',
      }}
    />
    {children}
  </div>
);

export const DoubleSeal: React.FC<{
  text: string;
  size?: number;
  width?: number;
  height?: number;
  color?: string;
  rot?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({ text, size = 28, width, height, color = PAPER_THEME.red, rot = 0, fill = 'transparent', style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width,
      height,
      padding: width ? undefined : '8px 16px',
      border: `4px solid ${color}`,
      background: fill,
      transform: rot ? `rotate(${rot}deg)` : undefined,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    <div
      style={{
        width: '100%',
        height: '100%',
        border: `1.5px solid ${color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: width ? '4px' : '4px 10px',
        fontFamily: F.ming,
        fontSize: size,
        color,
        letterSpacing: 4,
        lineHeight: 1.15,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
      }}
    >
      {text}
    </div>
  </div>
);

export const WoodArc: React.FC<{
  width: number;
  strokeWidth?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ width, strokeWidth = 6, color = PAPER_THEME.red, style }) => (
  <svg width={width} height={22} viewBox={`0 0 ${width} 22`} style={{ overflow: 'visible', ...style }}>
    <path
      d={`M 4 14 Q ${width * 0.48} 2 ${width - 4} 13`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const WoodHatchLines: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  step?: number;
  stroke?: string;
  opacity?: number;
}> = ({ x, y, w, h, step = 12, stroke = PAPER_THEME.ink, opacity = 0.16 }) => {
  const lines: React.ReactNode[] = [];
  const count = Math.ceil((w + h) / step);
  for (let i = 0; i < count; i++) {
    const x1 = x + i * step;
    const y1 = y;
    const x2 = x1 - h;
    const y2 = y + h;
    lines.push(
      <line
        key={i}
        x1={Math.max(x, Math.min(x + w, x1))}
        y1={x1 > x + w ? y1 + (x1 - (x + w)) : y1}
        x2={Math.max(x, Math.min(x + w, x2))}
        y2={x2 < x ? y2 - (x - x2) : y2}
        stroke={stroke}
        strokeWidth={1.6}
        opacity={opacity}
      />
    );
  }
  return <g>{lines}</g>;
};
