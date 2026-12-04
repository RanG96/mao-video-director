"""
9:16 竖屏（1080x1920 @ 30fps）单源脚本与时间轴生成器模板。
用法：
  python3 script/script.py
生成：
  src/timeline.json
"""
from __future__ import annotations

import json
import re
from pathlib import Path

FPS = 30
RATE = 6.5      # 纯字幕模式每秒字数；口播模式建议按真实音频时长覆盖 d=
PAD = 0.40      # 句尾呼吸余量（秒）
GAP = 0.12      # 句间默认间隔（秒）
HOOK_MIN = 2.6  # 首条钩子最低停留时长（秒）

EP = dict(
    series="用毛选",              # 读毛选悟人生 / 用毛选 / 专题特辑
    title="片名待定",
    subtitle="副标题或核心母题",
    source="1937年延安笔记",       # 对外标签去《》防版权误判；完整卷次写进 CHECK
    voice_mode="vo",             # "vo" (默认口播+字幕+克制配乐) | "silent" (纯字幕+配乐+拟音)
)

# 每个 beat: (bid, text, opts)
# k: "hook" | "cap" | "big" | "quote" | "climax" | "pause"
# hero=1: 由当前场景大字排版承担，底部常规字幕层自动隐藏，防重复
# say="...": 仅用于 TTS 多音字/数字读音标注（如 001→零零一、981→九八一），严禁写入与画面字幕 x 脱节的另一段话
# sfx=[("stamp", 0.4), ...]: 相对该 beat 起点的音效点位（秒）
# 合规红线（内严外轻）：完整篇名/卷次放进 CHECK；屏幕上全片《》<= 2 次，直引单条 <= 35 字且总占比 <= 20%
SCENES = [
    dict(
        id="hook",
        lead=0.0,
        tail=0.2,
        beats=[
            ("h1", "0–5秒必须抛出具体认知缺口或未闭环动作，直接把人留住。", dict(k="hook", d=2.8, sfx=[("boom", 0.0)])),
            ("h2", "把开场道具停在最紧绷的一刻，先不急着讲大道理。", dict(k="big", hero=1, d=2.4, sfx=[("tick", 0.4)])),
        ],
    ),
    dict(
        id="body1",
        lead=0.2,
        tail=0.3,
        beats=[
            ("b1", "这里放第一层剥笋：先摆具体的账本数字和生活细节，让人一眼看懂问题到底卡在哪里。", dict(k="cap", sfx=[("page", 0.2)])),
            ("b2", "当年他在文章里讲得很透：要从现实出发，别只盯着表面上的「老办法」。", dict(k="cap", sfx=[("tick", 0.3)])),
            ("b3", "「没有调查，没有发言权。」@1930年 · 寻乌实地记录", dict(k="quote", sfx=[("stamp", 0.5)])),
            ("b4", "落回到我们今天的工作和日常选择里，先做一次小范围实测，比空想十天更有用。", dict(k="cap")),
        ],
    ),
    dict(
        id="end",
        lead=0.2,
        tail=1.5,
        beats=[
            ("s0", "", dict(k="pause", d=1.0)),  # 高潮前 0.6s-1.6s 静音留白
            ("c1", "「先数清楚，再开口。」", dict(k="climax", sfx=[("shimmer", 0.1)])),
            ("e1", "回收开场动作的建设性收束句，给观众留下能立刻动手的小方法。", dict(k="big", hero=1, d=2.8, sfx=[("boom", 0.0)])),
        ],
    ),
]

# 配乐情绪分段（键名对应 scene id 或 beat anchor）
MOODS_PLAN = {
    "hook": "tense",
    "body1": "steady",
    "s0": "mute",
    "c1": "lift",
}

# 原文与史实/数据核对清单（Phase 6 闸门 A 必查）
CHECK = [
    ("「原文短语」", "来源：篇名 / 卷次 / 章节（本地语料库或权威原文核对）"),
    ("数据与年份口径", "标注统计年份、常住/户籍口径及原始公报出处"),
]


def calc_dur(text: str, k: str, explicit_d: float | None, say: str = "") -> float:
    if explicit_d is not None:
        return round(float(explicit_d), 2)
    src = say.strip() if say.strip() else text
    clean = re.sub(r"[「」“”，。、：；——…·？！?\s@].*$", "", src) if k in ("quote", "climax") else src.split("@", 1)[0]
    clean = re.sub(r"[「」“”，。、：；——…·？！?\s\n]", "", clean)
    n = max(1, len(clean))
    base = round(n / RATE + PAD, 2)
    if k == "hook":
        return max(HOOK_MIN, base)
    return max(1.6, base)


