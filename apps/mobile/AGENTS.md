## Image prompt media type and attachment cards (2026-12-05)

「发消息带图片」报 `Declared image type does not match its bytes`，来自 Host 的
`dsh-attachment-local`（`IMAGE_TYPE_MISMATCH`：声明的 mediaType 与解码后的字节不符）。
根因在客户端：expo-image-picker（iOS 57.0.12）的 `base64` 永远是 JPEG
（`readJpegBase64From`），但 `mimeType` 仍描述源文件（PNG 截图报 `image/png`）；
`imageMediaType()` 原来先信任声明的 mimeType/扩展名、最后才 sniff，于是把
「PNG 声明 + JPEG 字节」发给 Host。现在字节优先：能 sniff 出类型时一律以字节为准，
声明只在无法 sniff 时兜底（`chat-images-preview.test.ts` 锁定）。

用户消息里的图片不再画在气泡内部：`ChatImageAttachment` 是气泡上方右对齐的附件卡
（52dp 缩略图 + 文件名 + `JPEG · 9.2 KB` 元信息），点击仍打开全屏查看；纯图片消息
不再生成空气泡。助手/工具图片保持原有内联 frame，轨迹面板不变。

验证：iPhone 15 / iOS 26.5 模拟器实测发送一张 PNG 截图，Host 落盘为
`mediaType: image/jpeg` / `bytes: 9470`，无类型不匹配错误；附件卡显示
`dsh-image-test.png · JPEG · 9.2 KB` 且可全屏查看，文字气泡与附件分离。
`tsc --noEmit` 与 678 tests 通过。浅色主题已复验；未单独复验暗色与多图堆叠。

### 真机安装（iPhone 15 / iOS 27.0）

本机 `npx expo run:ios --device` 会撞两个环境问题，实测可用的流程：

1. **签名**：工程 `DEVELOPMENT_TEAM = ZUTYLST8UF`，但 Xcode 只登录了 `P3TZX65SV9`
   （Personal Team，也是手机上现存安装所用团队）。
   用 `CODE_SIGN_STYLE=Automatic DEVELOPMENT_TEAM=P3TZX65SV9 -allowProvisioningUpdates`
   构建，可复用已包含本机设备的 wildcard profile（`P3TZX65SV9.*`）。Manual + Xcode
   managed profile 会被 Xcode 拒绝；不要为此改工程文件。
2. **Metro 地址**：Debug 包的 `ip.txt` 由 `react-native/scripts/react-native-xcode.sh`
   从 en0 起取第一个网卡地址。本机 en0 是有线 `192.168.2.64`，而手机在 Wi-Fi
   `192.168.1.x`；需临时把脚本循环改成优先 en1（`192.168.1.65`）再构建，否则 App 启动
   后连不上 Metro（红屏 No bundle URL present）。安装完脚本要还原。
3. 安装/启动：`xcrun devicectl device install app --device <id> <DSHRemote.app>` +
   `xcrun devicectl device process launch --device <id> com.anselorville.dshremote`；
   以 `lsof -nP -iTCP:8081 | grep <手机IP>` 出现连接为准。

Debug 包依赖本机 Metro（保持 `expo start` 运行、手机与 Mac 同一 Wi-Fi）；需要脱离
Metro 的独立包时用 `--configuration Release`。

## Claude DESIGN.md alignment (2026-12-02)

对照浓缩版 Claude DESIGN.md 做了第二轮材质校准：

- 画布回到 `#FAF9F5`，卡片改为「羊皮纸」`#EFE9DE`（而不是白卡）：卡片比画布深一档，
  形成纸叠纸的层次；输入器/表面仍用 `#FFFDF9` 提亮。
- 墨色统一为 `#141413`；新增 `brand: #CC785C` 只用于鲸鱼标识（按钮/链接继续用
  `#A9502F` 保证 AA）。
- Markdown 的一级/二级标题改用 Georgia（iOS）/ serif（Android），中文回落到系统黑体，
  形成「衬线标题 + 无衬线正文」的编辑感。
- 用户气泡加深到 `#E8E0CF`，与羊皮纸卡片拉开一档。

### 行内 code / 文件链接的方角问题

`README_CN.md` 这类行内 chip 的背景是直角矩形：iOS 把嵌套 `Text` 的 backgroundColor
按整段文字矩形绘制，`borderRadius` / `overflow` 都不生效（Fabric 也一样）。本轮先去掉
填充，行内 code 改为纯等宽、文件链接改为等宽 + 下划线，避免留下方角。要做真正的圆角
行内背景，需要换成原生 Markdown 渲染器（T3Code 用的 `react-native-enriched-markdown`）
或自研按行断行的 View 流式布局，属于独立工程。

