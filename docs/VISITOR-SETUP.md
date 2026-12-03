# Visitor statistics

本站访客统计的目标配置为 `enabled: true`，生产域名和 namespace 均为 `junkailiu7.github.io`；**上线浏览器计数仍待验证**。初始快照为 `total: 0`、空国家列表和 `updatedAt: null`，没有写入演示访客数。早期外部检查曾返回 HTTP 403；2026-12-02 对本站 namespace 的只读 `GET /get/junkailiu7.github.io/total` 返回 HTTP 404，响应为 `{"error":"Key not found"}`，表示该 counter 尚不存在。此次检查未发送 `hit` 或创建计数器，不等于已验证浏览器计数可用。单元测试使用注入的网络 mock，不能作为真实访客数据或线上验证结果。

## 生产配置与发布

在 `config/visitors.json` 使用以下目标配置后，重新构建并发布到本站域名：

```json
{
  "enabled": true,
  "productionHost": "junkailiu7.github.io",
  "namespace": "junkailiu7.github.io",
  "apiBase": "https://abacus.jasoncameron.dev"
}
```

`productionHost` 只写小写 hostname，不包含协议、路径或端口。namespace 使用 3–64 个字母、数字、下划线、连字符或句点。项目路径不影响主机匹配，同一域名上的其他项目如需独立统计，应使用不同 namespace。文档中的配置不会自行创建 counter；首次符合条件的正式站点访问才会尝试真实计数，实际是否成功以 API 响应和页面结果为准。

只有 `enabled: true` 且浏览器以 **HTTPS、无自定义端口、准确匹配 productionHost** 打开时才发出网络请求。`file://`、localhost、IP 地址、本地开发服务器及不同域名的预览均只显示已保存快照；即使误把 localhost 配为 productionHost，也不会计数。关闭配置后同样不会联系 Abacus 或 GeoJS。

## 计数口径与数据

浏览器按 **UTC 日期** 用 localStorage 记住 total 和 country 两次请求的成功状态，每个浏览器每天最多各执行一次成功计数。total 成功后立即标记；国家识别失败时不会再次增加 total。React StrictMode、并发挂载和重渲染共用当天 Promise，不重复发送 hit。支持 Web Locks 的浏览器会串行同一计数任务，减少跨标签页竞争。无法写入 localStorage 时只读 total，不计数、不查询 GeoJS。

这属于尽力而为的浏览器日访问统计，不是独立自然人数。清除存储、不同设备、部分浏览器的跨标签竞争，以及服务已接收请求但响应丢失等情况会影响去重；Abacus 的公开 hit 接口也不能提供防刷或审计保证。一次失败在当前页面不会自动重试；重新打开页面后，仅未成功标记的步骤可以重试。

GeoJS 仅用于读取两位国家代码。代码不保存、不显示、不转发 GeoJS 响应中的 IP，也不请求城市或个人经纬度；localStorage 只存成功日期。第三方服务处理网络请求时仍会接收访客 IP。地图经纬度来自 `src/data/countryCenters.json` 的静态国家中心，与个人位置无关。快照只保存总数、国家代码、汇总计数及更新时间。

浏览器请求量保持精简：读或增加 total，并在当天未成功记录国家时查询 GeoJS、增加该国家 counter。其他国家的完整分布来自构建时快照；浏览器不会逐一查询所有国家。`updatedAt` 表示本次 total 数据更新时间，`countrySnapshotUpdatedAt` 表示完整国家分布快照时间，`currentCountryUpdatedAt`（如有）表示当前国家计数已刷新。

## 只读收集国家分布

配置启用后运行：

```powershell
node scripts/collect-visitor-stats.mjs
```

收集器读取 `total` 和每个 `country-XX` counter，**只使用 get，不使用 hit**。国家列表来自 `src/data/countryCenters.json`；请求之间至少等待 500 ms，约 175 个国家需约 90 秒加网络耗时。HTTP 404 表示 counter 尚不存在，按 0 处理。HTTP 403、429、超时或非法返回值都会使整个收集失败，并保留原快照。

只有全部请求成功，才将完整结果原子替换到 `src/data/visitorStats.json`；不会覆盖为部分结果。配置关闭时脚本立即退出，不发请求也不改快照。收集成功后应重新构建/部署，使网页包含新快照。

GitHub Pages 工作流会在构建前执行 `npm run collect:visitors`，并提供每日 06:17 UTC 的构建计划。配置关闭时收集器直接退出；启用后，外部统计服务失败也不阻止主页发布，而是沿用仓库已有快照。推送 `main` 或手动运行 Actions 可触发构建，实际执行状态以仓库 Actions 为准；真实数据接入仍需配置本站域名、启用统计并发布。

## 模块接口

```js
const stats = await loadVisitorStats(config, snapshot, countryCenters);
// {
//   total: number | null,
//   countries: [{ code, name, lat, lon, count }],
//   updatedAt: string | null,
//   source: 'snapshot' | 'live',
//   status: 'disabled' | 'local' | 'ready' | 'unavailable',
//   countrySnapshotUpdatedAt: string | null,
//   currentCountryUpdatedAt?: string,
//   countryStatus?: 'unavailable'
// }
```

可选第 4 参数仅供依赖注入，支持 `fetch`、`location`、`storage`、`now`、`cache` 和 `locks`。正常 UI 直接传三个参数即可。外部服务失败时使用有效快照；无有效 total 时为 `null`，不会捏造计数。

## 参考与验证

- [Abacus 官方 API 文档](https://v2.jasoncameron.dev/abacus/)：`/get/:namespace/:key` 读取，`/hit/:namespace/:key` 加一；响应使用 `value`，get 404 表示缺失，限制为每 IP 每 10 秒 30 次请求。
- [GeoJS country endpoint](https://www.geojs.io/docs/v1/endpoints/country/)：`https://get.geojs.io/v1/ip/country.json` 返回国家代码；本实现只读取 `country` 字段。
- 本地测试：`node --test scripts/visitor-stats.test.js`。这些测试不访问生产 API，也不会生成真实访客记录。
