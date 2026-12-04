# 项目长期目标

为 Antigravity 独立桌面应用提供准确的简体中文界面，通过后台助手及独立启动入口接入。支持 macOS arm64 和 Windows x64；macOS 已适配 2.22.0、2.23.0、2.23.1、2.24.0、2.32.1、2.33.0、2.34.0、2.35.1、2.36.0、2.37.0、2.38.0，Windows x64 已实测 2.15.0。

开源仓库为 https://github.com/Fanch-hui/antigravity-zh，工具代码及贡献者译文采用 MIT 许可证。

# 技术栈与运行环境

- Node.js 22，ES modules；使用内置 WebSocket 和 CDP 动态注入。
- 应用由 Electron 外壳和本地 language_server 提供的网页界面组成。
- 网页翻译脚本通过当前页面注入及新文档脚本注册生效。
- Windows 使用内置 PowerShell 编码命令读取 PE、进程、监听和签名元数据。

# 开发协作规则

- 复杂且可并行的任务使用边界清晰的子代理；主代理负责整合与验收。
- 只读取直接相关的应用静态资源和本机调试端口元数据；不读取账号、凭据、会话或用户配置。
- 不使用 Codex Bridge；不自动化点击或走查 UI，最终界面由用户手动验收。
- 普通源文件目标不超过 300 行，函数目标不超过 50 行；保持模块单一职责。
- 完整功能通过必要验证后提交 Git。应用副本、缓存和临时输出不提交。
- Windows 远端通过用户指定的 SSH 主机访问；本机开发、验证生成文件和缓存全部位于 D 盘独立目录，验证应用使用隔离配置。
- 公开提交使用 GitHub noreply 身份；发布只推送公开 main 分支，本地归档历史保留在本机。

# 项目结构记忆

- src/：应用检查、CDP 连接、启动及词库构建；active-session/watch 发现并接入原应用，autostart 管理本用户的助手登录服务。
- src/startup-wakeup.mjs：监听端口文件变更，管理发现流程的唤醒、定时兜底及监听清理。
- src/versions.mjs：保存已实测构建的官方文件指纹，匹配的原版构建沿用已验证的兼容结果；新增记录保留已有版本。
- src/ui-compatibility.mjs：新构建注入前核对自身静态界面的关键定位及内容保护结构，同一应用会话按页面来源复用结果。
- src/ui-structure.mjs：读取静态 React 元素及属性，供兼容检查核对层级、样式和条件定位标记。
- src/content-compatibility.mjs：核对浏览器自动补全、下载、语音设置、运行任务和自动化任务的动态内容保护结构。
- src/v234-compatibility.mjs：核对 2.34 新增的内联卡片、内联权限、Orchestrator 选择器、市场分类筛选、侧栏插件导航与图片条查看器的内容保护结构。
- src/v235-compatibility.mjs：核对 2.35 新增的插件权限、侧栏智能体与协调者悬停卡、听写语言选择器与触发器/筛选/WSL 标签的内容保护结构。
- src/v236-compatibility.mjs：核对 2.36 Feeds 卡片与详情、聊天搜索结果、团队消息正文和会话链接预览的动态叶节点保护结构。
- src/v237-compatibility.mjs：核对 2.37 聊天提及候选项、表情回应提示与列表、引用消息块与模型/用量套餐底栏的动态叶节点保护结构。
- src/v238-compatibility.mjs：核对 2.38 电脑操控权限与敏感操作确认卡、实时浏览器标签/地址栏与 Chrome 导入、远程实例状态、储备重置与工作区信任弹窗的动态内容保护结构。
- src/app-page.mjs：统一维护已确认的主应用内部路由，供目标筛选、注入及静态检查共用。
- src/windows/：Windows 原生检查、进程/调试通道发现及独立后台助手；与 macOS 共享词库和网页注入逻辑。
- runtime/：仅在应用自身页面运行的网页翻译模块。
- runtime/owned-labels.mjs：只读核对当前已提交的 React 组件来源，翻译市场内置分组与系统事件默认标题；复核已翻译标签的来源变化并恢复动态内容。
- locales/：带语境和来源的已校审中文词条。
- scripts/：静态文案提取、词库检查和启动入口生成。
- tests/：翻译边界及启动注入生命周期的必要验证。

