# Antigravity 中文 · antigravity-zh

社区维护的简体中文界面工具，面向 macOS Apple Silicon 和 Windows x64 上的 Antigravity 独立桌面应用。通过后台助手或独立启动入口动态加载汉化，保留原应用文件。macOS 已适配 2.22.0、2.23.0、2.23.1、2.24.0、2.32.1、2.33.0、2.34.0、2.35.1、2.36.0、2.37.0 和 2.38.0，Windows x64 已实测 2.15.0，2.26.0、2.27.0、2.28.2、2.29.0、2.31.2、2.32.1、2.33.0、2.34.0、2.35.1 已完成静态界面适配与回归验证，后续更新由助手自动检查兼容性。

翻译按完整文案、组件定位和设置语境匹配，支持界面动态更新。权限、删除、计费和错误提示按操作含义校审；token、品牌及必要技术术语保留英文。

2.38.0 适配流光文字新增的中间层、可配置远程品牌名、位置菜单机器列表与自动化运行方式，新增电脑操控应用权限与敏感操作确认卡片、内置浏览器实时接管面板与从 Chrome 导入 Cookie、已批准网站、Gemini API 密钥、储备重置额度、工作区信任与受限模式、消息排队状态、语音听写错误与通话评分、技能上传与替换、MCP OAuth 登录、季节装饰等界面文案，并补全自动化页流水线卡片字段标签；应用名与标识符、智能体自述、站点域名、Chrome 个人资料名、远程机器名、实时浏览器页面标题与网址保持原文。

2.37.0 补全 `/feeds` 顶层路由识别，新增聊天 @ 提及分组与智能体徽标、团队聊天表情回应提示与详情浮层、复制话题链接、未加载引用占位、实时思考计时、插件登录不可用提示、主题安装/启用并应用状态、输入框连接器底栏、权限“来自设置”标记、链接标题解析失败通知、模型/用量套餐升级底栏及远程自动化聊天设置卡片与开关无障碍标签；成员名称与 handle、已加载引用发送者与摘录、实时思考正文与已完成标题、实时步骤名称、动态套餐名及插入输入框的英文提示词草稿保持原文。

2.36.0 适配块体箭头函数形式的共享决策卡详情组件，补充输入框附件上传与发送状态、排队消息等待提示、插件授权范围、Fork 菜单、组织额度与预付钱包提示、团队聊天表情回应与话题回复、消息内搜索、Feeds 动态流、Agents 侧栏管理、设置搜索、环境变量与网络密钥管理等界面文案；消息正文、话题与会话标题、Feeds 卡片标题与摘要、智能体名称、凭据名称与值、搜索词、CEL 校验长句及保存按钮缺失项提示保持原文。

2.35.1 适配用户消息时间 `me-1` 逻辑边距类、简化后的静态 `Remote` 位置选项、与内联问答共用的决策卡组件结构及富文本加粗权限范围选项，同时补充句首大写设置标签、插件权限管理、语音听写语言多选排序、侧栏收件箱/已解决与智能体悬停状态、触发器自身目标预设等界面文案；动态插件授权名、用户回答、智能体与协调者名称、听写语言名、文档行标题、CEL 自身预设及 WSL 发行版名称保持原文。

2.34.0 修复市场内置分组在加载骨架屏三元分支下的兼容检查，补充 `/customizations/bundles`、`/customizations/installed`、`/customizations/browse`、`/chatski-connect` 与嵌套 `/view/...` 路由识别，并适配句首大写设置标签、Orchestrator 设置与模型菜单、内联交互卡片与内联运行时权限卡片、自定义侧栏与筛选排序、市场分类筛选与上新标记、插件侧栏导航、新版 macOS 电脑权限引导、Agents 实时预览不可用状态、历史消息加载胶囊及任务倒计时；AI 选项与详情、模型名称、服务端分类名、侧栏插件标题及图片说明保持原文。

2.33.0 已适配内置浏览器浏览数据与按网站管理 Cookie、快捷键方案、独立插件组合包页面与安装前审阅、计划进度、麦克风与语音转写状态、侧问题插入主会话及图标颜色选择器；组合包名称、简介、网站名与协议名保留原文。

2.32.1 已适配插件云账号连接、SSH 主机与工作区打开、macOS 电脑权限引导、CSV 与文件树浏览、LSP 符号跳转、会话导航器、智能体选择器、语音角色选择、内置浏览器本地网络与证书拦截页、Agents 预览面板、CEL 触发条件说明及工作反馈流光节点结构；延续 2.31.2 的设置标题、布局模式、模型状态与说明、权限申请、项目菜单、自动化页面及会话空状态适配。权限申请与电脑权限仅翻译固定标题、授权范围和字段名称，操作原因、命令、路径、主机名、账号及网址保留原文。

## macOS 安装与使用