def compliance_lint(cues: list[dict], ep: dict) -> dict:
    """抖音社区公约与版权去敏静态检查：控制《》次数、单条直引字数与直引总占比。"""
    all_texts = [ep.get("title", ""), ep.get("subtitle", ""), ep.get("source", "")] + [c["x"] for c in cues]
    book_titles = sum(t.count("《") for t in all_texts)

    def count_cn(s: str) -> int:
        return len(re.sub(r"[「」“”，。、：；——…·？！?\s@《》]", "", s))

    total_chars = 0
    quote_chars = 0
    long_quotes = []
    say_mismatches = []
    for c in cues:
        body = c["x"].split("@", 1)[0]
        body_len = count_cn(body)
        total_chars += body_len
        if c["k"] in ("quote", "climax"):
            qlen = body_len
            quote_chars += qlen
            if qlen > 35:
                long_quotes.append((c["id"], qlen))
        else:
            for seg in re.findall(r"「([^」]+)」", body):
                quote_chars += count_cn(seg)
        say_text = c.get("say", "").strip()
        if say_text:
            say_len = count_cn(say_text)
            if abs(say_len - body_len) / max(1, say_len) > 0.25:
                say_mismatches.append((c["id"], body_len, say_len))

    ratio = round(quote_chars / max(1, total_chars), 3)
    warnings = []
    if book_titles > 2:
        warnings.append(f"全片《》出现 {book_titles} 次（建议 <= 2 次，降低版权/搬运 OCR 误判）")
    if long_quotes:
        warnings.append(f"存在超长直引（>35字）：{long_quotes}")
    if ratio > 0.20:
        warnings.append(f"直引字数占比 {ratio:.1%} > 20%（建议增加原创拆解与生活映射）")
    for bid, blen, slen in say_mismatches:
        warnings.append(
            f"beat {bid} 的 say({slen}字) 与画面字幕 x({blen}字) 字数差异过大（say 仅用于多音字/数字读音标注，请保持与口播同文）"
        )

    return {
        "book_title_count": book_titles,
        "quote_chars": quote_chars,
        "total_chars": total_chars,
        "quote_ratio": ratio,
        "warnings": warnings,
    }


def build_timeline() -> dict:
    t = 0.0
    anchors: dict[str, float] = {}
    scenes_out = []
    cues = []
    sfx_events = []

    for sc in SCENES:
        sid = sc["id"]
        t += float(sc.get("lead", 0.0))
        sc_start = round(t, 3)
        anchors[sid] = sc_start
        beats_out = {}

        for bid, text, opts in sc["beats"]:
            k = opts.get("k", "cap")
            dur = calc_dur(text, k, opts.get("d"), opts.get("say", ""))
            s_sec = round(t, 3)
            e_sec = round(t + dur, 3)

            anchors[bid] = s_sec
            beats_out[bid] = {
                "s": round(s_sec * FPS),
                "e": round(e_sec * FPS),
                "s_sec": s_sec,
                "e_sec": e_sec,
            }

            if k != "pause" and text.strip():
                cues.append({
                    "id": bid,
                    "s": s_sec,
                    "e": e_sec,
                    "k": k,
                    "x": text,
                    "hero": bool(opts.get("hero", 0)),
                    "say": opts.get("say", ""),
                })

            for sfx_name, offset in opts.get("sfx", []):
                sfx_events.append({
                    "name": sfx_name,
                    "t": round(s_sec + float(offset), 3),
                    "frame": round((s_sec + float(offset)) * FPS),
                    "beat": bid,
                })

            t = e_sec + float(opts.get("pause", 0.0)) + GAP

        t += float(sc.get("tail", 0.0))
        scenes_out.append({
            "id": sid,
            "s_sec": sc_start,
            "e_sec": round(t, 3),
            "s": round(sc_start * FPS),
            "e": round(t * FPS),
            "beats": beats_out,
        })

    comp = compliance_lint(cues, EP)
    return {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "durationSec": round(t, 3),
        "durationFrames": round(t * FPS),
        "ep": EP,
        "anchors": anchors,
        "scenes": scenes_out,
        "cues": cues,
        "sfx": sfx_events,
        "moods": MOODS_PLAN,
        "check": CHECK,
        "compliance": comp,
    }


if __name__ == "__main__":
    out_path = Path(__file__).resolve().parent.parent / "src" / "timeline.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    data = build_timeline()
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    comp = data["compliance"]
    print(f"Wrote {out_path} ({data['durationSec']}s / {data['durationFrames']} frames)")
    print(f"Compliance: 《》={comp['book_title_count']}, quote_ratio={comp['quote_ratio']:.1%}")
    for w in comp["warnings"]:
        print(f"  [WARN] {w}")
