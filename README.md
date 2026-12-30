# OmniKit · 个人工具箱

个人自用的网页工具箱：根路径 `/` 是工具箱首页，每个工具占一个子路径（以后新增工具只需在首页加一张卡片）。

目前包含六个工具：

- **ClipRelay**（`/cliprelay`）：跨设备网页剪贴板——在一台电脑上发送文本、图片或文件，另一台电脑打开同一个房间即可实时看到，点一下卡片就能复制或下载。
- **DevKit**（`/devkit`）：开发者小工具集——JSON 格式化/压缩/校验、文本对比（Diff）、Base64 与 URL 编解码、MD5/SHA-1/SHA-256 哈希、随机密码、UUID v4、时间戳转换、正则测试、文本统计。全部在浏览器本地计算，数据不上传。
- **PicPress**（`/picpress`）：图片压缩——拖入或选择 JPG / PNG / WebP 图片，调节质量、限制最大边长、转换格式（WebP / JPEG / PNG），实时对比压缩前后的体积与尺寸并下载。全部在浏览器本地处理，原图不会上传。
- **CmdNotes**（`/cmdnotes`）：命令夹——保存常用命令与备注，支持搜索过滤、点击复制、选中复制、完整命令预览、编辑删除与撤销、置顶、JSON 导入导出，数据保存在浏览器本地，不联网不上传。
- **ChartKit**（`/chartkit`）：图表工坊——粘贴或编辑表格数据，实时生成柱状图、条形图、折线图、饼图、环形图、散点图、雷达图、漏斗图、热力图，可调标题、配色、图例、尺寸与背景，导出 PNG / SVG 及 JSON 配置。
- **GenKit**（`/genkit`）：生成器工具箱——二维码与条形码生成和图片解析、随机身份证号生成与校验、随机姓名/手机号/邮箱/地址/公司、随机密码、口令短语、UUID / Token / API Key。

## 功能

