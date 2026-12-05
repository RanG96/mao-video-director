import React from 'react';
import { useCurrentFrame } from 'remotion';
import {
  DoubleSeal,
  Draw,
  E,
  F,
  PAPER_HI,
  PAPER_THEME,
  WoodArc,
  WoodHatchLines,
  WoodPlate,
  clamp,
  lerp,
  prog,
} from './kit';

// ── 纵向一镜到底长卷核心常量 ─────────────────────────────────────────────
export const STAGE_CX = 495;
export const PRINT_SHADE = '#D7C9AD';
export const CARD_W = 680;
export const CARD_H = 490;

export { PAPER_HI, WoodPlate, WoodHatchLines, DoubleSeal, WoodArc };

/**
 * 轻量版画卡片：宣纸高光底 + 3px 墨线框 + 版画硬投影（无内嵌细线）
 */
export const WoodCard: React.FC<{
  width?: number;
  height?: number;
  bg?: string;
  borderColor?: string;
  shadowColor?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  width = CARD_W,
  height = CARD_H,
  bg = PAPER_HI,
  borderColor = PAPER_THEME.ink,
  shadowColor = 'rgba(34,29,24,0.14)',
  style,
  children,
}) => (
  <div
    style={{
      width,
      height,
      background: bg,
      border: `3px solid ${borderColor}`,
      boxShadow: `10px 12px 0 ${shadowColor}`,
      boxSizing: 'border-box',
      position: 'relative',
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * 卡片标准顶栏（左侧标题 + 右侧时间/编号，严格 >= 22px）
 */
const CardHeader: React.FC<{
  left: string;
  right?: string;
  accent?: string;
}> = ({ left, right, accent = PAPER_THEME.ink2 }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '18px 28px 14px',
      borderBottom: `1.5px solid rgba(34,29,24,0.16)`,
      boxSizing: 'border-box',
    }}
  >
    <span
      style={{
        fontFamily: F.hei,
        fontSize: 22,
        color: accent,
        letterSpacing: 3,
        whiteSpace: 'nowrap',
      }}
    >
      {left}
    </span>
    {right && (
      <span
        style={{
          fontFamily: F.hei,
          fontSize: 22,
          color: PAPER_THEME.mute,
          letterSpacing: 2,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}
      >
        {right}
      </span>
    )}
  </div>
);

/**
 * 世界长卷脊柱：极淡等高线底托 + 贯穿各站点的连续朱砂时间主线 + 里程标牌
 */
export const WorldSpine: React.FC<{
  camY: number;
  stations: number[];
  worldH?: number;
  milestones?: Array<{ y: number; label: string }>;
}> = ({ camY, stations, worldH = 6200, milestones = [] }) => {
  const f = useCurrentFrame();
  const headY = clamp((camY + 1350) / worldH, 0.14, 1);

  const firstY = stations[0] ?? 780;
  const lastY = stations[stations.length - 1] ?? 5340;
  const segs: string[] = [`M ${STAGE_CX} ${Math.max(180, firstY - 460)}`];
  for (let i = 0; i < stations.length; i++) {
    const prevY = i === 0 ? Math.max(180, firstY - 460) : stations[i - 1];
    const targetY = stations[i];
    if (i === 0) {
      segs.push(`L ${STAGE_CX} ${targetY}`);
    } else {
      const mid1 = lerp(prevY, targetY, 0.35);
      const mid2 = lerp(prevY, targetY, 0.68);
      const dir = i % 2 === 1 ? -1 : 1;
      segs.push(`C ${STAGE_CX + dir * 68} ${mid1}, ${STAGE_CX - dir * 68} ${mid2}, ${STAGE_CX} ${targetY}`);
    }
  }
  segs.push(`L ${STAGE_CX} ${Math.min(worldH - 120, lastY + 260)}`);
  const spineD = segs.join(' ');

  const totalLen = Math.max(1200, lastY - firstY + 800);
  const drawnLen = totalLen * headY;

  const contourBands: number[] = [];
  for (let cy = 780; cy < worldH - 400; cy += 720) {
    contourBands.push(cy);
  }

  return (
    <svg
      width={1080}
      height={worldH}
      viewBox={`0 0 1080 ${worldH}`}
      style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
    >
      {/* 极淡版画等高线底托 */}
      {contourBands.map((cy, idx) => {
        if (Math.abs(cy - (camY + 780)) > 1750) return null;
        const rx = 310 + (idx % 3) * 48;
        const ry = 190 + (idx % 2) * 35;
        const cx = STAGE_CX + (idx % 2 === 0 ? -40 : 40);
        return (
          <g key={cy} opacity={0.09}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill="none"
              stroke={PAPER_THEME.ink}
              strokeWidth={1.5}
              strokeDasharray="8 8"
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx - 70}
              ry={ry - 48}
              fill="none"
              stroke={PAPER_THEME.ink}
              strokeWidth={1.2}
            />
          </g>
        );
      })}

      {/* 贯穿全片的一镜到底朱砂主线 */}
      <path
        d={spineD}
        fill="none"
        stroke={PAPER_THEME.ink}
        strokeWidth={1.5}
        strokeDasharray="10 12"
        opacity={0.22}
      />
      <path
        d={spineD}
        fill="none"
        stroke={PAPER_THEME.red}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={totalLen}
        strokeDashoffset={totalLen - drawnLen}
        pathLength={totalLen}
        opacity={0.42}
      />

      {/* 站间里程节点 */}
      {milestones.map((m, idx) => {
        if (Math.abs(m.y - (camY + 780)) > 1650) return null;
        const p = prog(f, 0, 12);
        const isRight = idx % 2 === 0;
        return (
          <g key={`${m.y}-${m.label}`} opacity={0.78 * p}>
            <circle cx={STAGE_CX} cy={m.y} r={10} fill={PAPER_THEME.bg} stroke={PAPER_THEME.red} strokeWidth={5} />
            <rect
              x={isRight ? STAGE_CX + 26 : STAGE_CX - 286}
              y={m.y - 24}
              width={260}
              height={48}
              fill={PAPER_HI}
              stroke={PAPER_THEME.ink}
              strokeWidth={2}
            />
            <text
              x={isRight ? STAGE_CX + 156 : STAGE_CX - 156}
              y={m.y + 8}
              textAnchor="middle"
              fill={PAPER_THEME.ink2}
              fontFamily={F.hei}
              fontSize={22}
              letterSpacing={2}
            >
              {m.label}
            </text>
          </g>
        );
      })}

      <Draw d="M 0 0" length={1} startFrame={999999} stroke="transparent" />
    </svg>
  );
};

// ── 六大锁死版式组件（宽度锁定 680px，字号 >= 22px，防嵌套与防压线） ───────────

/**
 * 版式 1：TriptychCard（三联对比章）
 * 适用于 3 个历史人物、3 个动作或 3 种现象并排对比。
 */
export const TriptychCard: React.FC<{
  items: Array<{ title: string; sub?: string; seal: string; graphic: React.ReactNode }>;
  activeCount?: number;
  width?: number;
  height?: number;
}> = ({ items, activeCount = items.length, width = CARD_W, height = 470 }) => {
  const cols = items.slice(0, 3);
  return (
    <div
      style={{
        width,
        height,
        display: 'grid',
        gridTemplateColumns: `repeat(${cols.length}, 1fr)`,
        gap: 18,
        boxSizing: 'border-box',
      }}
    >
      {cols.map((item, idx) => {
        const lit = idx < activeCount;
        return (
          <WoodCard
            key={item.title}
            width={Math.floor((width - 18 * (cols.length - 1)) / cols.length)}
            height={height}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '24px 12px 22px',
              opacity: lit ? 1 : 0.28,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: F.ming, fontSize: 30, color: PAPER_THEME.ink, letterSpacing: 2 }}>
                {item.title}
              </div>
              {item.sub && (
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: F.hei,
                    fontSize: 22,
                    color: PAPER_THEME.mute,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.sub}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, width: '100%' }}>
              {item.graphic}
            </div>

            <DoubleSeal text={item.seal} size={22} rot={idx % 2 === 0 ? -4 : 4} color={PAPER_THEME.red} />
          </WoodCard>
        );
      })}
    </div>
  );
};