## Surface pass 1–4 (2026-12-01)

按顺序完成四块表面优化：

1. **工具/过程卡片**：`activityGroup` 从裸时间轴改成白卡（1px 边框、圆角 14），
   头部 44/48dp，展开体用上边框分隔；不再有左侧竖线。
2. **助手身份**：每条回复开头显示鲸鱼标记 + 后端名（DSH / Codex / OpenCode …）。
   `ChatProcessGroup` 的 response 段传 `showIdentity`；工具活动里的 reasoning 不显示，
   避免每个工具步骤都带作者。
3. **首页与状态**：工作区/会话行加极轻投影（0.07 / radius 10），仅在卡片底部可见；
   列表空态改为图标 + 标题 + 说明，加载态带文案。
4. **设置与弹层**：分组标题降到 13.5 + letterSpacing，`SheetModal` 与 `ModalSurface`
   顶部加 36×4 拖动条；圆角、边框、开关颜色统一走 Sand & Clay。

iPhone 15 / iOS 26.5 明暗两套截图确认；`tsc` 与 675 tests 通过。

## Palette system A: Sand & Clay (2026-12-01)

配色不再逐个换色，改为「暖纸中性色阶 + 陶土强调色」的单一体系（见
`docs/design/palette-candidates.html`，A 方案已落地）：

- 浅色：画布 `#F4F1EA`、表面 `#FFFDF9`、raised `#EBE6DC`、分隔 `#E3DED3`、
  墨色 `#1F1D1A`、次要 `#6B675F`、强调 `#A9502F`（soft `#F7E9E2`）。
- 深色：画布 `#191816`、表面 `#211F1C`、墨色 `#F2EEE7`、强调 `#E08A6C`
  （soft `#33211A`，onPrimary 用深墨 `#2B130B`）。
- 选中行、主按钮、链接、标签统一走 clay，不再出现暖底冷蓝的冲突；`deepseek`
  这个历史 preset key 现在指向 clay（设置里显示「暖陶土」），存储的偏好无需迁移。
- 语法高亮与代码面同步换暖：`codeSurface #F5F1E8` / `#1C1A17`，关键字陶土、
  字符串橄榄绿、类型深青、函数梅紫，全部 ≥ 4.5:1。
- 其余强调色 preset（翡翠青/暮光紫/暖琥珀/石墨灰）也修到按钮白字 ≥ 4.5:1。

iPhone 15 / iOS 26.5 明暗两套 + 会话排版预览页均确认；`tsc` 与 675 tests 通过。

## Weight pass and harness matrix (2026-12-01)

按 Claude 移动端的观感给材质加重量，改动集中在 token 与聊天表面：

- 浅色画布 `#F1EFE8`、分隔 `#DCD8CF`、用户气泡 `#E5E0D6`、代码面 `#F1EFEA`；
  深色画布 `#131312`、分隔 `#3C3A35`、用户气泡 `#2E2D29`。`floatingShadow('low')`
  提到 0.14 / radius 16 / offset 4。
- 排版节奏：行高比 1.63，段间距 10，轮次间距 18 / 8，助手块间距 8。
- 用户气泡：圆角 20 + 尾巴 7 + 1px 边框，内边距 16 / 12。
- 输入器：圆角 24、输入最小高 44、阴影加深；列表行 50、工作区行 52、会话标题 15.5。

iPhone 15 / iOS 26.5 明暗两套都截图确认；`tsc` 与 675 tests 通过。注意这些改动会
影响 `chat-appearance` 的 token 断言（已同步），后续改色需同时更新语法主题。

### Harness 对话冒烟（同一台 dev Host）

| Harness | 结果 |
| --- | --- |
| DeepSeek Harness | 正常：消息、表格、列表、代码块、文件阅读器 |
| OpenCode | 正常收发；`workspaceFiles/read` 每页掉第一个字符（Host 侧） |
| Codex | 选 GPT-6.2-Sol 后正常（“Codex 在线”）；会话里残留的 GLM-5.3 模型会让 turn 一直停在“正在思考”，需手动切模型 |
| Antigravity | 历史可正常显示；新 turn 被 Google 拒绝：`FAILED_PRECONDITION (400) User location is not supported`（环境/区域限制，非 UI） |

## Link noise and file reader (2026-12-01)

高亮链接和文件预览按 T3Code/Claude 的思路收敛：