- **OmniKit 工具箱首页**：海报式设计，分为三个占满屏幕的段落——首屏（细颗粒噪点纹理 + 自动轮播切换工具与背景配色，巨字标题联动工具名，带暂停、分页切换与名言滚动条）、工具区（六张贴纸卡，3 列 × 2 行，进入对应工具）、尾屏（圆润几何字形 OMNIKIT 逐字弹入 + 工具主题色圆点跳落并严丝合缝嵌入字形圆槽 + 回到顶部）；桌面端带滚动吸附，支持浅色 / 深色主题，带巨字入场、旋转徽章、3D 倾斜卡片、滚动入场与顶部进度条等动效
- **DevKit 开发者工具集**：8 个本地小工具，左侧切换（支持 `#json`、`#diff` 等锚点直达），支持 ⌘/Ctrl + Enter 快捷执行、一键复制结果；纯前端、离线可用，哈希在纯 JS 中实现（不依赖仅 HTTPS 可用的 Web Crypto）
- **PicPress 图片压缩**：支持拖拽 / 点击多选 / 批量压缩，质量 30–100 可调、最大边长等比缩放、输出 WebP / JPEG / PNG 或保持原格式，单张下载或全部下载；纯前端 Canvas 处理，不依赖 HTTPS
- **CmdNotes 命令夹**：命令和备注存在浏览器本地，点击卡片即可复制整条命令，选中卡片中的部分文字松开鼠标可复制所选内容，`/` 或 `⌘/Ctrl + K` 聚焦搜索、`N` 新建、搜索框回车复制第一条结果、`⌘/Ctrl + Enter` 保存、删除后 5 秒内可撤销；支持置顶（置顶的命令始终排在前面）、JSON 备份导出与去重导入；纯前端实现，支持 HTTP 与移动端
- **ChartKit 图表工坊**：9 种图表类型纯 SVG 自绘，表格编辑器 / 批量粘贴 CSV、TSV、JSON / 文件导入，调标题、配色、图例位置、数值格式、小数位、排序、画布尺寸与背景，支持 PNG（1x/2x/3x）、SVG 导出、配置导入导出与本地自动保存
- **GenKit 生成器**：二维码（文本/链接、Wi-Fi、vCard、邮箱、短信，支持容错级别、颜色、留白、中心 Logo），条形码（Code 128 / EAN-13 / EAN-8 / UPC-A / Code 39，自动补全校验位），上传或拖入图片解析二维码/条形码；随机身份证号（地区、性别、生日范围、批量、CSV 导出、校验），姓名/手机/邮箱/地址/公司测试数据，随机密码、口令短语、UUID/Token/API Key；第三方解析/生成库已内嵌在本地 `public/vendor/`
- **工具内使用说明**：六个工具页右上角都有「?」按钮，点开可查看对应工具的操作说明（复制方式、快捷键、置顶、预览、撤销等）
- **统一视觉与主题**：工具箱首页和六个工具页共用同一套纸感网格 + 色块贴纸 + 硬边投影海报风（ClipRelay 蓝、DevKit 绿、PicPress 橙、CmdNotes 青、ChartKit 紫、GenKit 玫红）；顶栏右上角为统一的圆形菜单按钮，点开可切换浅色 / 深色 / 跟随系统、切换 English / 中文、减少动态效果与重置偏好，设置保存在浏览器本地
- **中英双语（默认中文）**：首页与六个工具页默认显示中文界面，可在右上角菜单切换到英文；输入框占位提示也会随语言切换。语言、主题与动态效果偏好均保存在浏览器本地，中文 / 英文切换后整页刷新保持一致
- **最近房间**：在 ClipRelay 首页（工具入口页）下方显示最近进过的房间（记录在浏览器本地），点击直接进入；每条右侧的 × 可从最近列表移除（只删记录，不删除房间本身）
- **房间码 + 分享链接**：4 位字母数字房间码（如 `A2B9`，已避开 `0/O/1/I/L` 等易混淆字符），第一台设备创建，第二台打开链接（`/cliprelay?room=A2B9`）或输入房间码即可加入；旧的 `/?room=A2B9` 链接会自动跳到 `/cliprelay?room=A2B9`
- **实时同步**：WebSocket 推送，另一端无需刷新；断线自动重连并补拉数据
- **三种内容**：文本（保留换行与空白）、图片（预览、点卡片复制图片）、文件（保留中文文件名）
- **多种发送方式**：输入后发送（`⌘/Ctrl + Enter` 快捷发送）、选择文件、直接粘贴截图（`⌘/Ctrl + V`）、把文件拖进页面；多文件自动排队上传并显示进度
- **快捷复制**：点击文本卡片复制整条内容；在卡片里选中部分文字，松开鼠标即自动复制所选内容；点击图片卡片复制图片（浏览器不支持时自动改为下载）；点击文件卡片复制文件下载链接
- **卡片操作**：右上角纯图标按钮——图钉＝置顶 / 取消置顶（蓝色为已置顶、灰色为未置顶）、下载＝保存文件、垃圾桶＝删除；顶栏右上角的「?」可随时查看复制方式说明
- **历史列表**：最新在前、长文本折叠显示并提供「预览」弹层查看和复制全文、一键清空
- **置顶**：置顶内容显示在顶部（宽屏为左侧固定栏）并长期保留不过期；取消置顶后恢复正常排序与过期规则
- **即点即删 + 5 秒撤销**：单条内容、清空全部、删除房间、移除最近房间都无需确认弹窗，点击立即生效，底部弹出 5 秒撤销条；单条/清空/房间可通过服务端快照恢复（含文件内容），超过时限后彻底清理
- **自动清理**：未置顶内容保留 7 天；每个房间最多 50 条（含置顶），满员时新内容挤掉最旧的未置顶内容；空闲 30 天的空房间自动删除
- **移动端适配**，键盘可操作，支持减少动效偏好
- 单进程零外部服务依赖，Docker 一键部署

