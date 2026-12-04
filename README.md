# mao-video-director

制作毛选与历史题材的 9:16 图解短视频，涵盖选题、分镜、封面和 Remotion 制作。成片示例见抖音「我从群众中来」（38881442350）。

<img src="assets/video-example.png" alt="溥仪那期视频中的北京植物园场景，画面用插画表现嫁接花木" width="300">

## 使用

把仓库放到 `~/.claude/skills/mao-video-director/`，在 Claude Code 中输入 `/mao-video-director`。详见 [SKILL.md](SKILL.md)。

## 火山引擎 TTS

开通豆包语音合成 2.0（`seed-tts-2.0`）并获取 API Key。任选一种方式配置：

- 在终端运行 `export VOLC_TTS_KEY='你的 API Key'`。
- 将密钥单独写入 `~/.config/volcengine/tts_key`。环境变量优先。

在仓库根目录运行以下命令预览台词，无需密钥：

```bash
python3 templates/volc_tts.py --script templates/script.py --dry-run
```

正式合成需 Python 3 和 FFmpeg。配置密钥后，换成单集脚本并去掉 `--dry-run`。