- 文件与会话引用不再用主色渲染，改为正文同色的等宽 chip（`fileLink`），外链才是
  墨色下划线 + 灰色域名图标；行内代码只有 `@` 前缀才当作高亮 mention，绝对路径不再
  整段染蓝。
- 远端回复里的绝对路径（`/data/...`）此前被 `parseDshFileLink` 判为 blocked 并加删除线，
  现在按工作区引用处理（拒绝 `//` 与 `..`），点击时用当前 workspace 的 `path` 转成相对
  路径再交给 Host。
- 「相关文件」展开后是 36px 紧凑行（图标 + 文件名 + 右侧目录），不再是一叠 58px 卡片。
- 文件面板改成阅读器版式：标题为文件名、面包屑显示目录、Markdown 用受控行宽
  (`maxWidth 720`)，纯文本等宽换行（取消横向滚动），不支持的类型显示空状态而不是
  原始文本。

验证：iPhone 15 / iOS 26.5 上确认 chip、外链、相关文件行、README/JSON 阅读器与
面包屑；`tsc` 与 675 tests 通过。注意：OpenCode（ACP）Host 的 `workspaceFiles/read`
会吞掉每页的**第一个字符**（`# ` → ` `、`{` → 换行），属 Host 侧问题，客户端没有
补偿；DSH 会话本轮未复验（当时会话只读/被占用，消息区点击无效）。

## Relay sync encoding check (2026-12-01)

针对「relay 同步消息时编码有问题」的怀疑做了端到端字节比对，未发现编码损坏：
12 KB 多字节消息（中文、组合字符、RTL、ZWJ emoji）发送后，Host 会话文件中的文本与输入
完全一致；重新打开会话走历史同步后，App 复制出的文本仍与 Host 原文逐字节相同；全机
`~/.dsh/sessions` 扫描无 `Ã/ä¸/æ–‡/ðŸ` 等乱码。客户端用
`TextDecoder('utf-8', { fatal: true })` 解码，WebRTC 分片按字节切分并在解码前重组，
因此多字节字符不会被分片截断。唯一实测丢失的是文本中间的 U+FEFF（BOM）：iOS 输入框
在发送前就把它去掉了（输入框长度比原文少 1 个 UTF-16 code unit），与 relay 无关。

## Markdown in content-sized user bubbles (2026-12-01)

用户气泡宽度由内容决定（`userBlock` 为 `alignSelf: flex-end`），这一前提会破坏两类
Markdown 布局，症状相同：内容区在无障碍树里消失、气泡变成一个大空白块。

1. `listContent: { flex: 1 }`：flexBasis 为 0，父级没有确定宽度时内容列塌成 0，列表文字
   逐字换行并被气泡裁切（真机截图里的「1. G/o/o/gl/e」）。改为
   `flexGrow: 1, flexShrink: 1`，保留自动 basis 让文字先贡献测量宽度，再和 marker 分配
   剩余空间。
2. 横向 `ScrollView`（表格、代码块）：在自适应宽度气泡里 `onLayout` 能报出正确尺寸，
   但子节点永远不会被绘制；长代码行还会把气泡撑得比屏幕更宽，整条消息因此不可见。
   - 表格改为普通 `View` 网格（`table` 不再包 ScrollView，单元格
     `flexGrow/flexShrink + minWidth 56/64`），列宽共享可用宽度并换行。
   - 代码块通过 `codeBlockWrapContext` 在用户气泡里默认换行（
     `NativeMarkdown wrapCode`），助手消息仍保留横向滚动与手动换行按钮。

已在 iPhone 15 / iOS 26.5 模拟器复验：`项目名称与路径对照`（advance-clash，2 列表格与
长路径）、`飞书发送监控与探针节点组`（bullet + 长路径 + inline code）、新会话里的 5 列表格
和「引用 / 任务列表 / 编号 + 链接 / 围栏代码块」混合消息，以及助手回复的 5 列表格。
纯 JS 改动，dev build reload 即生效；独立包需重新打包。宽表格（≥5 列）现在换行而不是
横向滚动，列数极多时 `overflow: hidden` 会裁掉末尾列。

## Warm material verification on iPhone 15 (2026-11-30)

本轮在 iPhone 15 / iOS 26.5 模拟器完成未提交的材质改版验收：设置页与「会话排版与配色」
预览、会话抽屉、真实会话（用户气泡、工具卡片、Markdown/代码块、composer）在明暗两套
主题下均正常；历史分页后视口保持阅读位置。代码块改用主题暖色 codeSurface（浅色
`#F3F2EE` / 深色 `#1B1B19`），所有语法 token 对比度 ≥ 4.5:1，并有 `chat-appearance`
测试锁定。注意本机 Xcode 26.6 只有 iOS 26.5 runtime，未使用 iOS 27；Expo Debug 构建的
JS 由 Metro 提供，改主题/语法色无需重新编译原生工程。

