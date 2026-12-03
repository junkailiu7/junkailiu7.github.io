# Education 学校标识来源

获取日期：2026-12-01。以下标识下载自对应学校官方网站，未重新绘制、生成、裁剪或改色。校名仍以用户简历为准；添加标识不改变其学历、日期或学校名称。各校对其标识保留相应权利，网站代码的 MIT 许可不授予这些标识的额外权利。

| 学校 | 本地文件 | 官方来源 |
| --- | --- | --- |
| University of Birmingham | `src/assets/logos/uni-birmingham.png` | [官方主页](https://www.birmingham.ac.uk/)所引用的 [512 × 512 PNG 校徽](https://www.birmingham.ac.uk/_s1t51Q_1ec5bc30-c25a-40dd-b868-a8f016e0da87/static/img/icons/favicon-512x512.png) |
| Suzhou University of Science and Technology | `src/assets/logos/uni-usts.jpg` | [官方校歌校徽页面](https://www.usts.edu.cn/xxgk/xgxh.htm)的 [官方 JPG](https://www.usts.edu.cn/__local/9/3A/9F/B8D76BE9E703B9C9903B96EDB95_F58EF816_3E65F.jpg?e=.jpg)；复用简历目录已保留的原图，见下方说明 |
| Suzhou University of Technology | `src/assets/logos/uni-szut-crest.png` | [官方校标校徽页面](https://www.szut.edu.cn/dxwh/xbxh.htm)的 [圆形校徽 PNG](https://www.szut.edu.cn/__local/2/FF/99/1EA4B2400ED9D7AB7C77B7CD397_88421994_5183.png) |
| Suzhou University of Technology，备选横向版本（不参与构建） | `docs/reference-assets/uni-szut.png` | [官方英文主页](https://en.szut.edu.cn/)的 [logo.png](https://en.szut.edu.cn/images/logo.png) |
| Suzhou University of Technology，备选较大横向版本（不参与构建） | `docs/reference-assets/uni-szut-main.png` | [官方中文主页](https://www.szut.edu.cn/)的 [logo.png](https://www.szut.edu.cn/images/logo.png) |

`uni-birmingham.png` 是透明背景的彩色盾形校徽。`uni-usts.jpg` 是白底蓝色圆形校徽（858 × 774）。`uni-szut-crest.png` 是透明背景深蓝色圆形校徽，适合时间线的小尺寸标识位。三者均应保留原始比例。

两个备选 SZUT 横向文件是透明背景的**白色**校徽与校名，仅适合深色背景。英文站版本为 292 × 72，中文站版本为 436 × 108；Education 只使用 `uni-szut-crest.png` 圆形版本即可。横向备选留在 `docs/reference-assets/` 作为来源参考，避免被 `src/assets/` 的资源导入规则打入站点。

### USTS 原图核验

本次 USTS 官网及多个官方子站请求返回 504、488 或超时，因此复用了用户简历目录 `assets/SUST_official_logo.jpg`，其 `assets/logo_provenance.json` 记录准备日期 2026-11-30、上述官方来源及 SHA-256。复制后的文件与来源记录一致：

```text
92f3bf4ad309d84e335db264cc0a823508807055ef0c1e40dd66ab21d0c730e5
```

该文件已目视核对学校中英文名称。没有使用同目录中被来源记录标记为存在条纹问题的 `SUST_official_identity_page.png`。

## 学校身份核对

- [Suzhou University of Technology 官方简介](https://en.szut.edu.cn/About_SZUT/SZUT.htm)明确使用该英文名，并说明该名称于 2025 年启用。主页沿用用户 CV 的现校名，没有擅自改为另一所学校，也没有改动本科就读日期。
- [Suzhou University of Science and Technology 学校章程](https://xxgk.usts.edu.cn/index/jbxx/xxzcjzddgxgzzd/xxzc.htm)明确英文名称，与 Suzhou University of Technology 不同。因此未互换两校校徽。
- USTS 与 SZUT 使用各自校徽，不能互换。

以上是学校标识。用户本人照片和论文配图仍按要求留空。