准备 macOS Apple Silicon、已安装的 Google 官方 Antigravity，以及 Node.js 22.12 或更新版本。默认应用路径为 `/Applications/Antigravity.app`。

```sh
git clone https://github.com/Fanch-hui/antigravity-zh.git
cd antigravity-zh
node bin/agy-zh.mjs status
node bin/agy-zh.mjs auto-enable
```

安装和日常运行使用 Node.js 内置能力，无需先安装 npm 依赖。开发检查使用下文的 `npm ci`。

双击本目录的 **开启自动汉化.command**，安装并启用后台助手。Antigravity 2.32.1 及更早版本可直接打开原 **Antigravity.app**；2.33.0 起官方应用不再自行开启本地调试端口，请执行 `npm run shortcut` 生成 **Antigravity 中文.app**（建议复制到本机 `/Applications` 目录）并放入程序坞替代原图标，冷启动时由入口附加本机回环调试端口、后台助手自动接入，首次显示可能短暂出现英文。

助手登录后自动运行，应用关闭后继续等待下一次启动。助手代码独立安装在 `~/Library/Application Support/Antigravity中文助手`，可以移动本项目目录。双击 **关闭自动汉化.command** 停用；已打开页面的中文会保留到应用退出，下次启动使用原界面。

也可以使用独立入口：执行 `npm run shortcut` 生成 **Antigravity 中文.app**，保存工作并完全退出 Antigravity，再双击该入口。生成入口需要 Xcode Command Line Tools，可通过 `xcode-select --install` 安装。

生成的启动入口包含运行代码和词库，可以放入 Dock 或移动到常用位置。更新词库后重新执行 `npm run shortcut` 生成入口。

网页界面采用自然中文，并保留品牌、模型、命令及 token 等英文术语。原生 macOS 菜单由官方应用提供。用户消息、AI 正文、代码、终端输出、名称以及插件简介保持原文。未知服务端错误及尚未定位的静态段落保留原文。2.29 的部分复杂计划摘要、token 预算溢出说明、含动态账户信息的拼接说明、终端密码拦截说明及 @ 内容选项说明保留原文。2.31.2 的侧问题标签页悬停标题和带动态标题的删除无障碍标签保留原文，固定显示前缀和操作提示使用中文。

独立入口在应用退出后自动结束。应用更新后，助手自动核对官方签名、注入通道和关键界面结构，兼容时继续加载汉化。内容保护结构不兼容时保留原界面，原因记录在助手日志中。更新词库后重新开启自动汉化，以更新已安装的助手副本；重新启动应用后使用新词库。

## Windows x64 安装与使用

需要 Windows x64、Antigravity 独立桌面应用和 Node.js 22.12 或更新版本。默认查找 `%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe`，可用 `--app` 指定安装目录或 exe 路径。

下载源码并解压后，双击 **开启自动汉化.cmd**。后台助手运行期间，照常使用原来的 Antigravity 图标。重新登录 Windows 后，再次开启助手。**关闭自动汉化.cmd** 停止助手，**启动汉化.cmd** 提供独立启动入口。

助手副本、日志、进程记录、临时文件和缓存集中在 `D:\agy-zh-win64`，可用 `--work-dir` 指定 D 盘内的其他独立目录。助手按当前用户运行。

部分旧版 Windows 构建没有数字签名。确认应用安装来源后，先显式记录本机构建指纹，再开启助手：

```powershell
node bin/agy-zh.mjs trust-app --work-dir D:\agy-zh-win64
node bin/agy-zh.mjs auto-enable --work-dir D:\agy-zh-win64
node bin/agy-zh.mjs auto-status --work-dir D:\agy-zh-win64
```

指纹确认记录 exe、ASAR 和 language_server 的 SHA256，保存在 D 盘的 `trusted-app.json`。它表示用户认可本机安装的这一构建；Google 数字签名验证单独进行。未签名构建更新后，需要重新确认文件指纹。所有新构建仍需通过静态界面及内容保护结构检查。

更新源码后，再次运行 **开启自动汉化.cmd**，保存工作并重新打开 Antigravity，即可加载新词库。最终界面与交互由用户手动验收。

## 命令

需要 Node.js 22.12 或更新版本。日常启动无需下载依赖；开发检查需要执行 `npm ci`。

```sh
npm run status
npm run launch
npm run auto:enable
npm run auto:disable
npm run auto:status
node bin/agy-zh.mjs auto-enable --dry-run
node bin/agy-zh.mjs launch --dry-run
node bin/agy-zh.mjs launch --app /Applications/Antigravity.app
node bin/agy-zh.mjs auto-enable --app /Applications/Antigravity.app
npm run shortcut
npm ci
npm run check
npm test
```

`npm run shortcut` 在当前目录生成 **Antigravity 中文.app**；也可使用 **启动汉化.command**。