# 设计与产品原则

- 自然中文，保留品牌、模型、命令和必要英文技术术语。
- token 保留英文；数量、用量和说明使用自然中文搭配。
- 模型上新标记 New 译为“新增”，创建操作按语境翻译。
- 插件及组合包名称和简介属于内容，保持原文；市场导航、按钮和状态属于界面文案。
- 官方内置斜杠命令的固定说明属于界面文案，命令名称与调用标识保持原样；自定义及插件命令按内容保护。
- 工作反馈翻译固定提示，时长沿用原有单位；动态名称、日期时间和错误编号保持原值。
- 子智能体输入框的内置类型徽标显示为 research“调研”、self“通用”；只改显示文字，内部调用标识和自定义角色名保持原样。
- 同词不同语境使用独立词条；权限、删除、计费和错误提示重点校审。
- 用户消息、AI 正文、代码、终端、名称和路径不翻译；固定 UI 控件单独定位。
- 受保护区域内的固定控件通过 contentBoundaries 登记完整 owner、精确 selector、self、kind 与属性；通路仅处理已核实的固定叶节点，正文和动态兄弟节点继续保护。
- 完整句和受限模板匹配，不使用全页面短语替换，不截断长说明。
- 未知文案保留原文；已知遗漏应明确记录。

# 已确认决策

- 通过运行时注入保留原应用包和官方签名；原应用图标配合自动汉化助手使用，也提供独立启动入口。
- 2.22.0、2.23.0、2.23.1、2.24.0 正常启动时自行设置 remote-debugging-port=0，并生成 DevToolsActivePort。助手只读取首行端口，核对官方主进程拥有该回环监听端口后接入。
- 应用发现优先响应 DevToolsActivePort 变更，保留 2 秒定时兜底；首次等待主窗口期间每 150 毫秒发现窗口，就绪后恢复每秒检查。每个新应用进程接入前仍完成应用校验。
- macOS 自动助手登录启动，不启动、退出或重启官方应用；每个新应用进程接入前核对身份、架构和 Google 官方签名。2.33.0 起官方应用不再自行开启调试端口，原图标启动无法接入；用户选定以独立入口替换程序坞原图标：入口在应用已运行时仅激活，未运行且已启用助手时经 NSWorkspace 带回环调试端口打开后立即退出，由助手接入；未启用助手时沿用 node launch 流程。用户明确否决了冷启动自动退出重开方案（会闪退重启，体验不可接受），不得再采用。
- macOS 助手代码独立安装在本用户 Application Support，登录服务标签为 local.agy-zh.auto；停用只管理本助手。
- Windows 助手集中在 D 盘工作目录，默认 D:\agy-zh-win64；用户主动开启后在后台等待原应用，重新登录后再次开启。
- Windows 数字签名和本机构建指纹是不同的信任依据。未签名旧构建由显式 trust-app 保存 exe、ASAR、language_server 指纹，变化后须重新确认，不将它报告为官方签名通过。
- 只连接回环地址，注入目标限定应用自身已确认路由的顶层页面，外部网页及内嵌浏览器排除。
- 启动器保持运行以支持新窗口和刷新；退出启动器不终止应用。
- 应用更新后自动检查注入通道和关键界面结构；兼容的小更新继续汉化。已实测原版指纹匹配时复用既有兼容结果，新构建按实际结构判断。
- 注入前检查用户及 AI 正文、终端、动态名称、插件及组合包元数据的保护结构；不兼容时保留原界面。新增文案保留原文，按语境补译。
- 网页界面是当前汉化范围，原生菜单由官方应用提供。
- 首版范围为桌面应用，CLI 和独立 IDE 后续另行适配。

# 常见坑与注意事项

