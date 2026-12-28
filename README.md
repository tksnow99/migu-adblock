# 咪咕去广告 (Migu Clean)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](manifest.json)

Chrome MV3 扩展：屏蔽咪咕视频网页端（`www.miguvideo.com`）的贴片广告、页面广告位和广告播放器插件，**不触碰正片流**。

> 只做浏览体验优化：不破解会员权益、不代理、不抓取内容，正片该要会员的还是要会员。

## 功能

- **贴片广告拦截**：前贴 / 暂停 / 后贴广告的请求、素材、曝光上报、配置全部拦截
- **页面广告位拦截**：`display*-h5-sc` / `display*-sc` 广告位不再加载
- **广告播放器插件拦截**：`WWWggView.js` 倒计时层、跳过按钮、广告 UI 样式不再加载
- **兜底脚本**：漏网的广告 UI 自动点「关闭广告」、广告 `<video>` 直接跳到结尾、广告 `<iframe>` 移除
- **零侵入**：正片域名（`gslbmgspvod` / `mgsp-hs.vod` / `mgws.vod` 等）不在拦截范围；不常驻后台、不读页面数据、不联网上报

## 安装

1. 克隆或下载本仓库
2. 地址栏打开 `chrome://extensions`，右上角打开「开发者模式」
3. 点「加载已解压的扩展程序」，选择本仓库目录
4. 回到咪咕页面按 `Ctrl+F5` 强制刷新，打开任意集锦 / 回放 / 直播回看

加载后工具栏会出现「咪咕去广告」图标，点开显示 `规则集 migu_ads 已启用`。

## 工作原理

咪咕网页播放器的广告链路（2026-12-28 实测抓包）：

| 环节 | 地址 | 本扩展处理 |
|---|---|---|
| 贴片广告请求 | `ggxwb.miguvideo.com/request/api10` | 拦截 |
| 广告视频素材 | `ggv.cmvideo.cn/v1/iflyad/.../xxxMP4.mp4` | 拦截 |
| 曝光上报 | `ggicwb.miguvideo.com/ad/impress` | 拦截 |
| 广告配置 | `ggmk.miguvideo.com/advertisement_adaptor/deInfo` | 拦截 |
| 前贴配置 | `app-sc.miguvideo.com/common/v1/settings/BEFORE_PASTER_AD_CONFIG` | 拦截 |
| 页面广告位 | `display[2]-h5-sc.miguvideo.com`、`display[2]-sc.miguvideo.com` | 拦截 |
| 播放器广告 UI 插件 | `www.miguvideo.com/mgs/common/miguplayerPlugins/prd/WWWggView.js` 及 `css/style-WWWggView.css` | 拦截 |

实现分两层：

- `rules.json`：9 条 `declarativeNetRequest` 静态规则，按域名 / 路径 / 正则拦截上表全部目标
- `content.js`：在 `document_start` 注入的兜底脚本——自动点掉 `.roll-countdown .close` / `.skip_advert`，把 `ggv.cmvideo.cn` / `iflyad` 的广告 `<video>` 跳到结尾，移除广告 `<iframe>`

正片走 `gslbmgspvod.miguvideo.com`、`mgsp-hs.vod.miguvideo.com`、`mgws.vod.miguvideo.com` 的 m3u8，与广告域名完全分离。

## 实测结果

Chrome for Testing 159 以 `--load-extension` 真实加载本扩展：

- **直播 / 回看页**：广告接口、广告素材、广告位、广告插件共 25 个请求全部 `ERR_BLOCKED_BY_CLIENT`，成功返回的广告响应 0 个；正片 m3u8 正常加载并播放（时长 654.4s）
- **集锦（VOD）**：点页面「超长版集锦」触发播放，广告同样全被拦截，正片正常播放

> 品牌版 Chrome 137+ 已忽略 `--load-extension`，自动化验证扩展请使用 Chrome for Testing 或 Chromium。

## 备用方案：hosts 屏蔽

不想装扩展、或想让其他浏览器也生效，可以用管理员 PowerShell 运行 `hosts-fallback.ps1`：

```powershell
# 写入广告域名到 hosts 并刷新 DNS
powershell -ExecutionPolicy Bypass -File .\hosts-fallback.ps1

# 回滚
powershell -ExecutionPolicy Bypass -File .\hosts-fallback.ps1 -Revert
```

局限：hosts 只能按域名屏蔽，挡不住同域的 `WWWggView.js` 和 `BEFORE_PASTER_AD_CONFIG`，也不含兜底脚本。

## 排查

- **扩展列表报规则错误**：确认 `rules.json` 为 UTF-8 且未被编辑器改坏
- **页面白屏 / 播放器异常**：先禁用本扩展刷新对比；本扩展只改广告域名与广告 UI 节点
- **咪咕改版换了广告域名**：`F12 → Network` 找新的 `gg*` / `display*` 域名，按 `rules.json` 现有格式加一条，再到扩展页点「重新加载」
- **`F12` 打开后页面跳 `about:blank`**：咪咕页面自带反调试（`console.table` 触发型），与本扩展无关；在 Network 面板勾选 `Preserve log` 重试即可

## 卸载

`chrome://extensions` → 找到「咪咕去广告」→ 移除。无任何系统级改动。

## 免责声明

- 本项目仅供学习与个人浏览体验优化，与咪咕视频 / 中国移动无任何关联
- 请勿用于商业用途、二次分发牟利或任何破坏性用途
- 如相关权利人认为本项目侵犯其权益，请联系删除

## License

[MIT](LICENSE)

## English summary

Chrome MV3 extension that blocks pre-roll / pause / post-roll video ads, page ad slots and the ad player plugin on `miguvideo.com` (Migu Video web) without touching the actual video stream. Implemented with 9 `declarativeNetRequest` static rules plus a small content script fallback. Load unpacked in `chrome://extensions`.
