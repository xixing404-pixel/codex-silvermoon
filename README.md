# Silvermoon · 银月龙巢

[在线调色 · Try the editor](https://xixing404-pixel.github.io/codex-silvermoon/) · [English demo](https://xixing404-pixel.github.io/codex-silvermoon/?lang=en) · 数据在浏览器内处理，敏感内容建议使用离线版。

离线编辑 Codex 主题，实时查看配色和对比度。无需安装依赖或登录。

[主题编辑器](editor.html) · [双主题预览](preview.html) · [English](#english)

| 预设 | 背景 | 正文 | 强调 | 正文对比度 |
| --- | --- | --- | --- | --- |
| [月夜 · Moonlight](dark.txt) | `#15182B` | `#E6EBFF` | `#BEACFF` | 14.78∶1 |
| [银霜 · Frost](light.txt) | `#F5F7FF` | `#242842` | `#6544B6` | 13.47∶1 |

## 自动调色 · Contrast repair

遇到低对比度提示时，点「修正低对比度颜色」。工具保持背景和已合格的颜色不变，将其余颜色分别向黑、白混合，选取两条路径中 RGB 改动较小且达到 4.5∶1 的结果。可整组撤销和重做。修正只针对纯色背景。

Use the contrast repair button to adjust failing foreground colors against the original surface. Undo and redo compare both versions.

## 本地使用

1. 用近期版本的 Chrome 或 Edge 打开本地 `editor.html`。在 GitHub 上浏览时请先下载 ZIP 并解压。编辑器是单个 HTML 文件，可断网运行。
2. 从「应用预设」选择月夜或银霜，或点「导入文件」打开主题。也可替换下方文本后点「导入文本」。导入及切换预设会替换整套主题，包括字体和附加字段。
3. 点色块取色，或输入六位 HEX（可省略 #）。背景、正文、强调、新增、删除和技能色实时更新。未填完时可按 Esc 取消。低于 4.5∶1 的项目会标出，仍可导出。数字按纯色背景计算，实际高亮、透明度和插画效果可能不同。
4. 点「复制主题」或「下载主题」。若剪贴板受限，按提示手动复制。未导入的文本会暂停调色和导出，导入失败时预览保持原样，可修正后重试或点「放弃修改」。
5. 先自行保存原主题，再将整行字符串导入支持该格式的 Codex 外观设置。若客户端没有导入选项，可手动填写色值。龙形插画仅供预览。

页面不联网，不写入 Codex 配置，不持久保存编辑记录。最多撤销 30 次变更，连续取色可能产生多次变更。关闭或刷新前请下载。只导入主题文件，避免粘贴完整配置、备份或密钥。**额外字段会随主题导出，分享前请检查文本。**

## 格式与兼容性

- 支持 UTF-8 的 `codex-theme-v1:` 字符串或裸 JSON 对象，可含 BOM 和首尾空白。编辑器输入与序列化输出各限 256 KiB。下载始终为带前缀的单行 TXT。
- `variant` 为 `dark` 或 `light`。`theme` 下需有 `surface`、`ink`、`accent`，以及 `semanticColors` 下的 `diffAdded`、`diffRemoved`、`skill`。文件内颜色均须为 `#RRGGBB`。
- 调整强调色会将 `theme.accentSource` 设为 `custom`。旧编辑器误放在 `theme.codeThemeId` 的字符串仅在根级缺失该字段时迁回根级。其余字段按浏览器 JSON 解析结果保留。空白、重复键和超出 JavaScript 安全整数范围的数值不保证原样往返。
- 校验范围为主题版本、变体和六色。编辑器无法验证所有客户端扩展字段或保证不同客户端版本都接受导入。

## 验证

在本目录执行。使用编辑器本身无需 Python 或 Node.js。

| 命令 | 用途 |
| --- | --- |
| `python check.py` | Python 3.8+ 标准库检查两套内置预设的 10 组对比度 |
| `python check.py dark.txt light.txt` | 替换为一个或多个导出文件路径，可用带前缀文本或裸 JSON。格式错误或对比度低于 4.5∶1 时返回非零退出码 |
| `python -B -m unittest -v` | 检查预设、BOM、无效输入、低对比度、批量检查和退出码 |
| `node editor.test.cjs` | 需要 Node.js 18+、可解析的 playwright 模块与 Chrome。已安装 Edge 时可设环境变量 `BROWSER_CHANNEL=msedge` |

浏览器测试在独立离线上下文中验证两套预设、文件与文本导入、六色联动、撤销、下载回读、旧格式迁移、错误恢复、复制降级及五种窗口宽度。手工复核时可用系统取色器更改强调色，下载后重新打开，再在目标客户端验证主题导入和实际渲染。

## English

Open **editor.html** locally in a recent Chrome or Edge browser. Choose a preset, open a file (导入文件), or paste a theme and press Import text (导入文本). Edit six colors using the pickers or HEX fields. Undo (撤销) keeps up to 30 changes in memory. Import or discard pending text before copying (复制主题) or downloading (下载主题). Save before refreshing. The editor runs offline and leaves Codex settings untouched.

Input accepts UTF-8 v1 strings and raw JSON up to 256 KiB. Both variants require the six #RRGGBB values shown in the preset files. Export produces a single prefixed line. Changing the accent selects custom mode. The editor moves a legacy nested codeThemeId to the root if missing there. Additional JSON fields travel with your export, so review them before sharing. Only import theme data. Save your original theme before trying the result in a compatible client.

Run `python check.py` for the presets or pass exported file paths. The checker flags contrast below 4.5∶1 against the solid surface. Run `python -B -m unittest -v` for CLI tests and `node editor.test.cjs` for offline browser tests with Playwright and Chrome. Client rendering may differ from the preview.

MIT · Independent community project, unaffiliated with OpenAI.

## 桌面端导入实测 · Desktop import

在 Windows 桌面版 26.1218.6710.0 上，通过外观设置导入深色主题，将强调色改为粉色，再导回原配色，已核实两次写入。浅色只验证了隔离的客户端导入模块。请在对应深浅模式下导入，客户端可能把十六进制字母改为小写。

编辑器和检查脚本也接受前缀后经过 URL 百分号编码的 JSON。编辑器会参考上述版本提示代码主题、字体、对比度参数、窗口与强调色来源的兼容问题。遇到警告时可用「仅保留六色」将色值套到同模式预设上，会清除自定义字体和其他附加字段，可撤销。

Match the light or dark variant before importing. Percent-encoded v1 payloads are supported. Use 仅保留六色 to keep only the six colors on top of the matching preset defaults. Undo restores the original fields.