默认限制（均可通过环境变量调整）：单文件 ≤ 20 MB、文本 ≤ 256 KB、每房间 ≤ 50 条（含置顶）、未置顶内容保留 7 天（置顶内容不过期）。

## 快速开始（本地）

需要 Node.js 20 及以上。

```bash
npm install
npm start
# 打开 http://localhost:3000
```

开发时可用 `npm run dev`（文件变更自动重启），测试用 `npm test`。

## 用 Docker 部署到服务器

先租一台有公网 IP 的云服务器（Ubuntu 22.04 / 24.04，1 核 1G 就够；要传 20 MB 文件建议带宽不低于 3 Mbps），安装 Docker（含 compose 插件）后，把本目录上传到服务器（`scp -r` 或 `git clone`）即可。

### 方式一：直接用 IP 访问（最快跑通）

1. 云服务器安全组 / 防火墙放行 TCP `3000` 端口
2. 在项目目录执行：

```bash
docker compose up -d --build
```

3. 两台设备都打开 `http://服务器公网IP:3000`

> ⚠️ 非 HTTPS 环境下浏览器会限制剪贴板能力：文本复制会自动降级仍然可用，但图片的“复制图片”会退化为下载。长期使用请用下面的 HTTPS 方式。

### 方式二：域名 + 自动 HTTPS（推荐）

前提：

- 有一个域名，A 记录已解析到服务器公网 IP
- 安全组放行 TCP `80`、`443`（以及 UDP `443`）
- 服务器 80 / 443 端口未被其他程序占用

```bash
cp .env.example .env
# 编辑 .env，把 DOMAIN 改成你的域名，例如 DOMAIN=clip.example.com
docker compose -f docker-compose.https.yml up -d --build
```

Caddy 会自动申请并续期 Let's Encrypt 证书，之后访问 `https://你的域名` 即可（WebSocket 自动走 `wss://`）。国内服务器上使用域名需要完成 ICP 备案。

### 常用运维

```bash
# 查看日志
docker compose logs -f cliprelay
# HTTPS 方式
docker compose -f docker-compose.https.yml logs -f

# 更新代码后重新构建
docker compose up -d --build

# 停止（不删除数据卷）
docker compose down
```

数据保存在 Docker 卷 `cliprelay-data` 的 `/app/data` 下（`store.json` 元数据 + `files/` 文件）。备份/迁移时复制该卷即可；`docker compose down -v` 会连同数据一起删除。

如果服务器无法访问 Docker Hub（构建时报 `failed to fetch anonymous token` 或连接超时），可以换一个可用的镜像源构建，例如：

```bash
NODE_IMAGE=docker.1ms.run/library/node:24-alpine docker compose up -d --build
# HTTPS 方式：
NODE_IMAGE=docker.1ms.run/library/node:24-alpine docker compose -f docker-compose.https.yml up -d --build
```

也可以把 `NODE_IMAGE` 写进 `.env` 长期生效（镜像源地址可按实际网络情况更换）。

不想用 Docker 也可以直接跑：`npm ci --omit=dev && PORT=3000 node server.js`，再用 systemd / pm2 守护，前面挂 Caddy 或 Nginx 反代并启用 HTTPS。

### 没有服务器时临时使用

本机 `npm start` 后，用内网穿透/隧道工具把本地端口暴露成 HTTPS 地址即可，例如：

```bash
cloudflared tunnel --url http://localhost:3000
```

拿到临时 `https://xxx.trycloudflare.com` 地址后两台设备都能访问（本机需保持开机）。仅适合临时使用。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | 监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `DATA_DIR` | `./data` | 数据目录（`store.json` 与 `files/`） |
| `MAX_FILE_MB` | `20` | 单个文件大小上限（MB） |
| `MAX_TEXT_KB` | `256` | 单条文本大小上限（KB） |
| `MAX_ITEMS_PER_ROOM` | `50` | 每个房间保留的最大条数，超出挤掉最旧的 |
| `ITEM_TTL_DAYS` | `7` | 未置顶内容的保留天数（置顶内容不过期） |
| `ROOM_IDLE_TTL_DAYS` | `30` | 空房间空闲多久后自动删除 |
| `CLEANUP_INTERVAL_MS` | `600000` | 后台清理任务的执行间隔（毫秒） |