/**
 * 版式 2：SplitCompare（左右/上下双栏对照）
 * 适用于前后反差、错误vs正确、表层vs底层、A场景vsB场景。
 */
export const SplitCompare: React.FC<{
  direction?: 'row' | 'col';
  headerLeft: string;
  headerRight?: string;
  leftTitle: string;
  leftGraphic: React.ReactNode;
  rightTitle: string;
  rightGraphic: React.ReactNode;
  footerTag?: string;
  width?: number;
  height?: number;
}> = ({
  direction = 'row',
  headerLeft,
  headerRight,
  leftTitle,
  leftGraphic,
  rightTitle,
  rightGraphic,
  footerTag,
  width = CARD_W,
  height = CARD_H,
}) => {
  const isRow = direction === 'row';
  return (
    <WoodPlate width={width} height={height}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
        <CardHeader left={headerLeft} right={headerRight} />

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: isRow ? 'row' : 'column',
            gap: 20,
            padding: '22px 26px',
            boxSizing: 'border-box',
          }}
        >
          {/* 左/上栏 */}
          <div
            style={{
              flex: 1,
              background: PAPER_THEME.bg,
              border: `2px solid ${PAPER_THEME.ink2}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 14px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {leftGraphic}
            </div>
            <div style={{ fontFamily: F.ming, fontSize: 28, color: PAPER_THEME.ink, letterSpacing: 2 }}>
              {leftTitle}
            </div>
          </div>

          {/* 右/下栏 */}
          <div
            style={{
              flex: 1,
              background: PAPER_HI,
              border: `2.5px solid ${PAPER_THEME.red}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 14px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {rightGraphic}
            </div>
            <div style={{ fontFamily: F.ming, fontSize: 28, color: PAPER_THEME.red, letterSpacing: 2 }}>
              {rightTitle}
            </div>
          </div>
        </div>

        {footerTag && (
          <div
            style={{
              padding: '0 26px 18px',
              textAlign: 'center',
              fontFamily: F.hei,
              fontSize: 22,
              color: PAPER_THEME.red,
              letterSpacing: 3,
            }}
          >
            {footerTag}
          </div>
        )}
      </div>
    </WoodPlate>
  );
};

