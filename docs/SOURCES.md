# 内容与素材来源

整理日期：2026-12-02。目标站点为 [junkailiu7.github.io](https://junkailiu7.github.io/)，部署状态以仓库 GitHub Actions 结果为准。

## 检查范围

- HTTP 预览已检查 1440 / 768 / 390 像素视口，无横向溢出，并检查了论文筛选、计数与菜单交互。
- `Homepage-preview.html` 为生成的单文件，内嵌 JavaScript、CSS、字体、会议 logo 和 CV PDF。更新命令为先 `npm run build`，再 `npm run build:standalone`。
- 浏览器工具的 URL 安全策略禁止 `file://`，因此未直接自动验证双击该 HTML 的使用场景。上述 HTTP 检查不等同于 `file://` 验证，也不代表所有可能浏览器或设备均已测试。

## 模板

- 仓库：[Anleeno/anleeno-academic](https://github.com/Anleeno/anleeno-academic)。
- 派生基线：[763fd7a64c2fbc9434dc6f04f4e0f64561faaee2](https://github.com/Anleeno/anleeno-academic/tree/763fd7a64c2fbc9434dc6f04f4e0f64561faaee2)。
- 保留 React / Vite、JSON 配置和组件结构；个人内容、配色、News、实习横幅和论文筛选按用户需求调整。
- 原 MIT `LICENSE` 中 Shubo Xu 的软件版权声明保留。代码许可不授予模板作者或第三方个人照片、简历和论文图的使用权。

## 个人内容

主要依据用户提供的简历 `main-charter.pdf`，保存为 `src/assets/Junkai_Liu_CV.pdf`。姓名、教育、作者顺序、论文标题与 venue、奖项和学术服务按简历及相应论文公开页面整理。网页简短研究介绍、论文摘要和分类属于编辑概括，不作为新增履历或实验结果。

2027 Research Internships 横幅来自用户要求。当前保留 11 篇论文：7 篇 Medical Imaging、4 篇 Other Research。七篇医学影像论文使用用户提供的 18 张图片，按论文图序轮播，见 [PUBLICATION-SLIDES.md](PUBLICATION-SLIDES.md)。本人照片仍为 `profileImage: null`；未用模板作者的肖像代替。

USTS 导师包括 Dr. Yijie Ding，三位导师链接均使用用户明确提供的地址。

访客模块参考 [Ce Zhang](https://zhangce01.github.io/) 的点阵地球与统计布局，自行实现 React/Canvas，不复制其访客数或追踪命名空间。地理数据与授权见 [VISITOR-MAP-SOURCES.md](VISITOR-MAP-SOURCES.md)，本站统计启用与验证限制见 [VISITOR-SETUP.md](VISITOR-SETUP.md)。

### 论文链接

| 论文 | Paper | Code | Project |
| --- | --- | --- | --- |
| CardioFAD | [arXiv](https://arxiv.org/abs/2610.19050) | [GitHub](https://github.com/JK-Liu7/CardioFAD) | [Project](https://cardiofad.github.io/) |
| CoPeDiT | [arXiv](https://arxiv.org/abs/2602.18400) | [GitHub](https://github.com/JK-Liu7/CoPeDiT) | [Project](https://copedit.github.io/) |
| SAGCNet | [arXiv](https://arxiv.org/abs/2508.07041) | [GitHub](https://github.com/JK-Liu7/SAGCNet) | 未设置 |
| SPIRA | [arXiv](https://arxiv.org/abs/2611.40158) | [GitHub](https://github.com/JK-Liu7/SPIRA) | [Project](https://spira-project.github.io/) |
| VolumeProbe | [arXiv](https://arxiv.org/abs/2610.13915) | [GitHub](https://github.com/JK-Liu7/VolumeProbe) | [Project](https://volumeprobe.github.io/) |
| MeDUET | [arXiv](https://arxiv.org/abs/2602.17901) | [GitHub](https://github.com/JK-Liu7/MeDUET) | [Project](https://meduet.github.io/) |
| LayersReg | [arXiv](https://arxiv.org/abs/2606.26647) | 未设置 | 未设置 |
| DrugXAS | [DOI](https://doi.org/10.1109/TETCI.2025.3616045) | [GitHub](https://github.com/JK-Liu7/DrugXAS) | 未设置 |
| DRMAHGC | [DOI](https://doi.org/10.1016/j.inffus.2024.102563) | [GitHub](https://github.com/JK-Liu7/DRMAHGC) | 未设置 |
| AttentionMGT-DTA | [DOI](https://doi.org/10.1016/j.neunet.2023.11.018) | [GitHub](https://github.com/JK-Liu7/AttentionMGT-DTA) | 未设置 |
| AMDGT | [DOI](https://doi.org/10.1016/j.knosys.2023.111329) | [GitHub](https://github.com/JK-Liu7/AMDGT) | 未设置 |

网址来自简历、既有项目资料及相应公开页面。此表记录当前配置入口，不承诺外部服务永久可用。未提供项目页的论文没有填写推测网址。

### News 日期精度

| 新闻 | 日期 | 依据 |
| --- | --- | --- |
| SPIRA 预印本 | 2026.11 | [arXiv 公开页面](https://arxiv.org/abs/2611.40158) |
| CardioFAD / VolumeProbe，NeurIPS 2026 | 2026.10 | 用户于 2026-12-01 明确提供 |
| CoPeDiT，TMLR 2026 | 2026.08 | 用户于 2026-12-01 明确提供 |
| MeDUET 预印本 | 2026.02 | [arXiv 公开页面](https://arxiv.org/abs/2602.17901) |
| SAGCNet，MICCAI 2025 | 2025.06 | 用户于 2026-12-01 明确提供 |
| University of Birmingham 博士入学 | 2024.09 | 简历教育经历 |

### 分类规则

- Highlights 是编辑选择：CardioFAD、CoPeDiT、VolumeProbe，不表示获奖、spotlight 或 oral。
- Lead Contributions 共 9 篇；AttentionMGT-DTA 和 LayersReg 为 Others，共 2 篇。
- Topic 依据研究内容设置，用于导航，不作为论文正式关键词或贡献证明。
- 当前每行单选、跨行 AND，与参考站的多选逻辑不完全相同。

## 设计参考

用户提供的截图仅作为样式参考；截图中的其他作者履历、新闻、论文不属于 Junkai Liu 的事实依据。

| 参考 | 采用的设计要素 |
| --- | --- |
| [Jiale Wang](https://wangjiale.xyz/index.html) | News 日期、emoji、句内会议 logo |
| [Runjia Zeng](https://runjia.tech/) | Publications 的 Contribution / Time / Topic / Interest 分类行与数量 |
| [Chenguo Lin](https://chenguolin.github.io/) | 彩色边缘横幅、粗体标题与说明文字 |
| [Ce Zhang](https://zhangce01.github.io/) | 实习机会横幅及 Email / CV 入口 |
| [Jun Cen](https://cen-jun.com/) | Education 中轴左右交错时间线；Academic Service 按用户所附截图调整为分组列表，使用自己的学校及审稿记录 |
| [Gaole Dai](https://daviddaiiiii.github.io/) | Publication 独立圆角卡片、悬停提升和顶部渐变线条 |
| [Shoubin Yu](https://yui010206.github.io/) | Research Interests 按能力、主题和论文组织的参考；当前按用户要求仅保留三个能力面板，内容使用 Junkai Liu 自己的六篇生成与表征学习工作 |

绿—蓝—紫配色及较高饱和度来自用户要求。参考作者的毕业时间、机构、求职类型和个人新闻未移植。

## 官方会议与期刊标识

以下素材识别对应论文 venue，保留原始配色，未以生成模型重新绘制。标识和商标属于各机构，网站软件的 MIT 许可不改变这些权利。

| 本地文件 | 官方页面 | 原始资产 |
| --- | --- | --- |
| `src/assets/logos/neurips.svg` | [NeurIPS](https://neurips.cc/) | [NeurIPS-logo.svg](https://neurips.cc/static/core/img/NeurIPS-logo.svg) |
| `src/assets/logos/tmlr.jpg` | [TMLR](https://www.jmlr.org/tmlr/) | [tmlr.jpg](https://www.jmlr.org/tmlr/img/tmlr.jpg) |
| `src/assets/logos/miccai2025.png` | [MICCAI 2025](https://conferences.miccai.org/2025/en/) | [miccai2025-mobile-logo.png](https://conferences.miccai.org/2025/files/images/layout/en/miccai2025-mobile-logo.png) |

Education 的三校校徽来源与原图核验记录见 [EDUCATION-LOGOS.md](EDUCATION-LOGOS.md)。

Logo 在 News 中与对应 venue 文字链接同时出现。本人照片保留空位；后续添加或替换图片时应保留各自必要的来源或版权说明。

2026-12-02：文字悬停强调参考 Gaole Dai 主页；Project 使用用户截图的 🌐 彩色地球符号（参考 https://tidalharley.github.io/）。导航使用白底、浅绿蓝紫渐变边框与短下划线，参考用户截图及本地 SPIRA 页面。
