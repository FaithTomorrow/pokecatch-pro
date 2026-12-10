# 贡献

Node.js 22.12+（建议 24），运行 `npm ci`、`npm run check`、`npm run pack`。
所有测试使用合成数据。新增算法必须记录公开来源、构建指纹、验证证据、计数单位与适用条件。
不得将未知算法、启发式结果或模拟数据标为真实预测；不得加入游戏写入、自动战斗或遥测。
新资源版本须重新核对，添加对照测试，再修改适配器白名单。
修改 UI 后运行 `node scripts/smoke.mjs`；需要先安装 Playwright Chromium。
贡献原创代码采用 MIT；第三方代码必须核对许可证并更新 THIRD_PARTY_NOTICES.md。