/**
 * 版式 3：StampNotice（公文/档案/通知书大卡）
 * 适用于关键年份、编号、核心档案、开场强视觉锚点。
 */
export const StampNotice: React.FC<{
  docTitle: string;
  date?: string;
  heroNumber: string;
  heroLabel: string;
  graphic: React.ReactNode;
  seal?: string;
  width?: number;
  height?: number;
}> = ({ docTitle, date, heroNumber, heroLabel, graphic, seal, width = CARD_W, height = 430 }) => (
  <WoodPlate width={width} height={height}>
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
      <CardHeader left={docTitle} right={date} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 40px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 340 }}>
          <div
            style={{
              fontFamily: F.hei,
              fontSize: 108,
              color: PAPER_THEME.red,
              lineHeight: 1.0,
              letterSpacing: 3,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {heroNumber}
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: F.ming,
              fontSize: 36,
              color: PAPER_THEME.ink,
              letterSpacing: 3,
              lineHeight: 1.25,
            }}
          >
            {heroLabel}
          </div>
          <WoodArc width={240} strokeWidth={5} style={{ marginTop: 14 }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 220, height: 260 }}>
          {graphic}
        </div>
      </div>

      {seal && (
        <div style={{ position: 'absolute', right: 34, bottom: 26 }}>
          <DoubleSeal text={seal} size={24} rot={-6} color={PAPER_THEME.red} />
        </div>
      )}
    </div>
  </WoodPlate>
);

/**
 * 版式 4：MatrixGrid（人物/数据点阵）
 * 适用于群体比例、名册、样本分布（自动排布小格，高亮点用朱砂色框定）。
 */
