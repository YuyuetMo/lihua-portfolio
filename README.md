# 李华 · 作品集（脱敏样例）

一个用于客户展示的**脱敏版个人作品集**静态站点。主人公为虚构身份「李华」，
页面内所有姓名、联系方式、机构名称与业务数据均为 `xxx` 占位内容，不含任何真实信息。

## 结构

```
lihua-portfolio/
├── index.html          # 页面结构与全部文案（内容直写，便于替换）
├── css/styles.css      # 设计系统：暗色编辑风 / 信号红 / HUD 数据质感
├── js/main.js          # 原生交互：进场动效、滚动进度、计数、终端彩蛋
├── .nojekyll           # 让 GitHub Pages 跳过 Jekyll 处理
└── README.md
```

## 设计要点

- **零外部依赖**：不引用任何 CDN 的 JS 库，滚动动效、进场动画、数字计数全部原生实现；
  字体走 `fonts.googleapis.com.cn` 国内镜像并带系统字体兜底，断网也不会塌版。
- **零二进制素材**：全部视觉由 CSS / SVG 生成，无图片与视频，加载极快。
- **可打印简历**：`@media print` 下自动切换为一张 A4 简历（姓名、经历、项目、能力、教育），
  客户可直接 Ctrl+P 导出 PDF 留档。
- **隐藏终端**：点击左下角 HUD 文字或按 `` ` `` 打开终端，可用 `help / whoami / stats /
  skills / contact / cases / date / clear / exit` 等命令查看脱敏后的结构化信息。
- **无障碍与降级**：语义化标签、跳转链接、键盘可达；
  `prefers-reduced-motion` 下关闭全部动画；禁用 JS 时页面仍可完整阅读。

## 本地预览

```bash
cd lihua-portfolio
python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080
```

## 脱敏说明

- 姓名统一为「李华 / LI HUA」；
- 所有金额、比例、数量、周期、版本号均为 `xxx` 形式的占位；
- 平台名称、行业、公司、院校、邮箱、仓库地址一律占位；
- 页面底部与页脚均标注了「脱敏演示样例」说明。

替换为真实内容时，直接改 `index.html` 中的文案与 `js/main.js` 中终端的 `COMMANDS` 表即可。