## 使用说明

1. 打开首页，点 **ClipRelay** 卡片进入工具（地址 `/cliprelay`）；顶栏面包屑可以随时回工具箱或 ClipRelay 首页。
2. 第一台设备点 **创建新房间**，进入后点顶栏的房间码即可复制分享链接（`/cliprelay?room=XXXX`），把链接发到另一台设备。
3. 第二台设备打开链接（或在 ClipRelay 首页输入房间码）进入同一个房间。ClipRelay 首页的“最近房间”会记下进过的房间，下次可以直接点进去。
4. 发送：
   - 文本：输入内容后点 **发送** 或按 `⌘/Ctrl + Enter`
   - 图片/文件：点 **上传文件或图片**、把文件拖进页面，或截图后直接 `⌘/Ctrl + V` 粘贴
5. 复制：**点击文本卡片**复制整条内容；**拖选卡片中的部分文字**后松开鼠标即复制所选内容；**点击图片卡片**复制图片；**点击文件卡片**复制文件下载链接。
6. 卡片右上角图标：**图钉**＝置顶 / 取消置顶（蓝色实心表示已置顶，置顶内容长期保留不受 7 天过期影响），**下载**＝保存文件，**垃圾桶**＝删除。
7. 顶栏右上角的「?」里有复制方式说明；不用的内容可以单条删除，或 **清空全部**（只清内容、保留房间，会连同置顶内容一起清空）。
8. 想彻底销毁房间，点列表右上角的 **删除房间**（二次确认）：房间和全部内容、文件一并删除，房间码立即失效，其他在线设备会断开并提示“房间已被删除”。
9. 首页点 **DevKit** 卡片进入 `/devkit`，左侧切换 8 个开发者小工具，地址栏锚点（如 `/devkit#regex`）可直接定位。
10. 首页点 **PicPress** 卡片进入 `/picpress`，拖入或选择图片，调整输出格式、质量和最大边长，结果会实时更新，点 **下载** 或 **下载全部** 保存压缩后的图片。
11. 首页点 **CmdNotes** 卡片进入 `/cmdnotes`，点 **添加命令** 或按 `N` 保存命令和备注；搜索后按回车复制第一条结果，或点击卡片直接复制；右上角可以导出 / 导入 JSON 备份。

## 安全与数据说明

- 房间码是唯一访问凭证：4 位随机码共约 81 万种组合，日常使用很难撞上，但不能抵御针对性的枚举猜测；请不要把房间链接发到公开场合，敏感内容建议用完即清空。如需更长房间码，可修改 `src/rooms.js` 里的 `CODE_LENGTH`（前端 `public/app.js` 的 `formatRoomInput` / `parseRoomCode` 同步调整）。
- 服务端以明文保存内容（不做端到端加密），数据存放于你自己的服务器 `DATA_DIR`；过期内容与对应文件会被定时清理。
- 上传文件仅能通过 `房间码 + 条目 ID` 访问；非图片类文件一律以附件方式下载，图片仅在白名单类型下内联预览。
- 公网使用请启用 HTTPS，否则内容与房间码会以明文经过网络传输。
- 公网上任何人都可以调用创建房间接口，若担心被滥用，可在反向代理层加访问限制（如 IP 白名单 / Basic Auth），或把服务只放在自己的内网。
- 当前为单进程内存 + JSON 文件存储，适合个人 / 小团队自用，不支持多实例水平扩展。

## 项目结构