## Offline composer drafts (Issue #7 / upstream #409, 2026-11-12)

## Chat list overlap on iOS (2026-11-19)

长会话出现用户气泡背景盖住后续回复、元信息重叠，且切换/滚动后仍可能保留。这不是
Harness 消息内容、远程传输或 Markdown 特殊字符错位：目标会话 Host 原文完整，Secure
Message 分片校验失败会断开连接而不是静默拼装；真机也确认第一条代码围栏、分隔符和编号
列表可以完整渲染。真机复验另发现加载更早历史时 iOS Fabric 未保持旧视口，内容前置后
把用户带到更靠下的位置。聊天主列表使用 `windowSize={2}`、
`removeClippedSubviews={false}` 与稳定逐行 key；`use-chat-scroll.ts` 在历史加载前后记录
内容高度和 offset，前置完成后按新增高度显式补偿，避免依赖 `maintainVisibleContentPosition`。
2026-11-20 iPhone 15 复验：真实目标会话从尾部 16 条触发 `loadOlderHistory()` 后，
视口保持在原阅读位置附近，未跳到会话末端；原气泡覆盖不再出现。远程原文、Markdown
围栏/分隔符/编号列表渲染均正常。仍需继续验证切换会话往返后的长期稳定性。

全局材质与动效契约见 `DESIGN.md`。导航使用前后景联动的阻尼运动；减弱动态效果时禁用位移与缩放。
原生工程应从 `ios/DSHRemote.xcworkspace` 构建，直接构建 `.xcodeproj` 不会生成 Pods 模块。

2026-11-20 实机回退记录：前后景路由缩放/左移曾造成整页持续偏出左边界，已完整撤回，
`App.tsx` 的 `RouteLayer` 与抽屉动画保持原实现。不得把代码修改或单元测试当作显示问题
已修复的唯一证据；本轮以 iPhone 15 真机截图验证了目标会话和暗色材质。

聊天输入框的 `editable` 不再由连接状态决定：`chat-screen.tsx` 通过
`chat/composer-gate.ts` 的 `composerEditable({ permissionSelecting, uploading })` 计算，
只有权限切换与上传中会锁定；动作入口（`+`、快捷提示词、附件、工具、权限）继续由
`composerDisabled`（含 `!connected`）禁用。`submit()` 先用同一模块的 `submitIntent()`
判定，`'offline'` 在 `applyDraft('')`/`setQuotes([])` 之前返回，因此离线点击不会清空草稿、
不会插入乐观行；`'ignore'` 覆盖空内容、上传中、历史同步窗口与权限切换。输入框下方在
`!connected && draft.length > 0` 时显示 `chat.offlineSendBlocked`（`composerHint` 样式，
`accessibilityLiveRegion="polite"`）。

store 侧同轮失败关闭：`state/prompt-actions.ts` 的 `sendMessage` 在 `local:` 乐观行插入
之前对 `connection.phase !== 'connected'` 返回 `'rejected'`，Harness / CodeX / ACP 共用
同一入口；注意 `'kept'` 契约要求调用方不回填草稿，因此离线绝不能走到那里。
全屏输入框收起改为只在 `sessionId` 变化时发生，重连不再打断编辑。

边界：草稿仍复用 `browse-memory` 的加密 `draft`（按 server/账号/设备/identity 作用域），
600ms 去抖写入，切后台由 `browse-tracking` flush；不做自动发送、排队或 Host 侧存储。
Bot 模式输入框本就不依赖连接（`inputDisabled`），但其草稿是组件本地 state、不落盘，
本轮未改。

验证：Android check、62 文件 / 581 tests（新增 `chat-quote-and-composer.test.ts` 的
输入可用性矩阵与 `session-recovery.test.ts` 的离线失败关闭场景）与 `git diff --check`
通过。未构建 APK，未做真机断网/后台/TalkBack 验收。

## Notification conversation navigation (Issue #378, 2026-11-09)

