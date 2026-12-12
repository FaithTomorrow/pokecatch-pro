# 维护指南

## 数据流

Chrome 工具栏 action → sidePanel → 当前活动标签页消息 → 隔离世界 content script → 指定 localStorage 键 → adapter → 最小 Snapshot → 本地 Worker → React 卡片。
后台仅配置侧边栏行为，不保存存档。Worker 仅计算，不使用网络。未知版本按功能降级，只有显式开启旧规则估算才调用 Worker；自动任务仍按已核验指纹阻断。见 COMPATIBILITY_MODES.md。
所有失败都会清空旧预测；标签页激活切换和来源标签页导航也清空旧数据，避免误认为其他账号的结果。

## 新版本适配

1. 从官网公开 HTML 与 boot 确定资源名，记录日期、BUILD、SHA-256。
2. 逐项核对 Hash 常数、种子字符串、计数消费时机、掉率、候选池、已拥有规则、前置门槛和 pending 状态。
3. 更新 catalog / profile 与 docs，不只更新资源白名单。
4. 使用合成输入重新生成对照，不提交官网完整源码或任何真实存档。
5. 执行 `npm run check` 与浏览器 smoke，检查 screenshots。
6. 修改版本号、CHANGELOG、README；构建、打包并验证 ZIP。

## 原始脚本一致性

fixtures/original-vectors.json 来自用户 TXT 完整脚本的输出；测试仅比较其输出的掉落序号、剩余次数与持有/不可得状态。
TXT 附加的“连续两次普通”诊断未作为本版 UI 功能，未声称它已测试。
current-vectors.json 为当前公开 X/B 函数隔离执行结果；与 TXT 的旧掉率对照分别保存。

## 当前范围

0.3.0 继续使用白名单投影，新增 dex、wildN、money/items、当前敌方及 hp。collection 核对形态收录；matchups 只提供属性/等级启发式，不是完整战斗模拟。研究边界见 RELEASE_030.md。
孵蛋新数据独立适配失败时不阻断 Mega。未来版本不得把在线未判定蛋的本地 Hash 当成确定结果；详见 EGGS_020.md。
若无法验证，继续显示明确开发状态。不要添加随机演示账号作为默认数据。
框架支持 locale 字典；尚未提供英文 UI，英文 README 不代表界面已翻译。
