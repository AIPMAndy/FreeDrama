# FreeDrama · AI 短剧生产工作台

[![Open source](https://img.shields.io/badge/license-MIT-green)](LICENSE) · [官网](https://aipmandy.github.io/FreeDrama/) · [打开制作台](https://aipmandy.github.io/FreeDrama/studio.html) · [双模型实战](https://aipmandy.github.io/FreeDrama/workflow.html) · [中文 PDF 手册](https://aipmandy.github.io/FreeDrama/docs/manual.pdf) · [在线手册](https://aipmandy.github.io/FreeDrama/guide.html)

维护者可查看[双模型实战源码](workflow.html)、[手册源码](guide.html)、[生产队列源码](queue.html)和[仓库版 PDF](docs/manual.pdf)。

## v0.4.0 / Production control

- [生产队列](https://aipmandy.github.io/FreeDrama/queue.html)：读取已保存工作台项目或项目 JSON，冻结 1–100 镜，按关键帧 → 视频 → 人工质检依赖推进。
- 现金预算以分记账；任务启动预留、结果结算实际生成费；失败不退费。实际超预算后停止新的生成任务，仍可完成免费人工质检。人工成本单独核算。
- 质检拒绝只返工视频；超重试上限停止。队列本地保存、事件重放、备份恢复、导出 Claude/Codex 交接包；全部通过后导出 `freedrama-timeline/1` 交给 `tools/render.py`。
- `node tools/queue-cli.cjs inspect queue.json` 或 `handoff queue.json next.json` / `timeline queue.json reviewed.json`（不覆盖已存在文件）。CLI 只读队列，不调用模型。用户填写证据不等于审计，不自动投稿。
- 七章 PDF 手册与网站同步。

## v0.3.0 / 2026-12-14

- 全新 Apple-inspired 极简品牌首页；原工作台迁移至 `studio.html`，保持原本地存储键。
- Claude Opus 5.5 编剧导演与 Codex GPT-6.3 Astra 技术制片双模型实战实验室：动态提示词、Markdown 导出、现金预算闸门、实际可用秒成本和同题 CSV 对照模板。
- 官方资料核验、中文 PDF 与在线手册。视频模型须自行调用，未接入付费 API。
- 自行部署时，在自己的仓库中打开 Settings → Pages，选择 GitHub Actions 作为发布源，再运行 Deploy static site。亦可选择 main / (root) 分支发布。
- `node docs/build-pdf.cjs` 可再生仓库版 PDF；`node --test tests/*.test.js` 回归测试。

**Local-first, open-source AI micro-drama production workspace.**  From story and character continuity to shot prompts, episode archive, actual generation costs, editing manifest and quality gates.

面向剪辑师、短剧创作者和小型工作室。免费、无账号、无 API Key、无第三方依赖。项目和剧集库保存在浏览器中；素材仅记录本地文件路径，不上传。

## 快速开始 / Quick start

```sh
git clone https://github.com/AIPMAndy/FreeDrama.git
cd FreeDrama
python3 -m http.server 8000
```

打开 http://localhost:8000/ 进入首页，或直接打开 studio.html 使用旧版生产台。建议 HTTP 服务以获得稳定的浏览器存储和剪贴板体验。GitHub Pages 可选择 main 分支根目录发布；仓库创建不等于网站已部署。

## v0.2：从提示词到真实生产

| Module | 实际功能 |
| --- | --- |
| Series | 全季设定、画幅、目标集时长、声音规范、授权记录，最多 30 条本地剧集归档，整库备份与恢复 |
| Writer | 原创故事、人物圣经、AI 编剧 JSON 提示词、手工分镜 |
| Director | 逐镜头独立关键帧/图生视频提示词、运镜、台词、时长、生成状态 |
| Ledger | 每镜素材路径、模型版本、seed、尝试次数、实际生成费（未知与零分开）、失败原因、人工质检 |
| Quality | 文本规则预审、分镜时长偏差、台词速度、文件记录和授权提醒 |
| Delivery | JSON 项目、SRT 字幕初稿、CSV 分镜、完整生产清单、Markdown 指令、通用时间轴 JSON |
| Economics | 预计现金/人工成本、净收入情景、回本条件与已记录真实生成费用分开 |
| Distribution | 红果/抖音合作线索、发行自审与合规提醒 |

## 真实工作流

1. 设置全季故事弧、人物和声音连续性。先试制 1 集，而非直接生产整季。
2. 复制编剧提示词到已授权 AI 工具，审核并导入 JSON；逐镜生成关键帧、确认后做图生视频。
3. 将每个镜头的实际视频、音频文件名和生成成本登记到台账；记录失败原因，人工核对后验收。
4. 导出字幕、生产清单与时间轴，在剪辑软件完成同步、合成与最终审核。时间轴 JSON 是 FreeDrama 自有格式，不是 NLE 原生工程。
5. 归档当前集、新建下一集。定期导出项目和全库备份；清理站点数据会丢失本地数据。

## 本地一键粗剪 / Local rough-cut rendering

安装 Python 3.9+、FFmpeg（含 libx264 和 AAC 编码器）及 FFprobe。将已获得授权的生成视频、配音保存在同一个素材根目录下。在网页台账填写相对文件路径（例如 `shot-01.mp4`），导出剪辑时间轴 JSON，然后运行：

```sh
python3 tools/render.py episode-timeline.json --assets ./media --output ./episode-rough.mp4
```

自动按时间轴拼接、统一为 30fps H.264/AAC MP4，支持竖屏 720×1280、横屏 1280×720 或方形 720×720。镜头不足时延长末帧，音频不足时补静音；单独配音文件会替换镜头原声音轨。不会覆盖现有输出文件，媒体路径限制在素材根目录内。每段编码存在帧/音频包取整，最终时长可能与计划有轻微偏差。仅供粗剪，字幕初稿需要在剪辑软件中校准，不能代替最终成片质检。脚本不调用生成模型、不上传视频。

## 平台和收益边界

本项目不是红果或抖音官方产品。不自动调用生成模型、投稿、支付、分账或获取平台收益。红果/抖音短剧合作入口及平台规则以当前官方后台、实际合同为准。按适用规则完成素材权利、AI 内容标识、备案与发行审核，不承诺通过审核或获得收入。预算参数为假设，已记录费用不是全部成本。

- https://creator.shortdramas.com/ （短剧合作线索，须自行核实准入）
- https://creator.douyin.com/ （抖音创作者服务）
- https://trust.douyin.com/ （抖音平台规则）

## Test

```sh
node --test tests/*.test.js
node --check app.js
node --check studio.js
```

Node 18+；零 npm 依赖。v0.1 的项目 JSON 继续支持；新增字段兼容旧格式。浏览器本地存储不等于跨设备同步。

## Roadmap

- [ ] 可配置的 BYOK 视频模型适配器（密钥在本地服务端，不写入网页或仓库）
- [x] 本地 FFmpeg 粗剪合成
- [ ] 真实模型任务队列
- [ ] 多集故事连续性校验、实测成本与收益复盘
- [ ] 字幕和编辑器原生工程适配

MIT 许可仅适用于源代码。生成素材、第三方模型和平台服务适用各自权利与条款。

**星觉科技 · AI 酋长 Andy**
- 个人官网：https://metaver.vip/
- 公司官网：https://www.a6no1.cn/
- 微信：AIPMAndy
