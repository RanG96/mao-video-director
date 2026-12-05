#!/usr/bin/env python3
"""
mao-video-director 场景代码体检脚本（lint_scenes.py）
在视频工程根目录运行：python3 script/lint_scenes.py
检查：
1. src/scenes/ 目录存在且至少包含 3 个分站文件（防单文件 Main.tsx 偷懒）。
2. src/Main.tsx 与 src/scenes/*.tsx 中不得存在 fontSize < 20 的极小字号。
3. 单个文件行数 > 600 行或边框/描边密度过高时给出 WARN（防 PPT 嵌套过深）。
"""

from pathlib import Path
import re
import sys

ROOT = Path.cwd()
SRC = ROOT / "src"
SCENES_DIR = SRC / "scenes"

MIN_SCENE_FILES = 3
MIN_FONT_SIZE = 20
MAX_FILE_LINES = 600
MAX_BORDER_HITS = 22

FONT_RE = re.compile(r"fontSize\s*(?::|\=)\s*\{?\s*(\d+(?:\.\d+)?)\s*\}?")
BORDER_RE = re.compile(r"\bborder(?:Top|Bottom|Left|Right)?\s*:|\bstrokeWidth\s*(?::|=)")


def main() -> int:
    fails: list[str] = []
    warns: list[str] = []

    if not SRC.is_dir():
        print(f"[FAIL] 未找到 src/ 目录：{SRC}")
        return 1

    # 1. 检查 src/scenes/ 拆分情况
    if not SCENES_DIR.is_dir():
        fails.append("缺少 src/scenes/ 目录：严禁将全片塞进单个 Main.tsx，必须按幕拆分 Station 文件。")
        scene_files: list[Path] = []
    else:
        scene_files = sorted(
            p for p in SCENES_DIR.glob("*.tsx")
            if p.name not in {"shared.tsx", "scroll_base.tsx", "motifs.tsx"}
        )
        if len(scene_files) < MIN_SCENE_FILES:
            fails.append(
                f"src/scenes/ 下仅有 {len(scene_files)} 个独立站文件（要求 >= {MIN_SCENE_FILES} 个），"
                "请按幕拆分为 *Station.tsx。"
            )

    # 待扫描文件列表
    scan_files: list[Path] = []
    main_tsx = SRC / "Main.tsx"
    if main_tsx.is_file():
        scan_files.append(main_tsx)
    else:
        fails.append("未找到 src/Main.tsx。")
    if SCENES_DIR.is_dir():
        scan_files.extend(sorted(SCENES_DIR.glob("*.tsx")))

    # 2 & 3. 逐文件扫描 fontSize、行数、边框/描边密度
    for path in scan_files:
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        lines = text.splitlines()

        if len(lines) > MAX_FILE_LINES:
            warns.append(f"{rel} 共 {len(lines)} 行（> {MAX_FILE_LINES} 行），建议继续拆分或复用 scroll_base.tsx 组件。")

        border_hits = len(BORDER_RE.findall(text))
        if border_hits > MAX_BORDER_HITS and path.name not in {"shared.tsx", "scroll_base.tsx", "motifs.tsx"}:
            warns.append(
                f"{rel} 出现 {border_hits} 处 border/strokeWidth，疑似框套框或元素过密，请核查是否退化成思维导图/PPT。"
            )

        for lineno, line in enumerate(lines, start=1):
            for m in FONT_RE.finditer(line):
                val = float(m.group(1))
                if val < MIN_FONT_SIZE:
                    fails.append(
                        f"{rel}:{lineno} 发现极小字号 fontSize={m.group(1)}（< {MIN_FONT_SIZE}px，手机小屏难以看清）。"
                    )

    # 输出报告
    print("=== mao-video-director 场景体检报告 ===")
    print(f"工程目录: {ROOT}")
    print(f"独立站文件数: {len(scene_files)}")

    for w in warns:
        print(f"[WARN] {w}")
    for f in fails:
        print(f"[FAIL] {f}")

    if fails:
        print(f"\n结果: FAIL ({len(fails)} 项失败, {len(warns)} 项警告)")
        return 1

    print(f"\n结果: PASS (0 项失败, {len(warns)} 项警告)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