```
server.js                 入口：加载配置、启动服务与定时清理、优雅退出
src/
  config.js               环境变量解析
  rooms.js                房间码生成与校验
  store.js                房间/条目存储（JSON 文件 + 本地文件）、过期清理
  app.js                  Express 路由、上传处理、静态资源、WebSocket 广播
public/
  index.html              工具箱首页 OmniKit（工具卡片）
  home.css                工具箱首页样式（纸感底 / 色块贴纸 / 海报式大排版）
  home.js                 工具箱首页首屏自动轮播、背景配色切换、分页控制与尾屏字母圆点动效
  motion.js               通用动效：逐字入场、磁吸按钮、3D 倾斜卡片、交互点阵
  shared.css              公共主题变量（浅色/深色）、极光/点阵/噪点背景、通用图标按钮
  theme.js                主题与动态效果偏好（浅色 / 深色 / 跟随系统，圆形扩散过渡）
  site-menu.js            右上角圆形菜单：主题、语言、动态效果与偏好重置
  i18n.js                 英文界面翻译层（默认中文，切换到英文时启用，DOM/属性/占位符/动态文案实时翻译，含 ChartKit 英文示例数据）
  cliprelay/
    index.html            ClipRelay 工具页（工具入口 + 最近房间 / 房间 / 错误页）
    styles.css            ClipRelay 样式
    app.js                ClipRelay 前端逻辑：路由、最近房间、主题提示、WebSocket 重连、上传队列、复制/下载
  devkit/
    index.html            DevKit 工具页（8 个小工具）
    devkit.css            DevKit 样式（纸感 + 绿色贴纸主题）
    devkit.js             DevKit 交互逻辑
    hash.js               纯 JS 的 MD5 / SHA-1 / SHA-256 实现
  picpress/
    index.html            PicPress 图片压缩工具页
    picpress.css          PicPress 样式（纸感 + 橙色贴纸主题）
    picpress.js           PicPress 交互逻辑（Canvas 压缩、缩放、格式转换、下载）
  cmdnotes/
    index.html            CmdNotes 命令夹工具页
    cmdnotes.css          CmdNotes 样式（纸感 + 青色贴纸主题）
    cmdnotes.js           命令夹交互逻辑：搜索、复制、编辑删除撤销、本地存储、导入导出
  chartkit/
    index.html            ChartKit 图表工坊工具页
    chartkit.css          ChartKit 样式（纸感 + 紫色贴纸主题）
    chartkit.js           9 种图表 SVG 渲染、数据表格、配置、导出与本地保存
  genkit/
    index.html            GenKit 生成器工具页
    genkit.css            GenKit 样式（纸感 + 玫红贴纸主题）
    genkit.js             二维码/条形码生成解析、随机数据、密码口令与 Token
  vendor/
    jsQR.js               二维码解析（Apache-2.0）
    qrcode-generator.js   二维码生成（MIT）
    jsbarcode.min.js      条形码生成（MIT）
    zxing.min.js          二维码/条形码解析（Apache-2.0）
  custom-select.css       自定义下拉框样式
  custom-select.js        原生 select 渐进增强为站内风格下拉框
  help.js                 工具页右上角「?」使用说明浮层
test/
  rooms.test.js           房间码工具测试
  store.test.js           存储与清理逻辑测试
  api.test.js             HTTP API、上传下载、WebSocket、过期广播、页面路由测试
  hash.test.js            纯 JS 哈希实现与 Node crypto 结果对比
Dockerfile
docker-compose.yml        HTTP 部署（3000 端口）
docker-compose.https.yml  域名 + Caddy 自动 HTTPS 部署
Caddyfile                 反向代理配置（供 https 部署使用）
.env.example              环境变量示例
```

## 测试

```bash
npm test
```

使用 Node.js 内置测试运行器（`node --test`），覆盖房间码校验、存储上限挤出、置顶/取消置顶与满员拒绝、文件清理、过期清理、HTTP API、文件上传下载、中文文件名、大小限制、WebSocket 实时广播、未知房间关闭码、首页与四个工具页路由、纯 JS 哈希实现等场景。
