"""豆包语音合成（火山引擎 V3 HTTP 单向流式）· 刘飞 2.0
从 script/script.py 读取 cues（优先取 say=，否则取正文去 @副签 与 《》「」）
输出：
  build/tts/<id>.wav （48 kHz 单声道 16-bit PCM，自动裁首尾静音）
  build/dur.json     （各句真实时长秒数，用于回写 script.py 的 d= 并重建 timeline.json）
密钥：
  环境变量 VOLC_TTS_KEY，或 ~/.config/volcengine/tts_key（不进代码）
用法：
  python3 script/volc_tts.py [--force] [--dry-run] [--script path/to/script.py]
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import runpy
import subprocess
import time
import urllib.request
import uuid
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

URL = "https://openspeech.bytedance.com/api/v3/tts/unidirectional"
RESOURCE = "seed-tts-2.0"
SPEAKER = os.environ.get("VOLC_TTS_SPEAKER", "zh_male_liufei_uranus_bigtts")
SR = 48000


def load_key() -> str:
    env_key = os.environ.get("VOLC_TTS_KEY", "").strip()
    if env_key:
        return env_key
    key_file = Path.home() / ".config" / "volcengine" / "tts_key"
    if key_file.is_file():
        return key_file.read_text(encoding="utf-8").strip()
    raise RuntimeError("未找到 VOLC_TTS_KEY 环境变量或 ~/.config/volcengine/tts_key")


def spoken_text(cue: dict) -> str:
    raw = (cue.get("say") or cue["x"].split("@", 1)[0]).strip()
    return re.sub(r"[《》「」\n]", "", raw)


def fetch_pcm(text: str, key: str, uid: str) -> bytes:
    body = {
        "user": {"uid": uid},
        "req_params": {
            "text": text,
            "speaker": SPEAKER,
            "audio_params": {"format": "pcm", "sample_rate": SR},
        },
    }
    for attempt in range(5):
        try:
            headers = {
                "Content-Type": "application/json",
                "X-Api-Key": key,
                "X-Api-Resource-Id": RESOURCE,
                "X-Api-Request-Id": str(uuid.uuid4()),
            }
            req = urllib.request.Request(URL, json.dumps(body).encode("utf-8"), headers)
            resp = urllib.request.urlopen(req, timeout=120)
            audio, code, msg = b"", None, ""
            for line in resp:
                line = line.strip()
                if not line:
                    continue
                d = json.loads(line)
                if d.get("data"):
                    audio += base64.b64decode(d["data"])
                code, msg = d.get("code", code), d.get("message", msg)
            if code not in (0, 20000000) or not audio:
                raise RuntimeError(f"TTS error {code}: {msg}")
            return audio
        except Exception as e:
            if attempt == 4:
                raise
            print(f"  retry {attempt + 1}: {e}")
            time.sleep(3 * (attempt + 1))
    return b""


def synth_one(job: tuple[str, str], out_dir: Path, key: str, uid: str, force: bool) -> tuple[str, bool]:
    bid, text = job
    wav = out_dir / f"{bid}.wav"
    tag = out_dir / f"{bid}.txt"
    sig = f"{SPEAKER}|{text}"
    if not force and wav.is_file() and tag.is_file() and tag.read_text(encoding="utf-8") == sig:
        return bid, False

    raw = out_dir / f"{bid}.pcm"
    raw.write_bytes(fetch_pcm(text, key, uid))
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", str(raw),
            "-af", (
                "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                "silenceremove=start_periods=1:start_threshold=-50dB,areverse"
            ),
            "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16", str(wav),
        ],
        check=True,
    )
    raw.unlink(missing_ok=True)
    tag.write_text(sig, encoding="utf-8")
    return bid, True


def main() -> None:
    parser = argparse.ArgumentParser(description="火山引擎豆包语音合成（刘飞 2.0）")
    parser.add_argument("--script", default="script/script.py", help="单源 script.py 路径")
    parser.add_argument("--out", default="build/tts", help="输出 WAV 目录")
    parser.add_argument("--force", action="store_true", help="忽略缓存强制重新合成")
    parser.add_argument("--dry-run", action="store_true", help="仅检查待合成文本，不发起网络请求")
    args = parser.parse_args()

    script_path = Path(args.script).resolve()
    mod = runpy.run_path(str(script_path))
    tl = mod["build_timeline"]()
    cues = tl["cues"]
    jobs = [(c["id"], spoken_text(c)) for c in cues if spoken_text(c)]

    if args.dry_run:
        print(f"[dry-run] speaker={SPEAKER}, resource={RESOURCE}, sr={SR}, jobs={len(jobs)}")
        for bid, text in jobs:
            print(f"  {bid}: {text}")
        return

    key = load_key()
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    uid = tl.get("ep", {}).get("title", "mao-video")

    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(lambda j: synth_one(j, out_dir, key, uid, args.force), jobs))

    new_cnt = sum(1 for _, is_new in results if is_new)
    print(f"{len(results)} lines, {new_cnt} new -> {out_dir}")

    dur = {}
    for bid, text in jobs:
        with wave.open(str(out_dir / f"{bid}.wav")) as w:
            sec = round(w.getnframes() / w.getframerate(), 3)
            dur[bid] = sec
        cn_count = len(re.findall(r"[\u4e00-\u9fff]", text))
        rate = cn_count / max(0.1, sec)
        if rate < 3.0 or rate > 6.5:
            print(f"  [check pace] {bid}: {rate:.2f} 字/秒 ({sec}s)")

    dur_path = out_dir.parent / "dur.json"
    dur_path.write_text(json.dumps(dur, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {dur_path} (total voice {sum(dur.values()):.1f}s)")


if __name__ == "__main__":
    main()
