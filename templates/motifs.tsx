import React from 'react';
import { F, PAPER_HI, PAPER_THEME } from './kit';

type MotifProps = {
  size?: number;
  ink?: string;
  accent?: string;
  style?: React.CSSProperties;
};

/**
 * 1. 朱砂梅/玉兰枝条徽章（新生、转化、向好）
 */
export const MotifBranch: React.FC<MotifProps> = ({
  size = 180,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180" style={style}>
    <circle cx={90} cy={90} r={76} fill={PAPER_THEME.bg2} stroke={ink} strokeWidth={3.5} />
    <circle cx={90} cy={90} r={66} fill="none" stroke={accent} strokeWidth={1.6} strokeDasharray="6 5" />
    <path d="M 72 146 Q 82 96 102 44" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
    <path d="M 84 106 Q 52 98 48 72 Q 72 72 86 96" fill="none" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 92 84 Q 126 76 132 50 Q 108 50 92 74" fill="none" stroke={accent} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={104} cy={40} r={10} fill={accent} stroke={ink} strokeWidth={2.5} />
    <circle cx={131} cy={48} r={7} fill={accent} stroke={ink} strokeWidth={2} />
  </svg>
);

/**
 * 2. 版画人物剪影（主体/当事人/个体）
 */
export const MotifPerson: React.FC<MotifProps & { highlight?: boolean }> = ({
  size = 140,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  highlight = false,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 140 140" style={style}>
    <circle cx={70} cy={42} r={20} fill={highlight ? accent : PAPER_THEME.bg2} stroke={ink} strokeWidth={3.5} />
    <path
      d="M 32 122 C 32 88, 108 88, 108 122 Z"
      fill={highlight ? accent : PAPER_HI}
      stroke={ink}
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 3. 直觉/利害天平（权衡、对比、利弊）
 */
export const MotifScale: React.FC<MotifProps & { tiltDeg?: number }> = ({
  size = 220,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  tiltDeg = -8,
  style,
}) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 220 172" style={style}>
    <line x1={110} y1={24} x2={110} y2={148} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
    <rect x={70} y={146} width={80} height={12} fill={ink} />
    <g transform={`rotate(${tiltDeg} 110 42)`}>
      <line x1={32} y1={42} x2={188} y2={42} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={38} y1={42} x2={26} y2={92} stroke={ink} strokeWidth={2} />
      <line x1={38} y1={42} x2={50} y2={92} stroke={ink} strokeWidth={2} />
      <path d="M 18 92 Q 38 112 58 92 Z" fill={PAPER_THEME.bg2} stroke={ink} strokeWidth={3} />
      <line x1={182} y1={42} x2={170} y2={92} stroke={ink} strokeWidth={2} />
      <line x1={182} y1={42} x2={194} y2={92} stroke={ink} strokeWidth={2} />
      <path d="M 162 92 Q 182 112 202 92 Z" fill={accent} stroke={ink} strokeWidth={3} />
    </g>
    <circle cx={110} cy={42} r={7} fill={PAPER_HI} stroke={accent} strokeWidth={3} />
  </svg>
);

/**
 * 4. 同心靶心/围棋阵（战略焦点、核心矛盾）
 */
export const MotifTarget: React.FC<MotifProps> = ({
  size = 180,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180" style={style}>
    <circle cx={90} cy={90} r={72} fill={PAPER_HI} stroke={ink} strokeWidth={3.5} />
    <circle cx={90} cy={90} r={48} fill="none" stroke={ink} strokeWidth={2} strokeDasharray="6 5" />
    <circle cx={90} cy={90} r={24} fill="none" stroke={accent} strokeWidth={3} />
    <circle cx={90} cy={90} r={10} fill={accent} />
    <line x1={10} y1={90} x2={170} y2={90} stroke={ink} strokeWidth={1.6} opacity={0.35} />
    <line x1={90} y1={10} x2={90} y2={170} stroke={ink} strokeWidth={1.6} opacity={0.35} />
  </svg>
);

/**
 * 5. 拱门/铁门（门槛、转变、出路）
 */
export const MotifArchGate: React.FC<MotifProps & { open?: boolean }> = ({
  size = 180,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  open = false,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180" style={style}>
    <path
      d="M 30 156 L 30 74 A 60 60 0 0 1 150 74 L 150 156"
      fill={open ? PAPER_HI : PAPER_THEME.bg2}
      stroke={ink}
      strokeWidth={4.5}
      strokeLinejoin="round"
    />
    {!open ? (
      <>
        <line x1={60} y1={42} x2={60} y2={156} stroke={ink} strokeWidth={2.5} />
        <line x1={90} y1={30} x2={90} y2={156} stroke={ink} strokeWidth={2.5} />
        <line x1={120} y1={42} x2={120} y2={156} stroke={ink} strokeWidth={2.5} />
      </>
    ) : (
      <circle cx={90} cy={92} r={24} fill="none" stroke={accent} strokeWidth={3} />
    )}
    <line x1={18} y1={156} x2={162} y2={156} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
  </svg>
);

/**
 * 6. 书信/卷轴档案（文件、指令、文献）
 */
export const MotifScroll: React.FC<MotifProps> = ({
  size = 170,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 170 170" style={style}>
    <rect x={32} y={24} width={106} height={122} fill={PAPER_HI} stroke={ink} strokeWidth={3.5} />
    <line x1={52} y1={52} x2={118} y2={52} stroke={accent} strokeWidth={4} strokeLinecap="round" />
    <line x1={52} y1={76} x2={118} y2={76} stroke={ink} strokeWidth={2.5} opacity={0.65} />
    <line x1={52} y1={96} x2={118} y2={96} stroke={ink} strokeWidth={2.5} opacity={0.65} />
    <line x1={52} y1={116} x2={92} y2={116} stroke={ink} strokeWidth={2.5} opacity={0.65} />
    <rect x={102} y={108} width={22} height={22} fill="none" stroke={accent} strokeWidth={2.5} />
  </svg>
);

/**
 * 7. 朱砂红叉（否定、错路、禁行）
 */
export const MotifRedCross: React.FC<MotifProps> = ({
  size = 100,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <line x1={20} y1={20} x2={80} y2={80} stroke={accent} strokeWidth={8} strokeLinecap="round" />
    <line x1={80} y1={20} x2={20} y2={80} stroke={accent} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

/**
 * 8. 朱砂对勾（确认、可行、落地）
 */
export const MotifCheck: React.FC<MotifProps> = ({
  size = 100,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path
      d="M 20 52 L 42 74 L 82 28"
      fill="none"
      stroke={accent}
      strokeWidth={8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 9. 版画箭头（方向、递进、转换）
 */
export const MotifArrow: React.FC<MotifProps & { dir?: 'right' | 'down' }> = ({
  size = 90,
  accent = PAPER_THEME.red,
  dir = 'right',
  style,
}) => {
  const rot = dir === 'down' ? 90 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" style={style}>
      <g transform={`rotate(${rot} 45 45)`}>
        <line x1={14} y1={45} x2={72} y2={45} stroke={accent} strokeWidth={5} strokeLinecap="round" />
        <path
          d="M 54 27 L 74 45 L 54 63"
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};

/**
 * 10. 日历铭牌（时间节点、纪念日）
 */
export const MotifCalendar: React.FC<MotifProps & { dayText?: string }> = ({
  size = 150,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  dayText = '04',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 150 150" style={style}>
    <rect x={22} y={28} width={106} height={100} fill={PAPER_HI} stroke={ink} strokeWidth={3.5} />
    <rect x={22} y={28} width={106} height={28} fill={accent} stroke={ink} strokeWidth={3.5} />
    <line x1={48} y1={18} x2={48} y2={38} stroke={ink} strokeWidth={4} strokeLinecap="round" />
    <line x1={102} y1={18} x2={102} y2={38} stroke={ink} strokeWidth={4} strokeLinecap="round" />
    <text
      x={75}
      y={108}
      textAnchor="middle"
      fill={ink}
      fontFamily={F.hei}
      fontSize={44}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {dayText}
    </text>
  </svg>
);

/**
 * 11. 盆栽新芽（培育、日常落地、生机）
 */
export const MotifPlantPot: React.FC<MotifProps> = ({
  size = 160,
  ink = PAPER_THEME.ink,
  accent = PAPER_THEME.red,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 160 160" style={style}>
    <path d="M 48 100 L 112 100 L 102 140 L 58 140 Z" fill={PAPER_THEME.bg2} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
    <line x1={42} y1={100} x2={118} y2={100} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
    <path d="M 80 100 L 80 54" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    <path d="M 80 78 Q 50 70 48 48 Q 72 48 80 72" fill="none" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 80 64 Q 112 56 114 34 Q 90 34 80 58" fill="none" stroke={accent} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={80} cy={46} r={8} fill={accent} stroke={ink} strokeWidth={2.5} />
  </svg>
);

/**
 * 12. 圆形朱砂印记（核心概念/单字锤）
 */
export const MotifStampMark: React.FC<MotifProps & { char?: string }> = ({
  size = 130,
  accent = PAPER_THEME.red,
  char = '化',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 130 130" style={style}>
    <circle cx={65} cy={65} r={54} fill={PAPER_HI} stroke={accent} strokeWidth={4.5} />
    <circle cx={65} cy={65} r={46} fill="none" stroke={accent} strokeWidth={1.6} />
    <text x={65} y={82} textAnchor="middle" fill={accent} fontFamily={F.ming} fontSize={52}>
      {char}
    </text>
  </svg>
);