export const MatrixGrid: React.FC<{
  title: string;
  total: number;
  highlightCount: number;
  seal?: string;
  footer?: string;
  width?: number;
  height?: number;
}> = ({ title, total, highlightCount, seal, footer, width = CARD_W, height = 430 }) => {
  const safeTotal = clamp(total, 1, 40);
  const cols = safeTotal <= 12 ? 6 : safeTotal <= 24 ? 8 : 11;
  const cells = Array.from({ length: safeTotal });

  return (
    <WoodPlate width={width} height={height}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          padding: '26px 32px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: F.ming, fontSize: 36, color: PAPER_THEME.ink, letterSpacing: 2 }}>{title}</div>
          {seal && <DoubleSeal text={seal} size={22} rot={-5} color={PAPER_THEME.red} />}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 10,
            padding: '12px 0',
          }}
        >
          {cells.map((_, idx) => {
            const isHi = idx < highlightCount;
            return (
              <div
                key={idx}
                style={{
                  height: safeTotal > 24 ? 46 : 62,
                  background: isHi ? PAPER_THEME.red : PAPER_THEME.bg2,
                  border: `2px solid ${isHi ? PAPER_THEME.red : PAPER_THEME.ink2}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: F.hei,
                  fontSize: 22,
                  color: isHi ? PAPER_HI : PAPER_THEME.ink2,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {String(idx + 1).padStart(2, '0')}
              </div>
            );
          })}
        </div>

        {footer && (
          <div style={{ fontFamily: F.hei, fontSize: 22, color: PAPER_THEME.ink2, letterSpacing: 2 }}>
            {footer}
          </div>
        )}
      </div>
    </WoodPlate>
  );
};

/**
 * 版式 5：DiagramStage（单中心隐喻舞台）
 * 规定每卡只放 1 个核心器物 SVG（占舞台 50%–65%），底部仅留 1-3 个 2-6 字锚点标签。
 */
export const DiagramStage: React.FC<{
  headerLeft: string;
  headerRight?: string;
  seal?: string;
  graphic: React.ReactNode;
  tags?: Array<{ text: string; highlight?: boolean }>;
  width?: number;
  height?: number;
}> = ({ headerLeft, headerRight, seal, graphic, tags = [], width = CARD_W, height = CARD_H }) => (
  <WoodPlate width={width} height={height}>
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>
      <CardHeader left={headerLeft} right={headerRight} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 28px',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {graphic}
        {seal && (
          <div style={{ position: 'absolute', right: 28, top: 18 }}>
            <DoubleSeal text={seal} size={22} rot={-6} color={PAPER_THEME.red} />
          </div>
        )}
      </div>

      {tags.length > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            padding: '0 28px 24px',
            boxSizing: 'border-box',
          }}
        >
          {tags.slice(0, 3).map((tag) => (
            <div
              key={tag.text}
              style={{
                padding: '8px 20px',
                background: tag.highlight ? PAPER_THEME.red : PAPER_THEME.bg,
                border: `2px solid ${tag.highlight ? PAPER_THEME.red : PAPER_THEME.ink}`,
                fontFamily: F.hei,
                fontSize: 22,
                color: tag.highlight ? PAPER_HI : PAPER_THEME.ink,
                letterSpacing: 2,
                whiteSpace: 'nowrap',
              }}
            >
              {tag.text}
            </div>
          ))}
        </div>
      )}
    </div>
  </WoodPlate>
);

/**
 * 版式 6：ClimaxStation（高潮静音留白 + 日轮放射光环 + 居中印章视觉锤）
 * 自动封装 s0 静音留白横线与 c1 hero=1 两行金句，杜绝高潮平淡。
 */
export const ClimaxStation: React.FC<{
  stationY: number;
  pauseStart: number;
  pauseEnd: number;
  climaxStart: number;
  climaxEnd: number;
  sealChar: string;
  line1: string;
  line2Prefix: string;
  line2Highlight: string;
  line2Suffix?: string;
}> = ({
  stationY,
  pauseStart,
  pauseEnd,
  climaxStart,
  climaxEnd,
  sealChar,
  line1,
  line2Prefix,
  line2Highlight,
  line2Suffix = '',
}) => {
  const f = useCurrentFrame();
  const isS0 = f >= pauseStart - 6 && f < pauseEnd;
  const s0P = prog(f, pauseStart, 12, E.out);
  const s0Out = prog(f, Math.max(pauseStart + 12, pauseEnd - 10), 8, E.in);

  const c1In = prog(f, climaxStart, 16, E.out);
  const c1Line2In = prog(f, climaxStart + 18, 18, E.out);
  const c1Yield = f >= climaxEnd ? prog(f, climaxEnd, 16, E.io) : 0;
  const c1Opacity = clamp(c1In * (1 - c1Yield));
  const ringP = prog(f, climaxStart + 12, 72, E.out);

  return (
    <div
      style={{
        position: 'absolute',
        left: STAGE_CX - 390,
        top: stationY - 370,
        width: 780,
        height: 740,
        pointerEvents: 'none',
      }}
    >
      {/* s0：静音留白极简横线 */}
      {isS0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 330,
            width: 780,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: s0P * (1 - s0Out),
          }}
        >
          <div style={{ width: 120, height: 4, background: PAPER_THEME.red }} />
        </div>
      )}

      {/* c1：居中印章 + 两行大字金句 + 木版日轮放射光环 */}
      {f >= climaxStart - 2 && c1Opacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 90,
            width: 780,
            height: 520,
            opacity: c1Opacity,
            transform: `scale(${lerp(1, 0.92, c1Yield)}) translateY(${lerp(0, -30, c1Yield)}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <svg
            width={680}
            height={520}
            viewBox="0 0 680 520"
            style={{ position: 'absolute', left: 50, top: 0, pointerEvents: 'none' }}
          >
            {Array.from({ length: 16 }).map((_, ri) => {
              const ang = (ri * Math.PI) / 8;
              const r1 = lerp(110, 155, ringP);
              const r2 = lerp(180, 295, ringP);
              return (
                <line
                  key={ri}
                  x1={340 + Math.cos(ang) * r1}
                  y1={260 + Math.sin(ang) * r1}
                  x2={340 + Math.cos(ang) * r2}
                  y2={260 + Math.sin(ang) * r2}
                  stroke={PAPER_THEME.red}
                  strokeWidth={2}
                  opacity={0.14}
                />
              );
            })}
            <circle
              cx={340}
              cy={260}
              r={lerp(80, 290, ringP)}
              fill="none"
              stroke={PAPER_THEME.red}
              strokeWidth={2.5}
              opacity={0.18 * (1 - ringP * 0.4)}
            />
            <circle
              cx={340}
              cy={260}
              r={lerp(50, 220, ringP)}
              fill="none"
              stroke={PAPER_THEME.gold}
              strokeWidth={1.8}
              strokeDasharray="8 8"
              opacity={0.22}
            />
          </svg>

          <DoubleSeal text={sealChar} size={44} width={96} height={96} color={PAPER_THEME.red} style={{ marginBottom: 34 }} />

          <div
            style={{
              fontFamily: F.ming,
              fontSize: 58,
              color: PAPER_THEME.ink,
              letterSpacing: 4,
              lineHeight: 1.35,
              opacity: c1In,
              transform: `translateY(${(1 - c1In) * 20}px)`,
            }}
          >
            {line1}
          </div>

          <div
            style={{
              marginTop: 22,
              fontFamily: F.ming,
              fontSize: 64,
              color: PAPER_THEME.ink,
              letterSpacing: 3,
              lineHeight: 1.3,
              whiteSpace: 'nowrap',
              opacity: c1Line2In,
              transform: `translateY(${(1 - c1Line2In) * 22}px)`,
            }}
          >
            {line2Prefix}
            <span style={{ color: PAPER_THEME.red }}>{line2Highlight}</span>
            {line2Suffix}
          </div>

          <WoodArc width={520} strokeWidth={7} style={{ marginTop: 24, opacity: c1Line2In }} />
        </div>
      )}
    </div>
  );
};
