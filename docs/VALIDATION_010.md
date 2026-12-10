# 本地验证与发布检查

日期：2026-12-09（Asia/Shanghai）。产物版本：0.1.0。

## 自动化测试

`npm run test`：**130 项通过**。

- 存档直接/双编码/state/data 包装、损坏与缺失、异常计数/持有量、最小字段投影。
- 104 组 Hash 原脚本对照（含空串、中文和 UTF-16 代理对）。
- 6 个合成账号的全部 Mega 渠道/普通闪光结果与原 TXT 输出一致。
- 3 个合成账号、128 个当前官网野外/Spot 函数输出事件一致。
- 当前掉率、已使用持有量、喷火龙 X/Y 共享计数、路卡利欧固定闪光、Spot 待领取。
- 未知版本拒绝、搜索上限、不修改输入。

原始 TXT 的对照向量在本地直接执行其完整 IIFE 得到，冻结 JSON 纳入测试；原始 TXT 不重新发布。
官网 X/B 的依赖替身仅模拟 storage/owned/give/region gate，随机函数来自所检查的公开实现。
上述验证不等于真实账号战斗掉落实测。

## 构建与依赖

- `npm ci` 从锁文件安装成功。
- `npm run check`：TypeScript 严格检查、Vite、esbuild、MV3 入口/权限检查通过。
- `npm audit`：0 个已报告漏洞（本次锁文件）；生产与开发依赖均检查。
- Windows 原生 Rollup 模块受到应用控制策略限制，改用官方 `@rollup/wasm-node`，未绕过操作系统策略。
- `dist/` 包含 HTML、React/CSS、计算 Worker、后台、内容脚本、manifest 与许可/隐私文档。

## 浏览器集成

`node scripts/smoke.mjs`：**通过**。
使用独立临时 Chromium profile，通过正式加载扩展的方式测试；游戏官网请求拦截为合成页面，不访问真实账号。

- MV3 后台 service worker 启动。
- 真正的 chrome.tabs → 内容脚本消息链路与白名单存档读取。
- 实际扩展页面渲染、计算 Worker 与预测列表。
- 搜索、普通/闪光筛选、深浅主题。
- 300px 窄屏无横向溢出。
- 孵蛋显示算法待验证，未知资源版本停止预测，缺失存档报错。
- 读取前后存档文本完全相同；无浏览器 pageerror。
- 生成并人工查看深浅两张截图；截图明确标注合成数据。

自动化将 sidepanel.html 作为扩展页面打开测试，尚未自动验证 Chrome 原生侧边栏容器的工具栏点击/关闭行为。
该行为及真实玩家掉落实测在 README 的安装/实际验收步骤中继续验证。

## 安装 ZIP

`npm run pack`：生成 `pokecatch-pro-v0.1.0.zip` 与 `.sha256`。
解压检查：**10 个文件逐字节匹配 dist**，manifest 位于 ZIP 根目录。
未包含 node_modules、原始 TXT、官网 bundle、测试存档、登录信息或研发工具。
ZIP 必须解压后通过 Chrome「加载已解压的扩展程序」安装。

## GitHub 发布准备

已初始化本地 Git main 分支，提供双语 README、MIT、CHANGELOG、SECURITY、PRIVACY、CONTRIBUTING、第三方声明与 CI。
未配置远程仓库，未上传代码，未发布 Release。当前环境没有 Git 作者身份配置，未代填个人身份或创建初始提交。
CI 文件本地已准备，但尚未在 GitHub 托管执行；不能称为远程 CI 已通过。
正式公开发布前仍须由所有者确认发布和自行确认参考算法/网站规则的适用边界。
