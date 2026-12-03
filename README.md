# Junkai Liu · Academic Homepage

[Homepage](https://junkailiu7.github.io/) · [Repository](https://github.com/junkailiu7/junkailiu7.github.io)

React / Vite 个人学术主页。包含研究方向、11 篇论文、教育经历、学术服务与访客地球。

## 开发与检查

使用 Node.js 22 和 npm：

```sh
npm ci
npm run dev
```

发布前检查：

```sh
npm run lint
npm test
npm run build
npm run preview
```

`dist/` 为构建产物，不提交到仓库。配置和资源引用在开发、构建前自动校验。

## 内容维护

| 内容 | 文件 |
| --- | --- |
| 站点标题和描述 | `config/site.json` |
| 个人信息、社交链接和 CV | `config/hero.json`、`src/assets/Junkai_Liu_CV.pdf` |
| 简介、新闻和经历 | `config/about.json`、`config/news.json`、`config/experience.json` |
| 论文及配图顺序 | `config/publications.json` |
| 教育、学术服务 | `config/education.json`、`config/service.json` |
| 主题颜色 | `config/theme.jsonc` |
| 访客统计 | `config/visitors.json` |

论文使用 `src/assets/publication-slides/` 内的 WebP。`image` 设置单张静态图，`slides` 数组设置多图轮播；显示时保持原图比例。原始 PNG/JPG 仅保留在本地 `src/assets/publications/`，不参与构建或提交。

## 发布

推送 `main` 自动运行 `.github/workflows/deploy-pages.yml`，通过依赖安装、lint、测试和构建后部署到 [junkailiu7.github.io](https://junkailiu7.github.io/)。GitHub Pages 使用 **GitHub Actions**，不需要 `CNAME`。

访客统计仅在配置的正式 HTTPS 域名启用，使用 Abacus 汇总计数和 GeoJS 国家代码；本地预览不计数。GitHub Actions 每日 06:17 UTC 尝试更新国家分布快照，统计服务故障不阻止网站发布。

## 许可与来源

基于 [Anleeno/anleeno-academic](https://github.com/Anleeno/anleeno-academic)，保留原 MIT [LICENSE](LICENSE)。个人内容及第三方素材另见 [CONTENT-LICENSE.md](CONTENT-LICENSE.md)；模板、学校/会议标识和地图数据来源见 [docs/SOURCES.md](docs/SOURCES.md)。