## 翻译与维护

`locales/desktop-*.json` 记录原文、译文、语境和来源。`scope`、`selector` 与 `settingLabel` 限定翻译位置；`selectorMode: "self"` 只匹配文本所在元素，保护其内的动态名称。完整动态句使用 `{0}` 等变量；`captureMappings` 处理已确认的英文复数和固定枚举，`capturePatterns` 限定数字、类型或时间格式，`captureFormats` 转换已确认的时间单位。其他变量原样保留。

`runtime/surfaces.mjs` 维护组件定位与内容保护范围。下拉弹层通过 `aria-controls` 关联设置按钮，避免将产物审阅和命令执行选项混译。

官方内置 `/` 命令的菜单说明显示中文，命令名及调用方式保留原样。`slashCommand` 限定对应命令，翻译只匹配已核实的完整说明。工作反馈中的耗时、子智能体启动和消息、额度提示及消息时间使用中文标签，时长保留 `3m`、`149h29m49s` 等原格式。

`locales/exclusions-*.json` 记录专名、内部标识、代码及无法独立成句的片段。词库条数表示校审文案数量，实际页面覆盖需要结合界面定位与手动验收。

模型用量等服务端界面文案仅收录已确认的完整原文。受内容保护的工具输出区域，以及未知服务端提示仍可能显示英文。

市场内置分组与系统事件默认标题通过只读组件来源检查后显示中文。自定义市场分组、事件自带标题、插件名称与简介保持原文；组件来源未知时保留原文。

`src/versions.mjs` 保存已实测 macOS 构建的官方文件指纹，匹配的原版构建沿用已验证的兼容结果。新构建由 `src/ui-compatibility.mjs` 在首次注入前检查应用自身的静态界面脚本，核对关键界面定位、用户内容和插件元数据的保护结构；同一应用会话中的窗口共用检查结果。检查接受兼容的新增样式与版本更新。新增文案按现有规则保留原文，补译需核对语境及内容保护边界。

静态提取工具接收指定脚本文件和版本号，不访问会话、账号或凭据：

```sh
node scripts/extract-catalog.mjs /path/to/main.js .work/catalog.json 2.23.1
```

2.32.1 及更早版本正常启动时自行开启随机端口的本地调试通道。后台助手在 `DevToolsActivePort` 文件变化时及时检查应用状态，同时保留每两秒一次的定时检查。仅读取文件的端口行，核对端口由官方应用主进程监听，再完成应用校验并接入。2.33.0 起官方应用不再自行开启该通道，直接点原应用图标启动时无法汉化。请把使用原图标的“Antigravity 中文”入口放入程序坞替代原图标：应用未运行时，入口经系统正常打开官方应用并附带仅限本机回环地址的随机调试端口，随即退出，由后台助手自动接入；应用已运行时只切到前台。未启用后台助手时，入口沿用自带的启动注入流程。助手不启动、退出或重启官方应用。助手不读取账号、会话和用户配置。

汉化仅使用本机回环调试连接，在应用自身的顶层页面注册翻译脚本。首次等待主窗口时，每 150 毫秒检查一次；页面切换期间在当前连接内等待主页面就绪，完成兼容检查后加载中文。中文加载后恢复为每秒检查，以覆盖新窗口和连接恢复。DOM 翻译按变化增量处理。

macOS 助手运行记录位于安装目录的 `assistant.stdout.log` 与 `assistant.stderr.log`；Windows 位于工作目录的 `logs\helper.stdout.log` 与 `logs\helper.stderr.log`。日志包含助手状态、错误和启动阶段耗时；`[启动计时]` 后依次为固定阶段名和距本次发现应用的毫秒数。运行模块另行记录首次翻译耗时，供排查启动延迟。

## 验收

自动检查覆盖词库变量、设置语境、内容保护、动态句、重新渲染、连接恢复、目标页面边界和更新兼容性。最终检查设置说明、权限确认、删除提示、计费提示及中文布局。

保留官方签名不能作为账号风控保障。官方未公开本地界面汉化是否参与风控；使用前可查阅 [Antigravity 服务条款](https://www.antigravity.google/terms)。

## 参与维护

报告问题时提供 Antigravity 版本、芯片架构、界面位置和对应英文文案。翻译修改应保留来源和语境，先完成词库检查与相关回归测试，再提交 Pull Request。

## 许可证与参考

工具代码及贡献者提供的译文采用 [MIT 许可证](LICENSE)。Antigravity、Google 等名称、原始界面文案与图标的权利归各自权利人所有。

实现思路参考 [Antigravity-Hans](https://github.com/yuexps/Antigravity-Hans) 与 [antigravity-hans-optimized](https://github.com/showfor/antigravity-hans-optimized)。版本兼容性由本项目的指纹检查、静态界面分析和必要回归测试确认。
