# PokéCatch Pro

非官方 Chrome MV3 只读游戏分析助手 · **0.4.0** · React / TypeScript / Vite

本项目与 Pokémon、Nintendo、Game Freak 和 PokéCatch 官方无隶属关系，未获官方背书。
所有账号计算在本机完成，不需要付费 API 或服务器。

## 安装（无需编译）

1. [点击下载完整仓库 ZIP](https://github.com/FaithTomorrow/pokecatch-pro/archive/refs/heads/main.zip)，解压到固定文件夹。也可以在仓库主页选择 **Code → Download ZIP**。
2. 打开 Chrome 的 `chrome://extensions`，启用右上角「开发者模式」，点击「加载已解压的扩展程序」。
3. **选择解压目录里的 `pokecatch-pro-main/dist` 文件夹，不要选仓库根目录。** dist 内应同时包含 manifest.json、background.js、content.js、sidepanel.html 和 assets 文件夹。
4. 在 Chrome 116+ 打开 https://pokecatch-online.app/，进入游戏并等待保存，然后刷新游戏页面。
5. 点击扩展工具栏图标打开侧边栏，点击右上角刷新。默认仅从当前活动游戏标签页读取数据。

**以前下载的仓库 ZIP 没有 dist，请重新下载。** 根目录的 manifest.json 是构建配置，直接加载根目录会因缺少编译后的脚本而失败。不要双击 sidepanel.html，也不能把 ZIP 直接加载到 Chrome。

另一种下载方式是 [Actions 构建产物](https://github.com/FaithTomorrow/pokecatch-pro/actions)（需要 GitHub 登录）：下载成功运行中的 pokecatch-pro-v0.4.0 artifact，解压外层 artifact，再解压里面的扩展 ZIP，加载内层含 manifest.json 的目录。

无需粘贴存档或运行控制台脚本；不修改游戏数据。当前没有 Chrome 商店或 GitHub Release 发行页。

## 从旧版本升级

如果之前加载的是当前项目的 dist，在 chrome://extensions 找到 PokéCatch Pro，点击重新加载，然后刷新游戏官网并重新打开侧边栏。在「工具 → 设置 → 兼容性与功能状态」确认 v0.4.0。
如果之前从独立解压目录安装，用 0.4.0 ZIP 的内容替换该目录后重新加载；不要同时启用两份扩展。无需修改或迁移游戏存档。

## 功能与状态

|模块|0.4.0 状态|
|---|---|
|真实数据读取|已实现；白名单解析，只保留所需字段|
|Mega 石|已实现；32 种 / 63 个渠道可掉落版本，普通与闪光、已有状态、地点与条件|
|计数显示|当前有效计数、累计掉落序号、剩余有效次数，三者明确区分|
|特殊逻辑|X/Y 共享候选池；路卡利欧固定闪光；Spot 冷却说明与待领取阻断|
|UI|深浅主题、搜索、版本/渠道/未拥有筛选、排序、临近 ≤5 次提醒|
|孵蛋|已有蛋状态、计数、客户端树果规则对照；在线未决蛋与未来闪光序号不预测|
|实际持有列表|普通 / fmt=2 存档，队伍、PC、培育屋、探险；位于宝可梦培养页|
|野外闪光|固定地区、固定树果条件的序列推算；条件变化需重新计算|
|推图与配队|实际持有成员的属性克制、等级差距与候选排序；非战斗模拟|
|图鉴 / 神兽|历史收录、闪光进度、地区筛选与候选地点|
|资源|实际金币与物品清单；不推算未记录的历史收益|
|仍待验证|在线未来闪光蛋、完整技能战斗模拟、最优练级路线与收益历史|

收集百分比只针对预测覆盖集合，不是游戏全图鉴。所有掉落结果是满足卡片所列条件后的预测。
未自动判定当前队伍、天气、地图、卡洛斯解锁状态；这些是用户实际刷取前必须满足的条件。
阵容参考只从实际持有的队伍 / PC 筛选，排除已知 HP 为 0 的成员；不将属性评分冒充胜率。

## 截图

以下来自真实加载的扩展 UI，输入为**合成测试存档，非真实玩家数据**。

|深色|浅色|
|---|---|
|![深色合成测试截图](docs/screenshots/v0.4.0/overview-dark.png)|![浅色合成测试截图](docs/screenshots/v0.4.0/overview-light.png)|

[持有列表截图](docs/screenshots/v0.4.0/roster-dark.png) · [Mega 截图](docs/screenshots/v0.4.0/mega-dark.png)

使用原创几何图标，不分发未获授权的宝可梦美术。

## 兼容与算法

调研时间 2026-12-10；适配资源 `app.4a1547283b.js` / 构建 `095768bf4e`。
未知版本停止预测，不能通过关闭警告强行计算。
当前游戏与用户 TXT 有明显差异：章节基础掉率 5%→3%，部分野外 5%→3%，黑鲁加 2.5%→1.5%，艾路雷朵 Spot 队伍要求修正。
TXT profile 仅用于原脚本回归，实际 UI 使用 current profile。
已静态核对公开代码，且完成原脚本/当前函数合成对照；尚未以真实玩家账号完成掉落实战验收。
详细 Mega 来源见 [研究记录](docs/RESEARCH.md)，新增机制与 48 组官网孵化函数对照见 [0.2.0 孵蛋调查](docs/EGGS_020.md)。

**当前游戏有服务器开蛋判定。** 本扩展不调用该接口：只有已保存的 so/shiny 和可验证旧蛋会显示确定结果，其余明确等待判定。未来第几颗必闪光仍无法确定，树果表仅解释客户端规则。

## 本地开发

Node.js 22.12+，建议 Node 24：

```sh
npm ci
npm run check
npx playwright install chromium
node scripts/smoke.mjs
npm run pack
```

`npm run dev` 只预览 UI，网页开发模式没有 Chrome 扩展数据连接。请使用 dist 测试真实读取。
Rollup 使用官方 WASM 实现，以兼容限制原生 Node 插件加载的 Windows 环境。
构建输出 `dist/`；打包生成 ZIP 及 SHA-256 文件。GitHub Actions 仅构建并保存工作流产物，不创建 Release。

## 实际验收

1. 确认读取时间、版本提示正常；无存档时应该显示异常，而不是示例数据。
2. 选择一颗未拥有石头，记录渠道、计数和剩余次数。只在满足地点/家族/天气/解锁条件下手动游玩。
3. 等待游戏保存后刷新；有效计数应按对应渠道增长，预测累计序号与剩余次数相符。
4. 获得石头后检查已拥有状态；用于 Mega 进化的石头也应计入已拥有。
5. 喷火龙 X/Y 会因共享候选池一起更新；Spot 生成但未领取时显示「待领取」。
6. 在不同游戏标签页/非游戏官网之间切换，旧结果应清空。另一个账号必须重新读取。

7. 打开孵蛋页，对照游戏中的蛋数量、累计孵化数及树果队列。未决在线蛋必须显示“等待服务器判定”，不能显示必闪光序号。
8. 在宝可梦培养页核对持有数量、队伍顺序、PC / 培育屋 / 探险位置；未知格式应提示不可用。

切勿将「剩余有效 Spot 判定」当作普通战斗场数。实验前无需修改游戏数据；本扩展不提供写入功能。

## 项目结构

`src/background` 后台；`content` 只读读取；`sidepanel` React UI；`core` Hash；`adapters` 白名单/版本；
`predictors` 算法/Worker；`battle` 状态；`components` UI；`types` 类型；`locales` 字典；`tests` 合成回归；`docs` 文档。

## 隐私与授权

仅 sidePanel 和官网单域名访问权限。无遥测、无账号上传、无远程执行、无 Cookie/登录令牌访问、无游戏操作。
主题偏好保存于扩展本地；存档快照仅在内存。详见 [PRIVACY](PRIVACY.md) 与 [SECURITY](SECURITY.md)。
官网公开资料未发现明确批准第三方预测插件的规则，不应将本项目视为官方授权。
原创代码 MIT；原 TXT 未附明确许可证，因此不纳入 Git 或安装包。第三方依赖及参考仓库审计见 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)。

## 0.4.0 导航与验证

五个固定入口：总览、预测、队伍、收集、工具。原 11 个模块保留在组内切换。默认只呈现结果，点击条目展开条件和计数；研究与隐私说明集中在设置。支持 300 像素宽度。

见 [0.4.0 算法与边界](docs/RELEASE_040.md) 和 [验证记录](docs/VALIDATION.md)。
