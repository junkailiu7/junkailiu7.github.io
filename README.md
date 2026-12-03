# Junkai Liu · Academic Homepage

Junkai Liu 的个人学术主页。基于 [Anleeno/anleeno-academic](https://github.com/Anleeno/anleeno-academic)，保留 React / Vite 与 JSON 配置结构，加入绿—蓝—紫配色、2027 Research Internships 横幅、News emoji / 会议 logo、论文分类筛选。

目标站点：[junkailiu7.github.io](https://junkailiu7.github.io/)。目标仓库：[junkailiu7/junkailiu7.github.io](https://github.com/junkailiu7/junkailiu7.github.io)。是否完成部署以仓库 Actions 结果为准。当前包含 11 篇论文，其中 7 篇医学影像论文使用 18 张轮播图；本人照片保留空位。来源说明见 [docs/SOURCES.md](docs/SOURCES.md)。

## 本地预览

### 直接双击预览

安装依赖后，按顺序生成单文件预览；修改源码或 JSON 后也需重新生成：

```powershell
npm run build
npm run build:standalone
```

然后双击本目录的 **`Homepage-preview.html`**，无需启动服务器。此生成文件不提交到仓库，内嵌 JavaScript、CSS、字体、图片和 CV PDF；外部 Paper / Project / Code 链接仍需要网络。

### 运行 React / Vite 源码

建议安装 Node.js 22 LTS，在本目录打开终端：

```powershell
npm ci
npm run dev
```

打开终端显示的本地地址。开发服务器会在内容修改后自动更新，按 `Ctrl+C` 可停止。

测试、构建与预览构建结果：

```powershell
npm test
npm run build
npm run preview
```

`npm run build` 生成 `dist/`。构建后的 `dist/index.html` 应通过 HTTP 服务或 GitHub Pages 打开；双击查看请使用 `Homepage-preview.html`。开发和构建前会自动校验配置，也可单独执行 `npm run validate:config`。

本次浏览器检查覆盖了 HTTP 预览在 1440 / 768 / 390 像素视口下的横向溢出、论文筛选、计数和菜单。浏览器工具的 URL 安全策略不允许打开 `file://`，因此没有直接自动验证双击单文件预览的场景。

## 常用内容在哪里修改

| 内容 | 文件 |
| --- | --- |
| 姓名、照片、CV、社交链接 | `config/hero.json` |
| 自我介绍 | `config/about.json` |
| News | `config/news.json` |
| 全部论文与分类 | `config/publications.json` |
| 教育、学术服务 | `config/education.json`、`config/service.json` |
| 网站标题、简介、版权姓名 | `config/site.json` |
| 访客统计配置与启用步骤 | `config/visitors.json`、[VISITOR-SETUP.md](docs/VISITOR-SETUP.md) |
| 基础主题颜色 | `config/theme.jsonc` |
| 实习横幅 | `src/components/About.jsx` |
| Research Interests 的阶段、主题与论文映射 | `src/data/researchInterests.js` |
| Research Interests 能力面板 | `src/components/ResearchInterests.jsx` |
| 页面组件和样式 | `src/components/`、`src/css/` |
| 配置格式及校验规则 | `config/README.md`、`config/schemas/` |

JSON 不支持注释或尾部逗号。修改后运行 `npm run validate:config` 检查字段与格式。

Education 使用左右交错的中轴时间线，手机上自动改为单列。Academic Service 按 Conference Reviewer / Journal Reviewer 分组，桌面端期刊列表分为两列。Selected Awards 已从页面移除，原始配置保留但停用。

页面背景为白色。论文筛选按钮使用绿—蓝—紫渐变，每篇论文为独立圆角卡片，悬停或键盘聚焦时上浮并显示顶部渐变线条。

## 添加本人照片

当前 `config/hero.json` 的 `profileImage` 为 `null`。把照片放到 `src/assets/profile.jpg`，然后仅将对应字段改为：

```json
"profileImage": "assets/profile.jpg"
```

配置路径从 `assets/` 开始，不要写 `src/assets/`、Windows 绝对路径或 `file:///`。暂不展示时恢复为 `null`。

## 添加论文图片和链接

七篇医学影像论文共使用 18 张图片，按各自论文图序自动轮播。原图保存在 `src/assets/publications/`，发布时使用 `src/assets/publication-slides/` 中的轻量 WebP，原图不参与网页打包。图序与核实来源见 [PUBLICATION-SLIDES.md](docs/PUBLICATION-SLIDES.md)。

1. 将新的 PNG / JPEG 原图放入 `src/assets/publications/`，运行 `node scripts/prepare-publication-images.mjs`。
2. 在 `config/publications.json` 对应论文中配置 `slides`，数组顺序就是播放顺序；例如：

```json
"slides": [
  { "asset": "assets/publication-slides/CardioFAD_Teaser.webp", "alt": "CardioFAD overview", "label": "Overview" },
  { "asset": "assets/publication-slides/CardioFAD_Framework.webp", "alt": "CardioFAD framework", "label": "Framework" }
]
```

轮播每 4 秒自动循环切换，使用约 450 毫秒淡入淡出；不显示播放按钮、前后箭头、圆点或页码等控件，鼠标悬停时也继续播放。图片离开屏幕或页面进入后台时暂停；开启减少动态效果偏好时不自动播放，也不使用淡入淡出。固定图框完整显示图片，不裁剪或随图片尺寸跳动。单张图静态显示，缺图保留空位。

Project 图标使用用户提供的 `src/assets/logos/project-page.svg`，24 px 图框中的可见图形与其他 20 px 资源图标相近。

资源链接字段如下，仅展示部分字段，不要用示例覆盖整条论文数据：

```json
{
  "link": "https://arxiv.org/abs/2610.19050",
  "projectUrl": "https://cardiofad.github.io/",
  "codeUrl": "https://github.com/JK-Liu7/CardioFAD"
}
```

- `link` 对应 Paper，`projectUrl` 对应 Project，`codeUrl` 对应 Code。
- 全部 11 篇均有 Paper；其中 10 篇提供 Code，LayersReg 暂未核实独立代码地址。Project 为 CardioFAD、CoPeDiT、SPIRA、VolumeProbe、MeDUET 显示。
- 没有 Project 的条目保持缺省，无需填空链接或推测地址。
- 标题、作者和 venue 修改时，也应同步更新 `citation` 引用文本。

## 论文分类的含义

默认显示 **7 篇 Medical Imaging 论文**，其中 LayersReg 使用 `medicalLast: true` 固定在此分类最后。在 Area 行选择 **All Publications** 查看全部 11 篇，选择 **Other Publications** 查看其他 4 篇。All Publications 仍按年份排序。

Contribution、Time、Topic、Area 每行单选，不同行条件同时生效。Contribution 中的 All 只清除贡献条件，不改变展示范围。`Reset filters` 恢复默认 7 篇；空结果中的 `Show all publications` 会清除条件并显示全部 11 篇。

- **Highlights**：CardioFAD、CoPeDiT、VolumeProbe，共 3 篇。
- **Lead Contributions**：全部论文中有 9 篇第一作者或共同一作论文。
- **Others**：另外 2 篇共同作者论文。
- Topic 共 7 类：Video Generation、Image Generation、Diffusion Models、Autoregressive Models、Self-supervised Learning、Graph Learning、Image Registration。
- `area` 控制默认展示集合；`group` 保留原有研究方向元数据。论文来源见 [SOURCES.md](docs/SOURCES.md)。

## 更新 CV 与 News

Research Interests 只保留能力视图，以 Image Generation、Video Generation、Representation Learning 三个面板展示六篇生成模型与表征学习相关论文，不包含 Bioinformatics，也不再显示视图切换按钮。悬停或键盘聚焦论文会高亮它所属的阶段，并显示简短介绍；点击打开对应项目或论文页面。此处按贡献组织现有工作，不表示它们构成一个共同系统。

CV 为 **`src/assets/Junkai_Liu_CV.pdf`**，来自用户提供的 `main-charter.pdf`。替换此 PDF 并保持文件名即可更新下载内容；个人信息、论文、News 不会自动从新 PDF 同步。

News 录用月份按用户补充更新：NeurIPS 2026.10、TMLR 2026.08、MICCAI 2025.06；SPIRA / MeDUET 预印本新闻采用公开 arXiv 页面月份，博士入学时间来自简历。Logo 位于 `src/assets/logos/`，来源见 [SOURCES.md](docs/SOURCES.md)。

## 访客地球

右侧内容栏末尾的点阵地球支持拖动和方向键旋转，与上方章节左右对齐。访客统计的启用目标是生产域名和 namespace `junkailiu7.github.io`；只在正式 HTTPS 域名访问时记录，本地预览不计数。上线浏览器计数仍待验证，没有有效数据时显示空态，不使用演示访客数。配置与计数口径见 [VISITOR-SETUP.md](docs/VISITOR-SETUP.md)。启用后，GitHub Pages 工作流可在每日构建时刷新国家分布快照。

## 发布到 GitHub Pages

目标仓库为 [junkailiu7/junkailiu7.github.io](https://github.com/junkailiu7/junkailiu7.github.io)，目标站点为 [https://junkailiu7.github.io/](https://junkailiu7.github.io/)。本地 `origin` 应指向此仓库；`upstream` 仅用于记录模板来源。

`.github/workflows/deploy-pages.yml` 使用 GitHub Actions 构建和部署：

1. 在目标仓库的 **Settings → Pages → Build and deployment** 选择 **GitHub Actions**。
2. 提交更新后执行 `git push origin main`，自动触发部署工作流。
3. 工作流运行 `npm ci`、lint、测试和构建，再部署 `dist/`。在 **Actions** 中确认构建及部署任务均成功；也可手动运行该工作流。

Vite 使用 `base: './'` 相对资源路径。当前目标是账号主页地址，无需自定义域名或 `CNAME`。更新站点元信息时修改 `config/site.json`。

## 模板与版权

模板基线为提交 `763fd7a64c2fbc9434dc6f04f4e0f64561faaee2`。保留原 MIT [LICENSE](LICENSE) 与软件版权声明。

MIT 许可适用于网站代码，不会把个人照片、简历、论文图片或会议 logo 自动变为可复用素材。个人内容与第三方标识归各自权利人所有，见 [CONTENT-LICENSE.md](CONTENT-LICENSE.md) 和 [docs/SOURCES.md](docs/SOURCES.md)。
