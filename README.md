# FreeDrama · AI 短剧工作台

**A free, open-source, local-first production workspace for AI micro-dramas.**

面向剪辑师、短剧导演、个人创作者与小型工作室：从原创故事、角色一致性、逐镜头提示词，到字幕导出、制作成本与发行自审。

## 立即使用

下载代码后直接打开 `index.html`，或者在目录执行 `python3 -m http.server 8000`，访问 `http://localhost:8000`。无依赖安装，无账号、无 API Key。支持 GitHub Pages 静态托管。

## 工作流

1. 编辑故事、角色圣经、受众、画风、开场与结尾。
2. 复制编剧提示词到你自己的 AI，要求返回 JSON；导入或手工编辑分镜。
3. 逐镜复制生成提示词，在获得授权的图像/视频工具中先出关键帧，再生成视频；保留模型、参考图、版本和失败记录。
4. 完成镜头后更新状态，导出 CSV 分镜、Markdown 指令包与 SRT 初稿，在剪辑软件完成音画同步。
5. 输入整季实际或假设成本，计算盈亏；核对平台准入、版权、备案、内容标识与合同条款后再发行。

## 已实现

- 本地编辑、保存、JSON 导入导出；内置原创教学样片《最后一封信》
- 分镜增删、上移、镜头状态与进度统计；逐镜提示词生成
- CSV / Markdown / SRT 导出；可编辑整季成本与回本情景计算
- 红果/抖音发行自审清单、规则参考、移动端响应式布局

## 平台与合规

短剧创作者中心 `https://creator.shortdramas.com/` 为公开报道中的红果/抖音短剧合作线索，实际资格、合同、备案及流程以登录后台为准。抖音创作者服务平台 `https://creator.douyin.com/` 不等于短剧审核或自动收益资格。

抖音内容标识规则（2026-05-11 修订）：https://trust.douyin.com/article/7151778480801102 。使用 AI 生成内容需按平台适用规则声明；虚构演绎、素材授权和实际发行要求同样需核实。切勿上传未授权作品、未经授权的真人肖像/声音或删除生成内容标识。

本工具不提供视频生成、自动投稿、支付或分账 API，不是平台官方产品，不保证审核或收入。成本默认值为教学假设，不是平台或模型报价。SRT 基于镜头时长，需人工与实际配音对齐。项目保存在当前浏览器，清理站点数据会丢失，请定期导出 JSON；没有跨设备同步。

## 验证

`node --test tests/core.test.js`（Node 18+）；`node --check app.js`。

## Roadmap

- [ ] 可选 BYOK 模型适配器与可控生成队列（不在浏览器暴露密钥）
- [ ] 角色参考图、素材清单、重试/费用记录
- [ ] 剪辑工程文件导出与自动合成预览
- [ ] 单集真实数据复盘、版本对照与团队协作

## License

MIT for source code; third-party assets and generated media remain subject to their own rights and terms.

星觉科技 · AI 酋长 Andy
- 个人官网：https://metaver.vip/
- 公司官网：https://www.a6no1.cn/
- 微信：AIPMAndy