- 系统自带的 zh_CN.lproj 不能证明主界面已经支持中文。
- 同一个 Always Proceed 在产物审阅与命令执行策略中含义不同，按关联设置标签选译文。
- 英文复数和固定动作变量需要受限捕获映射，文件名和用户变量原样保留。
- 下拉选项可由 aria-controls 关联到触发按钮，再读取设置标签；弹层不一定直接携带设置标签。
- 小弹窗文字可能拆成多个文本节点或夹带快捷键；按固定组件匹配完整文案，分别保留动态名称、日期和快捷键。
- 固定提示也可能来自辅助函数的 return 文本；文案核查同步检查状态映射，并核对带链接说明中链接前后的文本节点，按实际完整文案补译。
- 静态候选提取覆盖 React createElement 别名的 .call 调用、辅助函数返回值、界面绑定变量和 Map 标签；按实际组件核对后入库。
- 带动态名称的模板限定实际组件与字段，避免将新说明的开头误当作操作标签。市场轮播名称与简介、更新确认中的任务名称按内容保护。
- 市场固定分组是直接宿主子项，动态分组位于列表 Fragment；须结合当前 React 树区分，不能仅匹配名称或 key。系统事件默认标题须核对渲染器和 eventType，事件自带 title/titleParts 保持原文；静态兼容检查同步核对来源结构。
- 工具反馈与系统消息使用不同标题容器；系统消息另有折叠按钮和静态行两种结构，标题范围由 runtime/surfaces.mjs 统一维护。固定提示与智能体引用可能分开渲染；文字过渡结束后再翻译完整标签。回归测试分别覆盖各官方组件的实际层级。
- 权限请求复用问答组件，授权选项在旧版通过 Markdown 渲染，2.31 起可直接渲染纯文本；仅在权限专有标题结构下翻译固定选项，普通问答、请求原因、命令和规则值按内容保护。未知权限标题保留原文。
- 插件替换弹窗、MCP 参数和上下文提供者的名称与描述属于动态内容；保护其叶节点或内容卡片，固定标签与操作按钮独立翻译，新增保护结构同步纳入静态兼容检查。
- 斜杠菜单混合官方命令、工作流与 MCP 内容；只对已核实的命令名和完整说明配对翻译，并保留搜索高亮节点与来源标签。
- 模型用量说明由服务端提供，只翻译已确认的完整文案；时间模板限定数字和时间单位。
- 模型菜单保护名称和努力等级叶节点，固定上新及提示标记独立翻译；未识别名称结构的模型项整体保留原文，兼容检查同步核对名称结构。
- 2.27 起使用共享列表行展示活动信息；旧版 activity-lane-label 与新版 accumulated-item-*、background-task-row 分别校验。2.28 的行内容可直接使用内容组件，并带同级悬停操作；动态标签和详情仍是行容器的直接 span 子节点。动态标签、详情和标题属性保持原文，行内固定操作按钮可翻译。
- 2.29 设置页将布局宽度条件放在 className 合并函数的首项，固定布局类位于第二项；活动行标签增加 agy-hover-label，仍保留直接 span 叶节点。下载文件名及打开按钮属性、自动补全网址与搜索词、语音和设备名、运行任务名称、自动化任务摘要与指令属于动态内容；新增组件保护同步纳入静态兼容检查。
- 2.31.2 调整了字号类、条件 data-testid 和 createElement.call 产物；兼容检查按稳定层级与内容来源核对，精确叶节点保护不依赖字号。侧问题标签页的前缀与动态名称、协调者错误详情、远程实例名及证书信息分开保护。
- 2.32.1 移除市场组合包货架并改为云账号连接卡片，流光反馈拆分为 .shimmer-text-mask > .shimmer-text-content，多处字号与内边距类调整；兼容检查按实际存在的组合包卡片与云连接结构校验，会话导航卡片、已选智能体徽标、证书高级说明、插件账号、SSH 主机、LSP 符号及语音描述按精确边界与叶节点保护。
- 2.33.0 删除 user-input-buttons-container 类，时间戳仍为 user-message-actions 直接子节点；组合包改为独立 bundles-page，审阅弹窗 plugin-source-caution-modal 的插件卡与成员行按内容保护，静态兼容检查同步核对。
- 2.34.0 在市场内置分组 More Plugins 处引入加载骨架屏三元分支，directlyRendered 需逐层剥离顶层括号/三元/短路分支再校验直接渲染；内联权限卡片 inline-permission-card 与问答选项共用 permission-request 作用域，inline-permission-scope-* 须同 ask-question-option-text 一样限制仅允许 permission-request 的 self 词条；内联卡片详情/风险/选项/回答摘要、Orchestrator 模型与思考强度选择器、市场分类筛选项/标签、侧栏插件导航与图片条查看器说明均按精确选择器与 contentBoundaries 保护并纳入 src/v234-compatibility.mjs 校验。
- 2.35.1 将用户消息时间戳边距由 `mr-1` 改为逻辑属性 `me-1`，`location-cloud` 简化为静态 `"Remote"` 菜单项，内联交互卡与内联权限卡合并为共享决策卡组件族（`testId` 透传、箭头函数直接体、`reasonText` 局部变量、`M4` 分段 `<strong>` 权限选项、`text-xs font-medium` 推荐徽标），且大量设置标题改为句首大写（`Browser JavaScript execution policy` 等）；兼容检查规则名须满足 `/^[a-z-]+$/`（不可含数字）并同步加入 `assertUiCompatibility` 的序列化列表，新增插件权限、智能体悬停卡、听写语言等保护边界纳入 `src/v235-compatibility.mjs`。
- 2.36.0 共享组件可写成块体箭头函数（`=>{var c=useContext(...);return ...}`），`componentBody` 须同时支持括号体与块体。Feeds 卡片/详情、聊天搜索结果与链接预览整体位于 `role=button` 或按钮内，其标题、摘要、元信息等动态叶节点由 protectedSelectors 保护，固定兜底文案以精确 selector + contentBoundary 逐条放行；凭据徽标与 textarea 属性带 `.font-mono` 等保护，同样需 contentBoundary。设置侧栏搜索结果 `settings-search-results` 已并入 settingsSelector，`#a11y-live-announcer-*` 已并入 `scopes.notification`。`Credentials`（导航标签为 Environment）译“环境凭据”以区别于 Environments“环境”。CEL 校验长句与保存按钮 blockers 列表含表达式或动态字段名，保留原文。
- 2.37.0 补充 `/feeds` 顶层路由识别；`chat-mention-option-*`、`session-reaction-tooltip`、`session-reaction-reactor-row`、`button[data-testid="session-message-quote-block"]`、`session-live-thinking-body`、`session-live-thinking:not([data-status="running"])`、`session-live-step`、`model-selector-plan-name` 与 `model-quota-plan-footer > span.flex-col > span:first-child` 整体受 protectedSelectors 保护，其内固定徽标（`Agent`）、回应提示与当前用户/智能体角色标签、`Starter Quota` 套餐底栏及 `model-selector-upgrade-for-access` 均通过精确 `contentBoundary` 逐条放行；`session-reaction-reactor-row` 使用共享 props 对象传参给 `createElement.call`，兼容检查须结合 `session-reaction-details-list` 主体核对属性与子级 `div`、`span` 结构。
- 2.38.0 流光文字变为 `.shimmer-text-mask > .shimmer-text-track > .shimmer-text-content`，工作反馈等词条统一使用后代选择器 `span.shimmer-text-mask span.shimmer-text-content` 兼容新旧层级。远程品牌改为服务端开关下发的变量（`surface`/`agents` 等），默认 `Remote` 沿用旧“远程”词条；实际账号可能下发 `Cloud`，须译“云端”（“远程”仅用于 Remote Control 等真正远程控制功能）。Cloud 同位词条集中在 `locales/desktop-2.38-brand.json`；权限行、位置切换、侧栏位置分组、克隆说明按精确选择器放行，远程机器名保持原文。位置菜单新增 `location-machine` 机器列表（机器名与不可用原因整体保护，仅放行本机 `This computer`）；自动化下次运行改从解析后的局部变量读取 cron，设置句子的模型片段改为条件渲染并追加“在同一会话中”链接；自动化页流水线卡片（`automation-settings-edit`）字段标签与模型值后缀按精确选择器翻译。2.38 内中文人称统一用“你”；banked reset 译“储备重置”，Restricted Mode 译“受限模式”。
- 词库文件按文件名排序合并，先出现的词条优先；拆分或重命名词库文件后须重跑全量测试确认匹配顺序不变。
- 徽标提示组件 `a3` 的 `tagDescription` 渲染在受保护容器 `[role="tooltip"] [class~="max-w-[200px]"]` 内，新增或补译此类提示词条（如 Orchestrator 提示、权限默认项提示）必须声明精确 `selector`、`selectorMode: "self"`、`kind: "text"` 与 `contentBoundary`，且单测必须还原 `max-w-[200px]` 包裹层；`scripts/extract-catalog.mjs` 已提取 `tagTitle`/`tagDescription`/`disabledReason`，`scripts/check-locales.mjs` 同步校验 `contentBoundary` 登记一致性。
- `/onboarding` 壳层 `[data-testid="onboarding-brand-shell"]` 需保留在 `scopes.dialog`，其与横幅、设置页底部条款等包含多段文本或内嵌链接的容器须以精确 `selector` + `selectorMode: "self"` 分段匹配纯文本区段并保持链接顺序；`[role="radiogroup"][aria-label="Available licenses"]` 通过 `contentBoundary` 仅翻译 `Location: {0}`，防止通用词条渗入许可证名称。
- 概览、新建标签页的非折叠区块标题（`span.agy-hover-label`）与空状态提示，以及会话列表右侧相对时间（`span[data-screenshot-volatile]`）位于按钮控件之外，需由 `staticSurface` 精确纳入并搭配 `self` 选择器隔离会话与文件名。
- 2.15 使用旧版插件卡片、市场分组、详情和终端结构；旧版兼容以完整结构联合核对，正文、名称和插件内容保护与新版共存。
- 冷启动先出现占位页，再导航到本地主页面；注入请求成功不等于模块就绪，需等待真实模块标记。
- 页面切换造成的临时上下文缺失在当前连接内等待，不能当作界面结构不兼容进入长时间重试；实际内容保护结构缺失仍拒绝注入。
- DOMContentLoaded 后检查页面来源与主框架，并为冷启动保留合理等待时间。
- 启动性能按真实重开的阶段计时及网页首屏时间核对；首次翻译耗时由运行模块单独记录，不能用检查间隔推断实际效果。
- 本机签名校验需在允许完整读取系统应用的环境执行，受限环境可能误报。
- macOS 助手重载可能暂时返回 launchctl 状态 5；确认旧服务已卸载且新服务未加载后，短暂等待并重试一次。
- Windows SSH 会话退出会终止其关联的子进程，远端验证需保持启动会话存活。不要为绕过此行为创建系统启动项或改动其他盘。
- Windows 验证需将 TEMP、TMP、Node/npm 与 PowerShell 模块分析缓存定位到 D 盘；隔离应用还需指定独立 user-data-dir 和子进程配置目录。

# 常用命令

- npm ci：安装开发检查依赖。
- npm run status：核对官方签名、应用身份及已实测构建指纹。
- npm run launch：通过 CDP 启动汉化。
- npm run auto:enable / auto:disable / auto:status：安装、停用和查询自动汉化助手。
- node bin/agy-zh.mjs watch --dry-run：检查助手资源及当前应用兼容性。
- npm run shortcut：生成本目录的 macOS 启动入口。
- npm run check：词库语境、校审状态与动态变量检查。
- node scripts/extract-catalog.mjs 输入脚本 输出清单 版本号：生成对应版本的静态文案候选。
- npm test：运行必要的翻译及协议生命周期测试。
