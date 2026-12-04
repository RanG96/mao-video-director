import React from 'react';
import { AbsoluteFill, Composition, useVideoConfig } from 'remotion';
import { DARK_THEME, F, PAPER_THEME, SWISS_THEME } from './kit';

// ── 修改这里的封面配置，即可一键渲染 3:4 / 9:16 / 16:9 封面 ────────────
export type CoverThemeKey = 'paper' | 'dark' | 'swiss';

export const COVER_DATA = {
  theme: 'paper' as CoverThemeKey, // paper(宣纸) | dark(玄墨) | swiss(瑞士冷白)
  badge: '用毛选',                  // 读毛选悟人生 | 用毛选 | 专题特辑 | 合集·用毛选
  meta: '1939 · 抗大三周年',        // 年份/专题副签
  line1: '被人反对',               // 第1行主标题（4-7字为佳）
  line2Prefix: '就说明你',          // 第2行普通色前缀
  line2Highlight: '做对了？',       // 第2行高亮色核心词/问号
  subLead: '毛泽东这句话，',        // 副标题前缀
  subHighlight: '先看懂前提',       // 副标题高亮
  sideQuote: '谁在反对？\n为什么反对？', // 竖向留白处红线旁注（最多2行）
  watermark: '？',                 // 右侧巨型淡色水印符号
  footerTitle: '1939 年延安谈话 · 一次关于批评的思考', // 避免直接堆《书名》触发版权 OCR 误判
  footerSub: '职场与创作复盘 · 个人读书笔记',
};

const THEMES = {
  paper: PAPER_THEME,
  dark: DARK_THEME,
  swiss: SWISS_THEME,
} as const;

export const CoverCard: React.FC<Partial<typeof COVER_DATA>> = (props) => {
  const cfg = { ...COVER_DATA, ...props };
  const { width: w, height: h } = useVideoConfig();
  const wide = w > h;
  const tall916 = h / w > 1.6;
  const theme = THEMES[cfg.theme];
  const isDark = cfg.theme === 'dark';

  const x = wide ? 96 : 82;
  const topY = tall916 ? 180 : 76;
  const h1Y = wide ? 218 : tall916 ? 380 : 246;
  const h2Y = wide ? 415 : tall916 ? 565 : 432;
  const arcY = wide ? 608 : tall916 ? 758 : 624;
  const subY = wide ? 668 : tall916 ? 820 : 688;
  const quoteY = tall916 ? 1040 : 915;
  const bottomY = tall916 ? 160 : wide ? 90 : 96;

  const sideLines = cfg.sideQuote.split('\n');

  return (
    <AbsoluteFill style={{ background: theme.bg, color: theme.ink, fontFamily: F.hei, overflow: 'hidden' }}>
      {/* 纯矢量 SVG 宣纸/纤维微噪点底纹（零外部贴图依赖） */}
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, opacity: isDark ? 0.08 : 0.14, pointerEvents: 'none' }}>
        <filter id="cover-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={w} height={h} filter="url(#cover-grain)" />
      </svg>

      {/* 杂志级细内框线 */}
      <div
        style={{
          position: 'absolute',
          inset: 32,
          border: `1px solid ${isDark ? 'rgba(244,237,224,0.22)' : 'rgba(34,29,24,0.24)'}`,
        }}
      />

      {/* 顶部系列徽章 + 年代副签 */}
      <div style={{ position: 'absolute', left: x, top: topY, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div
          style={{
            background: theme.red,
            color: isDark ? '#131110' : '#ECE3CF',
            padding: '10px 18px',
            fontSize: 25,
            fontWeight: 600,
            letterSpacing: 4,
          }}
        >
          {cfg.badge}
        </div>
        <div style={{ fontSize: 23, letterSpacing: 3, color: theme.mute }}>{cfg.meta}</div>
      </div>

      {/* 两行超大反差主标题（Huiwen-mincho 禁止加 bold） */}
      <div style={{ position: 'absolute', left: x, top: h1Y, fontFamily: F.ming, fontSize: wide ? 148 : 138, lineHeight: 1.24, letterSpacing: 3 }}>
        {cfg.line1}
      </div>
      <div style={{ position: 'absolute', left: x, top: h2Y, fontFamily: F.ming, fontSize: wide ? 128 : 112, lineHeight: 1.28, letterSpacing: 2 }}>
        {cfg.line2Prefix}
        <span style={{ color: theme.red }}>{cfg.line2Highlight}</span>
      </div>

      {/* 手绘感朱砂弧线 */}
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <path
          d={wide ? `M${x + 6} ${arcY} Q${w * 0.34} ${arcY - 18} ${w * 0.56} ${arcY + 4}` : `M${x + 6} ${arcY} Q${w * 0.44} ${arcY - 16} ${w - x - 20} ${arcY + 4}`}
          fill="none"
          stroke={theme.red}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </svg>

      {/* 副标题前提 */}
      <div style={{ position: 'absolute', left: x + 4, top: subY, fontSize: wide ? 42 : 40, letterSpacing: 3 }}>
        {cfg.subLead}
        <span style={{ color: theme.red, fontWeight: 600 }}>{cfg.subHighlight}</span>
      </div>

      {/* 低透明巨型水印印章 */}
      <div
        style={{
          position: 'absolute',
          left: wide ? w - 380 : w - 420,
          top: wide ? 210 : quoteY - 40,
          width: wide ? 270 : 320,
          height: wide ? 350 : 340,
          transform: 'rotate(8deg)',
          border: `3px solid ${theme.red}`,
          color: theme.red,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 0.13,
          fontFamily: F.ming,
          fontSize: wide ? 270 : 290,
          pointerEvents: 'none',
        }}
      >
        {cfg.watermark}
      </div>

      {/* 竖版左侧红竖线摘句 */}
      {!wide && cfg.sideQuote.trim() && (
        <div
          style={{
            position: 'absolute',
            left: x + 4,
            top: quoteY,
            borderLeft: `5px solid ${theme.red}`,
            paddingLeft: 24,
            color: theme.mute,
            fontFamily: F.ming,
            fontSize: 35,
            lineHeight: 1.8,
          }}
        >
          {sideLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}

      {/* 底栏分隔线 + 篇名与定位 */}
      <div
        style={{
          position: 'absolute',
          left: x,
          right: x,
          bottom: bottomY,
          borderTop: `1px solid ${isDark ? 'rgba(244,237,224,0.28)' : 'rgba(34,29,24,0.3)'}`,
          paddingTop: 26,
        }}
      >
        <div style={{ fontSize: wide ? 28 : 26, letterSpacing: 1 }}>{cfg.footerTitle}</div>
        <div style={{ marginTop: 12, fontSize: 21, color: theme.mute, letterSpacing: 3 }}>{cfg.footerSub}</div>
      </div>
    </AbsoluteFill>
  );
};

// 可直接挂入 Root.tsx：npx remotion still Cover34 out/cover-3x4.png
export const CoverCompositions: React.FC = () => (
  <>
    <Composition id="Cover34" component={CoverCard} width={1080} height={1440} fps={30} durationInFrames={1} />
    <Composition id="Cover916" component={CoverCard} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Cover169" component={CoverCard} width={1920} height={1080} fps={30} durationInFrames={1} />
  </>
);
