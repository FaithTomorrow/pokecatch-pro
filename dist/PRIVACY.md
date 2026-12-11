# 隐私说明 / Privacy

扩展仅读取 https://pokecatch-online.app/ 页面 localStorage 的 `gachamon-save-v1`。
在内容脚本内解析、验证并只返回以下必要字段：

- trainer.id / since 与 Mega 计数、持有、待领取字段；
- 蛋的 uid/id/k/shiny/so/sp/bx/laidAt/hatchAt，产蛋/孵化计数、进度、树果队列及 belue-berry 库存；
- 实际持有宝可梦的 uid/id/level/shiny/egg/rank/hp、存放位置和出战顺序。

- 图鉴编号与闪光标记、wildN（或旧档 stats.battles 回退）、money 与合法数字物品数量；
- 当前冒险章节 / 地点 / 特殊模式标记、敌方编号与等级。

不导出原训练家信息、谱系、服务器签名或原始物品对象。UID 用于去重/旧蛋判定，不在界面展示。
孵化服务器结果只展示已经保存在游戏存档中的 so，不主动查询服务器、不读取登录状态。
不枚举其他存储键，不读取登录令牌、Cookie、密码；不访问游戏全局函数。
不直接写游戏存档、不改变爆率、不上传、不遥测、不请求远程代码或图片。默认关闭自动操作。附加助手显式开启后，会点击游戏原生地图、进入和重试按钮，游戏自身会执行战斗、捕获并保存进度。

存档快照和计算结果仅保存在内容脚本处理过程及侧边栏内存；Mega Worker 只接收种子和 Mega 字段。关闭后释放。只把主题偏好写入扩展自己的 localStorage。
自动刷新默认关闭，打开后每 15 秒仅在侧边栏存活期间读取当前游戏标签页。
自动任务额外在内容脚本内读取 roam 的位置/捕获标记、adv 的节点/解锁/待选择状态，以及 Mega 持有量；不向外传递完整存档。任务账号标识和控制状态只留在内存。天气读取当前页面 #arena / #scene-bar 的公开显示属性。

仅申请 sidePanel 和官网单域名访问范围。无需 storage、cookies、scripting、notifications 或 tabs 权限。

No save uploads, analytics, authentication access, remote executable code or direct save writes. Opt-in tasks operate native game buttons and consequently change game progress.
Only the extension theme preference persists. Dependencies are fetched at development time, not during extension use.