显式外部会话打开成功后，App 的 chat 路由携带独立 externalOpenRevision，ChatScreen
据此解锁抽屉并关闭会话列表；重复打开当前会话也触发，普通自动选择会话仍保留启动侧栏。
成功导航切回 Agent 模式并关闭 Host 切换层，支持从设置页等返回目标聊天。保留 bootstrapComplete
等待；空设备目录也消费链接并显示未知 Host 错误，不回退连接另一设备。聊天路由允许全局
错误横幅，避免未知 Host / Session 静默失败。并行 openKnownSession 使用代际隔离迟到提交；
尚未覆盖用户离开页面或同 Host 断线重连期间的完整导航取消。

验证：Android check、现有 61 文件 / 553 tests、production Hermes export（29 MB）与
 git diff --check 通过；本机 Node 22.22.0 / pnpm 9.15.4，存在 TUI 要求 Node >=24.9
的环境警告；保留 Metro noble/hashes exports fallback 警告。未新增展示类测试，
未构建 APK 或验证 Android 真机通知点击；验收矩阵见关联 Issue / PR。

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Conversation image restoration (Issue #159, 2026-10-25)

Android 已移除 rc.2 ApiProxy 客户端；Harness 仅接入 Typert Remote，旧 Host 不再降级。
Harness 历史图片保留 attachmentId 与所属 sessionId，按需通过官方 session/attachment 读取，复用 Typert 有界 transfer。AI 纯图片回复与工具结果
图片不再丢弃，Markdown 工作区图片复用授权 workspaceFiles 预览，不读取手机同名路径。
图片只在组件内存中保存，8 MiB 与现有像素/尺寸限制保持生效；导航、断线或连接替换后拒绝
迟到结果，支持全屏查看与重试。HTTP(S)/协议相对外部图片仍仅显示描述，不自动联网；
CodeX/Claude 不因此获得新的文件读取权限。PNG 发送报错尚无复现，不宣称本次已修复。
本次原生真机与真实跨设备图片显示验收仍待完成。

验证：Android check、36 文件 / 209 tests、production Hermes export 与 git diff --check
通过；保留 Metro 的 @noble/hashes/crypto.js exports fallback 警告。未构建或发布新 APK。

## Conversation activity dock (2026-11-01)

Harness 会话输入框上方新增待办、目标与后台任务折叠行。待办与目标直接读取官方
`todos` / `goal` 投影；后台任务使用已放行的 `job/list` / `job/follow` 只读流，
始终传入当前 sessionId，切换会话/连接时取消订阅，不增加 Host allowlist 或任务控制权限。
后台列表运行中优先、按时间倒序并使用虚拟列表；输出仅保留组件内存中的末尾 64K 字符，
丢失/截断有提示，观察不消费模型输出。工具分类摘要统计调用次数，不推断受影响文件数。
七种语言已补齐。Android check、Release APK 构建与 MIX 3 安装通过；真机已显示真实
目标、待办进度与后台任务列表。未验证本轮暗色、横屏、无障碍、目标操作或后台任务取消；
本轮仅提供只读展示。既有 Metro noble/hashes exports fallback 警告保留。

同日布局修正：非空短对话通过 contentContainer 的 flexGrow / flex-end 贴近输入区，
不在工具摘要与底部状态之间留整屏空白；按用户参考将目标/待办/后台任务显示为独立纤细胶囊，
目标状态、待办进度、当前后台任务与耗时在折叠态可见。生成中空输入区收成单行，
点击文字区展开原输入框；状态不伪造上下文百分比。摘要使用普通正文权重，保持 44dp 点击区域。
类型检查与 Release 构建通过。

## Chat screen module boundaries (2026-11-01)

`chat-screen.tsx` 保留页面编排与会话操作；`chat/composer.tsx` 和 `chat/action-menu.tsx`
负责输入区与更多操作菜单。附件选择、消息投影、滚动/阅读位置、命令与引用提示、快捷提示词、
返回键优先级分别位于 `chat/use-chat-{attachments,transcript,scroll,mentions,prompts,back-handler}.ts`。
文案映射保存 key，在渲染时读取当前语言；拍照与相册共用校验流程。发送失败的滚动恢复通过
命令与回滚闭包封装，保留会话切换/用户滚动后的失效保护。返回键监听读取最新面板状态；
运行中编辑时发送与独立停止按钮均可用，空输入仍可折叠为单行。

本轮共享包 build、Android check、44 文件 / 326 tests、production Hermes export 与 diff check
通过。先重建共享包后，旧 client-core dist 导致的 Hermes 类型错误消失；未修改 ACP 模型服务。
保留 Metro noble/hashes exports fallback 警告；Intelligent UI 未安装，使用安全 fallback。
未新增展示类测试，未构建 APK，未进行模拟器或真机交互验收。
