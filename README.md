# Silvermoon · 银月龙巢

Two unofficial Codex color presets with violet accents, mint additions and rose deletions. Includes an offline preview and a Python contrast checker.

| Theme | Surface | Text | Accent | Text contrast |
| --- | --- | --- | --- | --- |
| [月夜 · Moonlight](dark.txt) | `#15182B` | `#E6EBFF` | `#BEACFF` | 14.78∶1 |
| [银霜 · Frost](light.txt) | `#F5F7FF` | `#242842` | `#6544B6` | 13.47∶1 |

## 使用方法

1. 下载仓库 ZIP 并解压，用浏览器打开 [preview.html](preview.html) 对比深浅两套配色。龙形插画只用于预览。
2. 先保存当前主题。打开上表中的主题文件，复制以 `codex-theme-v1:` 开头的完整一行。
3. 在支持主题字符串导入的 Codex 客户端中，进入外观设置，选择对应的深色或浅色主题并导入。若版本不支持导入，可参照上表手动设置颜色。

预览可离线使用。主题包不会自动修改配置。欢迎在 Issues 附上客户端版本和复现步骤，请先遮住个人信息。

## Quick start

Download and extract the ZIP, then open [preview.html](preview.html) locally. The dragon illustration appears only in the preview. Save your existing theme first. Copy the entire line from either preset and import it in a Codex version that accepts `codex-theme-v1` strings. If import is unavailable, use the palette above for manual setup.

## 配色检查 · Contrast check

Run `python check.py` with Python 3.8+ from this folder. No dependencies. The script checks each preset's header and variant, then compares text, accent, additions, deletions and skill colors against the solid surface. It fails below 4.5∶1. Rendered overlays and syntax highlighting may differ.

在本目录运行 `python check.py` 即可检查两套主题的 10 组对比度。结果仅针对纯色背景。

MIT · Independent community project, unaffiliated with OpenAI.


## 主题编辑器
在浏览器本地打开 [editor.html](editor.html)。选择主题文件，或粘贴主题字符串后点击“导入文本”；用六个色块调整颜色，预览和文本随之更新。点击“下载主题”，再按上面的步骤导入 Codex。请先备份原主题。
导入要求 light/dark 变体和六个 #RRGGBB 颜色；这不是完整格式校验。未编辑字段会保留，修改强调色会将 accentSource 设为 custom。手动修改文本后须先点击“导入文本”；导入失败不会更改当前预览。预览为示意，不会直接修改 Codex 配置，也不发送数据。

## Theme editor
Open [editor.html](editor.html) locally. Choose a theme file or paste a string and click “导入文本” (Import Text).
Adjust six colors; text and preview update. Click “下载主题” (Download Theme), then import into Codex. Back up the original first.
Import checks light/dark and six #RRGGBB colors, not the full schema. Other fields are retained; changing accent sets accentSource to custom.
After editing text, import it first. Failed imports leave the preview unchanged. The preview is illustrative; no Codex settings are changed or data sent.

## Editor manual checks / 编辑器手工检查
1. Open editor.html locally: the dark preview and theme text should appear.
2. Import light.txt and dark.txt via file and text; verify their colors and variants.
3. Change a color; preview and text should update. Download and re-import: the color and unedited fields should remain.
4. Import invalid text: expect an error and unchanged preview. Re-import a valid theme to recover.
