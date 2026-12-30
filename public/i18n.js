(function () {
  const STORAGE_KEY = 'omnikit:lang';
  const CJK = /[\u4e00-\u9fff]/;
  const root = document.documentElement;

  function readLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  }

  const lang = readLang();
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  root.dataset.lang = lang;

  function setLang(next) {
    const value = next === 'zh' ? 'zh' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // ignore unavailable storage
    }
    window.location.reload();
  }

  window.OmniI18n = {
    lang,
    get: () => lang,
    set: setLang,
  };

  if (lang === 'zh') return;

  const MAP = {
 "+ 添加列": "+ Add column",
 "+ 添加行": "+ Add row",
 "0 位": "0 chars",
 "0 条": "0 items",
 "1 位": "1 char",
 "2 位": "2 chars",
 "3 位": "3 chars",
 "4 位": "4 chars",
 "9 种图表 · SVG 矢量绘制 · PNG / SVG 导出": "9 chart types · SVG vector rendering · PNG / SVG export",
 "API Key（sk_ 开头）": "API Key (starts with sk_)",
 "Base64 编解码": "Base64 Encode/Decode",
 "Base64URL 32 位": "Base64URL (32 chars)",
 "Hex 32 位": "Hex (32 chars)",
 "JPG / PNG / WebP 压缩 · 缩放 · 格式转换": "JPG / PNG / WebP compression · Resize · Format conversion",
 "JSON · Diff · 编解码 · 哈希 · 时间戳 · 正则 · 文本统计": "JSON · Diff · Encode/Decode · Hash · Timestamp · Regex · Text stats",
 "JSON 格式化": "JSON Formatter",
 "JSON 解析失败会提示错误信息，文本对比每边最多 2000 行": "Invalid JSON shows an error message; text diff supports up to 2000 lines per side",
 "JSON、Diff、Base64、URL 点按钮执行，或按": "Click a button to run JSON, Diff, Base64, or URL, or press",
 "OmniKit · 个人工具箱": "OmniKit · Personal Toolbox",
 "PERSONAL TOOLBOX — 个人工具箱": "PERSONAL TOOLBOX — SIX TOOLS",
 "PNG 倍率": "PNG scale",
 "PNG（无损）": "PNG (lossless)",
 "URL 编解码": "URL Encode/Decode",
 "UTF-8 字节": "UTF-8 bytes",
 "WebP（通常更小）": "WebP (usually smaller)",
 "Wi-Fi 名称（SSID）": "Wi-Fi name (SSID)",
 "X 轴名称": "X-axis label",
 "Y 轴名称": "Y-axis label",
 "“简单是可靠性的前提。” — EDSGER DIJKSTRA ✦ “先让它工作，再让它正确，最后让它变快。” — KENT BECK ✦ “好的设计是尽可能少的设计。” — DIETER RAMS ✦ “任何足够先进的技术都与魔法无异。” — ARTHUR C. CLARKE ✦ “程序是写给人读的，只是顺便让机器执行。” — HAROLD ABELSON ✦ “预测未来的最好方式，就是创造未来。” — ALAN KAY ✦": "“Simplicity is prerequisite for reliability.” — EDSGER DIJKSTRA ✦ “First make it work, then make it right, then make it fast.” — KENT BECK ✦ “Good design is as little design as possible.” — DIETER RAMS ✦ “Any sufficiently advanced technology is indistinguishable from magic.” — ARTHUR C. CLARKE ✦ “Programs must be written for people to read, and only incidentally for machines to execute.” — HAROLD ABELSON ✦ “The best way to predict the future is to invent it.” — ALAN KAY ✦",
 "上传后自动识别条码格式和内容": "Auto-detects the barcode format and content after upload",
 "上传后自动识别，识别结果仅在本机处理": "Auto-detected after upload; results are processed only on this device",
 "上传文件或图片": "Upload a file or image",
 "上方": "Top",
 "下划线 _": "Underscore _",
 "下方": "Bottom",
 "下载 PNG": "Download PNG",
 "下载 SVG": "Download SVG",
 "下载全部": "Download all",
 "不排序": "No sorting",
 "个人工具箱": "Personal Toolbox",
 "中心 Logo（可选）": "Center logo (optional)",
 "中文姓名": "Chinese name",
 "中文字符": "Chinese characters",
 "主题": "Theme",
 "二维码": "QR code",
 "二维码 / 条形码": "QR code / Barcode",
 "二维码 · 条形码 · 随机数据 · 密码口令": "QR code · Barcode · Random data · Passwords",
 "二维码生成与解析": "QR Code Generator & Reader",
 "交换": "Swap",
 "仅用于测试、演示和表单联调，请勿用于真实身份伪造或非法用途。": "For testing, demos, and form integration only. Do not use for real identity fraud or illegal purposes.",
 "使用 encodeURIComponent / decodeURIComponent": "Uses encodeURIComponent / decodeURIComponent",
 "保存": "Save",
 "保持原格式": "Keep original format",
 "全部命令": "All commands",
 "全部工具": "All tools",
 "公司 / 组织": "Company / Organization",
 "公司名称": "Company name",
 "共": "Total",
 "关闭": "Close",
 "内容类型": "Content type",
 "内容预览": "Content preview",
 "出生日期止": "Birth date (to)",
 "出生日期起": "Birth date (from)",
 "分隔符": "Delimiter",
 "创建新房间": "Create new room",
 "删除后 5 秒内可在底部点「撤销」恢复": "Restorable within 5 seconds after deletion by clicking “Undo” at the bottom",
 "删除房间": "Delete room",
 "前景色": "Foreground color",
 "副标题": "Subtitle",
 "加密方式": "Encryption",
 "匹配高亮": "Highlight matches",
 "升序": "Ascending",
 "单词数": "Words",
 "卡片右上角图标": "Icon at top-right of card",
 "卡片显示压缩前后的体积和尺寸，点「下载」保存单张": "Each card shows file size and dimensions before/after compression; click “Download” to save a single image",
 "压缩": "Compress",
 "压缩后": "After compression",
 "原图": "Original",
 "原文本": "Original text",
 "发送": "Send",
 "取消": "Cancel",
 "口令短语": "Passphrase",
 "可粘贴截图，或把文件拖到这里": "Paste a screenshot or drag files here",
 "右侧": "Right",
 "同步内容": "Sync content",
 "名片 vCard": "Contact card (vCard)",
 "命令": "Commands",
 "命令夹 · 常用命令速查与一键复制": "Command notes · Quick lookup & one-click copy for common commands",
 "命令夹 · 把常用命令和备注存到一起，搜一下、点一下，直接复制。": "CmdNotes · Save common commands and notes together; search, click, copy.",
 "命令预览": "Command preview",
 "哈希 / 密码 / UUID": "Hash / Password / UUID",
 "哈希、时间、密码、UUID 旁边的「复制」可单独复制结果": "Click “Copy” next to Hash, Time, Password, or UUID to copy each result individually",
 "哈希、时间戳、正则、文本统计会随输入实时更新": "Hash, timestamp, regex, and text stats update in real time as you type",
 "回到顶部": "Back to top",
 "图例位置": "Legend position",
 "图片压缩 · 调质量、改尺寸、换格式": "Image compression · Adjust quality, resize, convert formats",
 "图片压缩 · 调质量、改尺寸、换格式。": "Image compression · Adjust quality, resize, convert format.",
 "图表工坊 · 9 种图表，导出 PNG / SVG": "Chart builder · 9 chart types, export PNG / SVG",
 "图表工坊 · 粘贴或编辑数据，实时生成图表，导出高清 PNG / SVG。": "ChartKit · Paste or edit data to generate charts in real time, export HD PNG / SVG.",
 "图表类型": "Chart type",
 "在另一台设备打开这个房间，或在上方发送第一条文本、图片或文件。": "Open this room on another device, or send the first text, image, or file above.",
 "在左侧修改数据与样式，图表会实时更新": "Edit data and style on the left; the chart updates in real time",
 "在条码下方显示内容": "Show content below the barcode",
 "地址": "Address",
 "堆叠柱状": "Stacked bar",
 "备注": "Note",
 "复制": "Copy",
 "复制全部": "Copy all",
 "复制内容": "Copy content",
 "复制房间链接": "Copy room link",
 "复制整条内容": "Copy entire content",
 "复制结果": "Copy result",
 "大写字母": "Uppercase letters",
 "女": "Female",
 "姓名": "Name",
 "字符（不含空白）": "Characters (excluding whitespace)",
 "字符（含空格）": "Characters (including spaces)",
 "容错级别": "Error correction level",
 "宽度 px": "Width (px)",
 "密码": "Password",
 "密码与口令生成": "Password & Passphrase Generator",
 "密码口令": "Passwords",
 "对比": "Compare",
 "导入": "Import",
 "导入文件": "Import file",
 "导入配置": "Import config",
 "导出": "Export",
 "导出 / 导入": "Export / Import",
 "导出 CSV": "Export CSV",
 "导出尺寸": "Export size",
 "导出配置": "Export config",
 "小写字母": "Lowercase letters",
 "小数位": "Decimal places",
 "尺寸预设": "Size presets",
 "工具": "Tools",
 "左侧切换 8 个小工具，地址栏": "Switch among 8 mini tools on the left; address bar",
 "左侧切换二维码、条形码、随机数据、密码口令四个模块": "Switch between QR code, barcode, random data, and passwords in the left panel",
 "左侧调整输出格式、质量、最大边长，修改后自动重新压缩": "Adjust output format, quality, and max dimension on the left; changes trigger automatic recompression",
 "左侧选择图表类型，在表格里直接修改数据或增删行列": "Choose a chart type on the left; edit data or add/remove rows and columns directly in the table",
 "已删除": "Deleted",
 "平滑曲线": "Smooth curves",
 "开发者小工具集 · 8 个小工具": "Developer toolkit · 8 handy tools",
 "开发者小工具集 · 8 个小工具。": "Developer mini tools · 8 tools.",
 "开发者小工具集 · JSON、Diff、编解码…": "Developer mini tools · JSON, Diff, Encode/Decode…",
 "张": "images",
 "强度：—": "Strength: —",
 "当前毫秒": "Current milliseconds",
 "当前秒": "Current seconds",
 "快捷键：/ 搜索 · N 新建 · Enter 复制第一条 · Esc 清空": "Shortcuts: / search · N new · Enter copy first · Esc clear",
 "怎么复制": "How to copy",
 "怎么复制 / 使用说明": "How to copy / Usage",
 "怎么用 ChartKit": "How to use ChartKit",
 "怎么用 DevKit": "How to use DevKit",
 "怎么用 GenKit": "How to use GenKit",
 "怎么用 PicPress": "How to use PicPress",
 "性别": "Gender",
 "或": "or",
 "或点击选择 · 支持 JPG / PNG / WebP，可多选": "or click to select · supports JPG / PNG / WebP, multiple files allowed",
 "或输入房间码": "or enter a room code",
 "房间不存在或已过期": "Room not found or expired",
 "手机号": "Phone number",
 "打开 ClipRelay": "Open ClipRelay",
 "打开工具": "Open tool",
 "批量粘贴 CSV / TSV / JSON": "Paste CSV / TSV / JSON in bulk",
 "把图片拖到左边，或点击选择图片，压缩结果会出现在这里。": "Drag images to the left or click to select them; compressed results will appear here.",
 "拖入图片": "Drag images here",
 "拖入图片或点击「选择图片」，支持 JPG / PNG / WebP，可一次多选": "Drag images here or click “Select images”; supports JPG / PNG / WebP and multiple selection",
 "按行对比，每边最多 2000 行": "Line-by-line comparison, up to 2000 lines per side",
 "排除易混淆字符（0O1lI）": "Exclude ambiguous characters (0O1lI)",
 "搜索命令或备注": "Search commands or notes",
 "搜索框回车": "Press Enter in the search box",
 "撤销": "Undo",
 "支持 Code 128 / EAN-13 / EAN-8 / UPC-A / Code 39": "Supports Code 128 / EAN-13 / EAN-8 / UPC-A / Code 39",
 "支持 PNG / JPG / WebP 截图": "Supports PNG / JPG / WebP screenshots",
 "支持中文等 UTF-8 文本；解码时兼容 URL-safe 变体": "Supports UTF-8 text; decoding also accepts URL-safe variants",
 "支持生成的条码或截图": "Supports generated barcodes or screenshots",
 "支持粘贴 / 导入 CSV、TSV、JSON，第一列是分类，其余列是数值系列": "Supports pasting / importing CSV, TSV, JSON: the first column is the category, and the rest are numeric series",
 "收件人": "Recipient",
 "数值前缀": "Value prefix",
 "数值后缀": "Value suffix",
 "数字": "Numbers",
 "数据": "Data",
 "数据排序": "Sort data",
 "数据点": "Data points",
 "数据类型": "Data type",
 "数量": "Count",
 "文本 / 链接": "Text / Link",
 "文本 → 哈希（实时计算）": "Text → Hash (live)",
 "文本对比": "Text diff",
 "文本或链接": "Text or link",
 "文本统计": "Text stats",
 "新建命令": "New command",
 "新文本": "New text",
 "无密码": "No password",
 "日期 → 时间戳（本地时间）": "Date → Timestamp (local time)",
 "时间戳": "Timestamp",
 "时间戳 → 日期（秒或毫秒，自动识别）": "Timestamp → Date (seconds or ms, auto-detected)",
 "时间戳转换": "Timestamp converter",
 "显示图例": "Show legend",
 "显示数值": "Show values",
 "显示网格": "Show grid",
 "最大边长（px）": "Max side (px)",
 "最近房间": "Recent rooms",
 "未置顶内容保留 7 天，置顶内容长期保留": "Unpinned content is kept for 7 days; pinned content is kept indefinitely",
 "本地": "Local",
 "条宽": "Bar width",
 "条形码": "Barcode",
 "条形码生成与解析": "Barcode generation & decoding",
 "条码内容": "Barcode content",
 "条码格式": "Barcode format",
 "条码颜色": "Barcode color",
 "柱状图": "Column chart",
 "标题": "Title",
 "标题与坐标轴": "Title & axes",
 "校验": "Validate",
 "样式": "Style",
 "格式化": "Format",
 "正则测试": "Regex tester",
 "正则表达式": "Regular expression",
 "正在进入房间…": "Joining room…",
 "正文": "Body",
 "毫秒": "Milliseconds",
 "汇总栏可「下载全部」或「清空」；输出 PNG 时质量滑块不生效": "Use Download all or Clear in the summary bar; the quality slider has no effect when exporting PNG",
 "测试数据批量生成": "Bulk test data generation",
 "测试文本": "Test text",
 "浏览器存储不可用，改动不会被保存。": "Browser storage is unavailable; changes won't be saved.",
 "深色": "Dark",
 "添加命令": "Add command",
 "清空": "Clear",
 "清空全部": "Clear all",
 "点 .": "Dot .",
 "点击切换": "Click to switch",
 "点击命令卡片": "Click a command card",
 "点击图片卡片": "Click an image card",
 "点击文件卡片": "Click a file card",
 "点击文本卡片": "Click a text card",
 "点击格式下拉框，可用方向键切换并按 Enter 确认": "Click the format dropdown; use arrow keys to switch and Enter to confirm",
 "点击选择或拖入二维码图片": "Click to select or drop a QR code image",
 "点击选择或拖入条形码图片": "Click to select or drop a barcode image",
 "点右上角「下载 PNG / 下载 SVG」导出成图；支持导出 / 导入配置和本地自动保存": "Click Download PNG / Download SVG in the top right to export; supports config export / import and local autosave",
 "生成": "Generate",
 "生成 UUID": "Generate UUID",
 "生成二维码": "Generate QR code",
 "生成口令": "Generate passphrase",
 "生成器工具箱 · 二维码、条形码、随机数据、密码": "Generator toolkit · QR codes, barcodes, random data, passwords",
 "生成器工具箱 · 二维码与条形码生成解析、随机数据、密码与口令，一站搞定。": "Generator Toolkit · QR code and barcode generation/decoding, random data, passwords, and passphrases—all in one place.",
 "生成密码": "Generate password",
 "生成条形码": "Generate barcode",
 "生成测试数据": "Generate test data",
 "生成的身份证与测试数据仅用于测试和演示，请勿用于真实身份用途": "Generated ID numbers and test data are for testing and demos only; do not use for real identity purposes",
 "生成身份证号": "Generate ID number",
 "电话": "Phone",
 "男": "Male",
 "画布与导出": "Canvas & export",
 "留白 px": "Margin px",
 "留白（模块）": "Quiet zone (modules)",
 "相对": "Relative",
 "省份 / 地区": "Province / Region",
 "短信": "SMS",
 "短信内容": "SMS content",
 "短横线 -": "Hyphen -",
 "示例": "Example",
 "秒": "seconds",
 "移除": "Remove",
 "空格": "Spaces",
 "符号": "Symbols",
 "第一列为分类 / X 轴": "First column is category / X axis",
 "等可直接定位": "etc. to jump directly",
 "类型": "Type",
 "粘贴 JSON 后点「格式化」，或按 ⌘/Ctrl + Enter": "Paste JSON, then click Format or press ⌘/Ctrl + Enter",
 "纯白": "Pure white",
 "纸白": "Paper white",
 "结果": "Result",
 "编码": "Encode",
 "编解码": "Encode / Decode",
 "置顶": "Pin",
 "聚焦搜索": "Focus search",
 "背景": "Background",
 "背景色": "Background color",
 "背景颜色": "Background color",
 "自定义": "Custom",
 "英文单词": "English words",
 "行数": "Lines",
 "要发送的文本": "Text to send",
 "解析二维码": "Decode QR code",
 "解析并替换数据": "Decode & replace data",
 "解析条形码": "Decode barcode",
 "解码": "Decode",
 "误删了？": "Deleted by mistake?",
 "请至少输入一行有效数据": "Enter at least one valid row of data",
 "调整标题、图例、颜色、尺寸等配置，右侧实时预览": "Adjust title, legend, colors, size, and other settings with a live preview on the right",
 "质量": "Quality",
 "质量越高越清晰，文件也越大；WebP 通常压缩率更高。": "Higher quality means sharper images and larger files; WebP usually compresses better.",
 "跨设备剪贴板 · 文本、图片、文件": "Cross-device clipboard · Text, images, files",
 "跳到命令列表": "Jump to command list",
 "身份证号校验": "ID number validation",
 "输入": "Input",
 "输入 JSON": "Enter JSON",
 "输入内容后自动生成，可下载 PNG 或 SVG": "Generates automatically as you type; download as PNG or SVG",
 "输入文本或 Base64": "Enter text or Base64",
 "输入文本（实时统计）": "Enter text (live stats)",
 "输入正则表达式后自动匹配": "Enter a regular expression to match automatically",
 "输出格式": "Output format",
 "返回首页": "Back to home",
 "还没有图片": "No images yet",
 "还没有进入过房间": "You haven't joined any rooms yet",
 "这里还没有内容": "Nothing here yet",
 "进入房间": "Join room",
 "连接中…": "Connecting…",
 "追加随机数字": "Append random digits",
 "退出": "Leave",
 "选中卡片里的部分文字": "Select part of the text in a card",
 "选择图片": "Choose image",
 "透明": "Transparent",
 "邮箱": "Email",
 "配色": "Color scheme",
 "重新生成": "Regenerate",
 "重置示例": "Reset example",
 "重试": "Retry",
 "长度": "Length",
 "降序": "Descending",
 "随机": "Random",
 "随机密码": "Random password",
 "随机数据": "Random data",
 "随机数据生成": "Random data generator",
 "随机身份证号（18 位）": "Random 18-digit ID number",
 "隐藏网络": "Hide network",
 "需要启用 JavaScript 才能使用 ClipRelay。": "JavaScript is required to use ClipRelay.",
 "面积填充": "Area fill",
 "饼图、环形图、漏斗图使用第一个数值列；热力图使用全部数值列": "Pie, doughnut, and funnel charts use the first numeric column; heatmaps use all numeric columns",
 "首字母大写": "Capitalize",
 "高度 px": "Height px",
 "：上半部分生成并支持 PNG / SVG 下载，下半部分上传图片解析内容": ": Top section generates with PNG / SVG download; bottom section uploads an image to decode its content",
 "：右上角可备份或合并 JSON 数据；按": ": Use the top right to back up or merge JSON data; press",
 "：图钉＝置顶 / 取消置顶、眼睛＝预览完整命令、铅笔＝编辑、垃圾桶＝删除": ": Pin = pin / unpin, eye = preview full command, pencil = edit, trash = delete",
 "：图钉＝置顶 / 取消置顶（蓝色为已置顶）、眼睛＝预览完整长文本、下载＝保存文件、垃圾桶＝删除": ": Pin = pin / unpin (blue means pinned), eye = preview full long text, download = save file, trash = delete",
 "：复制图片（浏览器不支持时改为下载）": ": Copy image (falls back to download if unsupported)",
 "：复制整条内容": ": Copy entire entry",
 "：复制整条命令": ": Copy entire command",
 "：复制文件下载链接": ": Copy file download link",
 "：复制第一条搜索结果；按": ": Copy the first search result; press",
 "：松开鼠标即复制所选内容": ": Release the mouse to copy the selected text",
 "：生成合法校验位的测试身份证号，或批量生成姓名、手机、邮箱、地址、公司；可校验身份证": ": Generate test ID numbers with valid checksums, or bulk-generate names, phones, emails, addresses, and companies; also validates ID numbers",
 "：生成随机密码、口令短语、UUID / Token，支持批量复制": ": Generate random passwords, passphrases, UUIDs / Tokens, with batch copy",
 "1700000000 或 1700000000000": "1700000000 or 1700000000000",
 "ChartKit · 图表工坊：粘贴或编辑数据，实时生成柱状图、条形图、折线图、饼图、环形图、散点图、雷达图、漏斗图、热力图，导出 PNG / SVG。": "ChartKit · Chart Studio: paste or edit data to instantly generate bar, horizontal bar, line, pie, doughnut, scatter, radar, funnel, and heatmap charts, exportable as PNG / SVG.",
 "ClipRelay · 跨设备剪贴板：传文本、图片和文件。": "ClipRelay · Cross-device clipboard: send text, images, and files.",
 "CmdNotes · 命令夹：保存常用命令与备注，搜索后一点即复制。": "CmdNotes · Command Notes: save frequently used commands and notes, search and copy with one click.",
 "DevKit · 开发者小工具集：JSON、文本对比、编解码、哈希、时间戳、正则、文本统计。": "DevKit · Developer mini-tools: JSON, text diff, encode/decode, hashing, timestamps, regex, text stats.",
 "GenKit · 生成器工具箱：二维码与条形码生成解析、随机身份证、测试数据、密码与口令、Token。": "GenKit · Generator Toolkit: QR code and barcode generation/decoding, random IDs, test data, passwords and passphrases, Tokens.",
 "OmniKit 首页": "OmniKit Home",
 "PicPress · 图片压缩：压缩、缩放、转换图片格式。": "PicPress · Image Compressor: compress, resize, and convert image formats.",
 "上传二维码图片": "Upload QR code image",
 "上传条形码图片": "Upload barcode image",
 "不限制": "Unlimited",
 "主题：跟随系统（点击切换）": "Theme: System (click to switch)",
 "任意文本，或要解码的 Base64…": "Any text, or Base64 to decode…",
 "位置": "Position",
 "你好": "Hello",
 "使用说明": "Instructions",
 "全局": "Global",
 "关闭预览": "Close preview",
 "分类,系列1,系列2\n1月,120,45\n2月,168,62": "Category,Series 1,Series 2\nJan,120,45\nFeb,168,62",
 "切换主题": "Toggle theme",
 "切换展示的工具": "Toggle visible tools",
 "压缩结果": "Compression result",
 "发送内容": "Send content",
 "可选": "Optional",
 "可选副标题": "Optional subtitle",
 "图表标题": "Chart title",
 "图表配置": "Chart settings",
 "图表预览": "Chart preview",
 "复制方式说明": "Copy method instructions",
 "多行": "Multiline",
 "如 %": "e.g. %",
 "如 ¥": "e.g. ¥",
 "完整命令": "Full command",
 "导入备份": "Import backup",
 "导出备份": "Export backup",
 "小工具列表": "Tool list",
 "张三": "John Doe",
 "忽略大小写": "Ignore case",
 "房间码": "Room code",
 "打开 ChartKit 工具": "Open ChartKit",
 "打开 ClipRelay 工具": "Open ClipRelay",
 "打开 CmdNotes 工具": "Open CmdNotes",
 "打开 DevKit 工具": "Open DevKit",
 "打开 GenKit 工具": "Open GenKit",
 "打开 PicPress 工具": "Open PicPress",
 "搜索命令或备注…": "Search commands or notes…",
 "新版本…": "Newer version…",
 "旧版本…": "Older version…",
 "显示 ChartKit": "Show ChartKit",
 "显示 ClipRelay": "Show ClipRelay",
 "显示 CmdNotes": "Show CmdNotes",
 "显示 DevKit": "Show DevKit",
 "显示 GenKit": "Show GenKit",
 "显示 PicPress": "Show PicPress",
 "清除搜索": "Clear search",
 "点击复制房间链接": "Click to copy room link",
 "点击生成后显示结果": "Click Generate to see results",
 "生成器模块": "Generator modules",
 "粘贴或输入文本…": "Paste or enter text…",
 "粘贴或输入要发送的内容…": "Paste or enter content to send…",
 "粘贴要匹配的文本…": "Paste text to match…",
 "系列颜色": "Series colors",
 "给这条命令起个好找的名字": "Give this command an easy-to-find name",
 "要编码的文本，或含 %XX 的字符串…": "Text to encode, or a string containing %XX…",
 "输入 18 位身份证号": "Enter 18-digit ID number",
 "输入命令，支持多行": "Enter command (multiline supported)",
 "输入条码内容": "Enter barcode content",
 "输入要计算哈希的文本…": "Enter text to hash…",
 "返回 OmniKit 工具箱": "Back to OmniKit Toolbox",
 "返回工具箱": "Back to Toolbox",
 "选择或拖入图片": "Choose or drop an image",
 "1月": "Jan",
 "2026 上半年 · 示例数据": "H1 2026 · Sample data",
 "2月": "Feb",
 "3月": "Mar",
 "4月": "Apr",
 "5月": "May",
 "6月": "Jun",
 "PNG 为无损格式，质量滑块不生效；想要更小体积可以改用 WebP 或 JPEG。": "PNG is lossless, so the quality slider has no effect; use WebP or JPEG for smaller files.",
 "下载": "Download",
 "从最近列表移除": "Remove from recents",
 "刚刚": "Just now",
 "创建房间失败，请稍后重试": "Failed to create room. Please try again later.",
 "删除": "Delete",
 "删除失败，请重试": "Delete failed. Please try again.",
 "删除房间失败，请重试": "Failed to delete room. Please try again.",
 "压缩中…": "Compressing…",
 "压缩失败": "Compression failed",
 "压缩失败，请尝试其他格式": "Compression failed. Try another format.",
 "发送失败，请重试": "Send failed. Please try again.",
 "取消置顶": "Unpin",
 "命令夹：写入本地记录失败": "CmdNotes: Failed to write local records",
 "命令夹：原始数据备份失败": "CmdNotes: Failed to back up raw data",
 "命令夹：导入失败": "CmdNotes: Import failed",
 "命令夹：读取本地记录失败": "CmdNotes: Failed to read local records",
 "品牌色": "Brand",
 "图片": "Image",
 "图片已复制，可直接粘贴到聊天或文档": "Image copied. Paste it into a chat or document.",
 "处理失败": "Processing failed",
 "复制失败": "Copy failed",
 "复制失败，请手动选中文本后按 ⌘/Ctrl + C 复制": "Copy failed. Select the text and press ⌘/Ctrl + C to copy.",
 "复制失败，请手动选择复制": "Copy failed. Please copy manually.",
 "复制失败，请重试": "Copy failed. Please try again.",
 "实时同步中": "Live sync",
 "导入失败": "Import failed",
 "已保存": "Saved",
 "已删除 1 条内容": "Deleted 1 item",
 "已取消置顶": "Unpinned",
 "已复制全部 Token": "Copied all Tokens",
 "已复制全部口令": "Copied all passphrases",
 "已复制全部密码": "Copied all passwords",
 "已复制全部测试数据": "Copied all test data",
 "已复制全部身份证号": "Copied all ID numbers",
 "已复制到剪贴板": "Copied to clipboard",
 "已复制房间链接，在另一台设备打开即可": "Room link copied. Open it on another device.",
 "已复制整条内容": "Full item copied",
 "已复制文件下载链接": "File download link copied",
 "已导出": "Exported",
 "已导出 CSV": "CSV exported",
 "已恢复": "Restored",
 "已恢复全部内容": "Restored all content",
 "已恢复房间": "Room restored",
 "已撤销": "Undone",
 "已撤销删除": "Deletion undone",
 "已清空图片列表": "Image list cleared",
 "已置顶，已排到最前": "Pinned to top",
 "已置顶，这条内容将长期保留": "Pinned. This item will be kept long-term.",
 "当前浏览器无法处理图片": "This browser can't process images",
 "当前浏览器无法直接复制图片，已改为下载": "This browser can't copy images directly; downloaded instead",
 "房间已删除": "Room deleted",
 "房间已被删除": "Room has been deleted",
 "房间已过期": "Room expired",
 "房间码不正确": "Incorrect room code",
 "房间码应为 4 位字母和数字，例如 A2B9。请返回首页重新输入。": "Room code must be 4 letters and digits, e.g. A2B9. Return to the home page and try again.",
 "房间码应为 4 位字母数字，例如 A2B9": "Room code must be 4 letters and digits, e.g. A2B9",
 "房间长时间无人使用，已自动清理。请返回首页创建新房间。": "This room has been inactive for a long time and was automatically cleaned up. Return to the home page to create a new room.",
 "折线图": "Line chart",
 "搜索结果": "Search results",
 "撤销失败，请重试": "Undo failed. Please try again.",
 "操作失败，请重试": "Operation failed. Please try again.",
 "散点图": "Scatter plot",
 "文件太大": "File too large",
 "文件结构不正确": "Invalid file structure",
 "无法加载房间": "Unable to load room",
 "无法读取图片尺寸": "Couldn't read image dimensions",
 "无法读取这张图片": "Couldn't read this image",
 "无法连接服务器，请检查网络后重试": "Can't connect to the server. Check your network and try again",
 "无法连接服务器，请检查网络后重试。": "Can't connect to the server. Check your network and try again.",
 "日落色": "Sunset",
 "月份": "Month",
 "月度数据概览": "Monthly data overview",
 "未备注": "No note",
 "条形图": "Bar chart",
 "柔和色": "Pastel",
 "没有可导入的命令": "No commands to import",
 "没有可导出的命令": "No commands to export",
 "没有找到匹配命令": "No matching commands found",
 "没有找到相关命令": "No related commands found",
 "没有找到这个房间，可能是房间码输错了，或房间已被删除、过期清理。": "Room not found. The code may be mistyped, or the room may have been deleted or expired.",
 "没有新的命令": "No new commands",
 "浅色": "Light",
 "海洋色": "Ocean",
 "添加为新命令": "Add as new command",
 "清空失败，请重试": "Clear failed. Please try again.",
 "漏斗图": "Funnel chart",
 "热力图": "Heatmap",
 "环形图": "Donut chart",
 "编辑": "Edit",
 "编辑命令": "Edit command",
 "访问量": "Visits",
 "请先生成测试数据": "Generate test data first",
 "请先生成身份证号": "Generate ID numbers first",
 "请稍后重试。": "Please try again later.",
 "请输入命令。": "Please enter a command.",
 "请输入备注。": "Please enter a note.",
 "读取中…": "Loading…",
 "质量对 PNG 不生效；WebP 通常压缩率更高，想进一步变小可以选 WebP。": "Quality doesn't apply to PNG; WebP usually compresses better. Choose WebP for even smaller files.",
 "质量越高越清晰，文件也越大；最大边长会按比例缩放图片。": "Higher quality means a sharper image and a larger file; max dimension scales the image proportionally.",
 "跟随系统": "System",
 "身份证号": "ID number",
 "转化量": "Conversions",
 "还没有可复制的内容": "Nothing to copy yet",
 "还没有命令": "No commands yet",
 "这个房间已失效，请返回首页重新创建或加入其他房间。": "This room is no longer valid. Return to the home page to create or join another room.",
 "这个房间已被删除，房间码已失效。如需继续使用，请创建一个新房间。": "This room has been deleted and its code is no longer valid. Create a new room to continue.",
 "进入房间失败，请稍后重试": "Failed to enter room. Please try again later.",
 "连接已断开": "Disconnected",
 "重连中…": "Reconnecting…",
 "雷达图": "Radar chart",
 "预览": "Preview",
 "预览完整内容": "Preview full content",
 "饼图": "Pie chart",
 "黑白青": "Black, White & Cyan",
 "Code 39 仅支持大写字母、数字和部分符号": "Code 39 supports only uppercase letters, digits, and some symbols",
 "二维码生成组件未加载": "QR code generator failed to load",
 "内容过长或无法生成二维码，请减少内容后重试": "Content is too long or the QR code could not be generated. Shorten the content and try again.",
 "条形码组件未加载": "Barcode component failed to load",
 "该格式只支持数字": "This format only supports digits",
 "请先填写要生成二维码的内容": "Enter content to generate a QR code",
 "请输入条码内容": "Enter barcode content",
 "Code 39 仅支持大写字母、数字和 - . 空格 $ / + %": "Code 39 supports only uppercase letters, digits, and - . space $ / + %",
 "Logo 图片请小于 512KB": "Logo image must be smaller than 512KB",
 "✓ 合法 JSON，已格式化": "✓ Valid JSON, formatted",
 "✓ 已压缩为单行": "✓ Minified to one line",
 "✓ 已编码（encodeURIComponent）": "✓ Encoded (encodeURIComponent)",
 "✓ 已解码": "✓ Decoded",
 "✓ 已解码（decodeURIComponent）": "✓ Decoded (decodeURIComponent)",
 "✓ 校验通过": "✓ Valid",
 "✓ 识别成功，点击右侧按钮可复制结果": "✓ Recognized. Use the button on the right to copy.",
 "✗ 不是合法的 Base64 内容": "✗ Invalid Base64 content",
 "✗ 校验失败：出生日期无效": "✗ Validation failed: invalid date of birth",
 "✗ 格式不正确：应为 18 位数字（最后一位可为 X）": "✗ Invalid format: must be 18 digits (the last may be X)",
 "✗ 解码失败：包含不完整或非法的 % 转义": "✗ Decode failed: incomplete or invalid % escape",
 "两边都是空的，先输入要对比的文本": "Both sides are empty. Enter text to compare.",
 "二维码图片": "QR code image",
 "出生日期范围不正确": "Invalid date of birth range",
 "分类": "Category",
 "分钟": "minutes",
 "小时": "hours",
 "天": "days",
 "周": "weeks",
 "个月": "months",
 "年": "years",
 "图表": "Chart",
 "图片读取失败": "Failed to read image",
 "导出 PNG 失败": "Failed to export PNG",
 "已下载 PNG": "PNG downloaded",
 "已下载 SVG": "SVG downloaded",
 "已复制二维码内容": "QR code content copied",
 "已复制条码内容": "Barcode content copied",
 "已复制识别结果": "Recognition result copied",
 "已导入数据": "Data imported",
 "已导入配置": "Configuration imported",
 "已导出配置": "Configuration exported",
 "已替换数据": "Data replaced",
 "已重置为示例数据": "Reset to sample data",
 "当前数据不足以绘制该图表": "Not enough data to render this chart",
 "当前类型需要的字段还没有填写完整": "Required fields for this type are not complete",
 "总计": "Total",
 "数据文件过大（最多 2MB）": "Data file is too large (max 2MB)",
 "数据格式不正确": "Invalid data format",
 "无法解析这个数据文件": "Could not parse this data file",
 "无法解析，请检查 CSV / JSON 格式": "Could not parse. Check the CSV / JSON format.",
 "日期无效": "Invalid date",
 "最多支持 12 列数据": "Up to 12 columns supported",
 "最多支持 200 行数据": "Up to 200 rows supported",
 "未识别到二维码，请换一张清晰、完整的图片": "No QR code detected. Try a clearer, complete image.",
 "未识别到条形码，请换一张清晰、完整的图片": "No barcode detected. Try a clearer, complete image.",
 "条形码图片": "Barcode image",
 "条码内容不能为空": "Barcode content cannot be empty",
 "正在识别…": "Recognizing…",
 "没有匹配": "No matches",
 "第一列为 X 数值（非数字时按行号）": "First column is X values (row index if non-numeric)",
 "系列1": "Series 1",
 "请先生成有效的二维码": "Generate a valid QR code first",
 "请先生成有效的条形码": "Generate a valid barcode first",
 "请先输入 JSON": "Enter JSON first",
 "请先输入要编码的文本": "Enter text to encode first",
 "请先输入要解码的 Base64": "Enter Base64 to decode first",
 "请先输入要解码的文本": "Enter text to decode first",
 "请至少勾选一种字符类型": "Select at least one character type",
 "请输入纯数字时间戳": "Enter a numeric timestamp",
 "请输入身份证号": "Enter an ID number",
 "超出可表示的时间范围": "Timestamp is out of range",
 "还没有可复制的结果": "Nothing to copy yet",
 "配置文件格式不正确": "Invalid configuration file format",
 "雷达图至少需要 3 行数据": "Radar chart needs at least 3 rows of data",
 "弱": "Weak",
 "中": "Medium",
 "强": "Strong",
 "很强": "Very strong",
 "周一": "Mon",
 "周二": "Tue",
 "周三": "Wed",
 "周四": "Thu",
 "周五": "Fri",
 "周六": "Sat",
 "周日": "Sun",
 "请选择图片文件": "Choose an image file",
 "图片过大，请选择 15MB 以内的图片": "Image is too large. Choose an image under 15MB.",
 "图片处理失败，请换一张图片重试": "Image processing failed. Try another image.",
 "打开此文件": "Open this file",
 "删除此行": "Delete this row",
 "删除此列": "Delete this column",
 "读取图片失败": "Failed to read image",
 "写入文件失败": "Failed to write file",
 "上传失败": "Upload failed",
 "发送失败": "Send failed",
 "删除失败": "Delete failed",
 "清空失败": "Clear failed",
 "撤销失败": "Undo failed",
 "导出失败": "Export failed",
 "操作失败": "Operation failed",
 "请稍后重试": "Please try again later",
 "未命名文件": "Unnamed file",
 "文件": "File",
 "无标题": "Untitled",
 "未命名": "Unnamed",
 "已验证": "Validated",
 "不支持的请求类型": "Unsupported media type",
 "内容不存在或已删除": "Content not found or deleted",
 "房间码格式不正确": "Invalid room code",
 "接口不存在": "Endpoint not found",
 "撤销已过期": "Undo expired",
 "文件不存在或已过期": "File not found or expired",
 "文件读取失败": "Failed to read file",
 "服务器内部错误": "Internal server error",
 "请求内容过大": "Request too large",
 "请求格式不正确": "Invalid request format",
 "内容不能为空": "Content cannot be empty",
 "上传失败，每次只能上传一个文件": "Upload failed: only one file at a time",
 "上传失败，请重试": "Upload failed. Please try again.",
 "没有收到文件": "No file received",
 "文件保存失败，请重试": "Failed to save file. Please try again.",
 "房间码空间不足，请稍后重试": "No room codes available. Please try again later.",
 "房间已满，请稍后重试": "Room is full. Please try again later.",
 "UUID": "UUID",
 "Hex": "Hex",
 "Base64URL": "Base64URL",
 "API Key": "API Key",
 "北京市": "Beijing",
 "天津市": "Tianjin",
 "河北省": "Hebei",
 "山西省": "Shanxi",
 "内蒙古自治区": "Inner Mongolia",
 "辽宁省": "Liaoning",
 "吉林省": "Jilin",
 "黑龙江省": "Heilongjiang",
 "上海市": "Shanghai",
 "江苏省": "Jiangsu",
 "浙江省": "Zhejiang",
 "安徽省": "Anhui",
 "福建省": "Fujian",
 "江西省": "Jiangxi",
 "山东省": "Shandong",
 "河南省": "Henan",
 "湖北省": "Hubei",
 "湖南省": "Hunan",
 "广东省": "Guangdong",
 "广西壮族自治区": "Guangxi",
 "海南省": "Hainan",
 "重庆市": "Chongqing",
 "四川省": "Sichuan",
 "贵州省": "Guizhou",
 "云南省": "Yunnan",
 "西藏自治区": "Tibet",
 "陕西省": "Shaanxi",
 "甘肃省": "Gansu",
 "青海省": "Qinghai",
 "宁夏回族自治区": "Ningxia",
 "新疆维吾尔自治区": "Xinjiang",
 "例如": "e.g.",
 "条码示例": "Barcode example"
};

  const UNITS = {
    秒: ['second', 'seconds'],
    分钟: ['minute', 'minutes'],
    小时: ['hour', 'hours'],
    天: ['day', 'days'],
    周: ['week', 'weeks'],
    个月: ['month', 'months'],
    年: ['year', 'years'],
  };

  const FAKE_LABELS = {
    姓名: 'names',
    手机号: 'phone numbers',
    邮箱: 'emails',
    地址: 'addresses',
    公司名称: 'companies',
    身份证号: 'ID numbers',
    数据: 'items',
    随机密码: 'passwords',
    口令短语: 'passphrases',
    UUID: 'UUIDs',
    Hex: 'hex tokens',
    Base64URL: 'Base64URL tokens',
    'API Key': 'API keys',
  };

  const THEME_LABELS = { 浅色: 'Light', 深色: 'Dark', 跟随系统: 'System' };
  const STRENGTH_LABELS = { 弱: 'Weak', 中: 'Medium', 强: 'Strong', 很强: 'Very strong' };
  const GENDER_LABELS = { 男: 'Male', 女: 'Female' };
  const WEEKDAY_LABELS = { 周日: 'Sun', 周一: 'Mon', 周二: 'Tue', 周三: 'Wed', 周四: 'Thu', 周五: 'Fri', 周六: 'Sat' };

  function unitText(label, n) {
    const pair = UNITS[label];
    if (!pair) return label;
    return Number(n) === 1 ? pair[0] : pair[1];
  }

  function itemCount(n) {
    return `${n} ${Number(n) === 1 ? 'item' : 'items'}`;
  }

  function charCount(n) {
    return `${n} ${Number(n) === 1 ? 'char' : 'chars'}`;
  }

  function commandCount(n) {
    return `${n} ${Number(n) === 1 ? 'command' : 'commands'}`;
  }

  function regionName(name) {
    return MAP[name] || name;
  }

  const RULES = [
    // Time labels & dates
    [/^(\d+(?:\.\d+)?)\s*(秒|分钟|小时|天|周|个月|年)前$/, (m) => `${m[1]} ${unitText(m[2], m[1])} ago`],
    [/^(\d+(?:\.\d+)?)\s*(秒|分钟|小时|天|周|个月|年)后$/, (m) => `in ${m[1]} ${unitText(m[2], m[1])}`],
    [/^(.*\d{2}:\d{2}:\d{2}) (周日|周一|周二|周三|周四|周五|周六)$/, (m) => `${m[1]} ${WEEKDAY_LABELS[m[2]] || m[2]}`],
    [/^(\d+(?:\.\d+)?)万$/, (m) => `${Number((Number(m[1]) * 10).toFixed(1))}K`],
    [/^(\d+(?:\.\d+)?)亿$/, (m) => `${Number((Number(m[1]) * 100).toFixed(1))}M`],
    // ChartKit
    [/^(\d+) 行 × (\d+) 个系列 · (.*)$/, (m) => `${m[1]} rows × ${m[2]} series · ${m[3]}`],
    [/^第 (\d+) 列名称$/, (m) => `Column ${m[1]} name`],
    [/^第 (\d+) 行第 (\d+) 列$/, (m) => `Row ${m[1]}, Column ${m[2]}`],
    [/^删除第 (\d+) 列$/, (m) => `Delete column ${m[1]}`],
    [/^删除第 (\d+) 行$/, (m) => `Delete row ${m[1]}`],
    [/^(.+) 颜色$/, (m) => `${m[1]} color`],
    [/^列(\d+)$/, (m) => `Column ${m[1]}`],
    [/^系列\s*(\d+)$/, (m) => `Series ${m[1]}`],
    [/^项目\s*(\d+)$/, (m) => `Item ${m[1]}`],
    [/^已下载 (PNG|SVG)$/, (m) => `${m[1]} downloaded`],
    // DevKit
    [/^✓ \+(\d+) 行新增 · −(\d+) 行删除 · (\d+) 行相同$/, (m) => `✓ +${m[1]} added · −${m[2]} removed · ${m[3]} unchanged`],
    [/^两段文本完全一致（(\d+) 行）$/, (m) => `The two texts are identical (${m[1]} ${Number(m[1]) === 1 ? 'line' : 'lines'})`],
    [/^文本过长：每边最多 (\d+) 行$/, (m) => `Text too long: at most ${m[1]} lines per side`],
    [/^✓ (\d+) 处匹配$/, (m) => `✓ ${m[1]} ${Number(m[1]) === 1 ? 'match' : 'matches'}`],
    [/^仅列出前 200 处匹配（共 (\d+) 处）$/, (m) => `Showing only the first 200 matches (${m[1]} total)`],
    [/^· 分组：(.*)$/, (m) => `· Groups: ${m[1].replace(/「(.+?)」/g, '"$1"')}`],
    [/^✓ 已编码 · (\d+) 字节$/, (m) => `✓ Encoded · ${m[1]} ${Number(m[1]) === 1 ? 'byte' : 'bytes'}`],
    [/^✗ 解析失败：(.+)$/, (m) => `✗ Parse failed: ${m[1]}`],
    [/^✗ 正则无效：(.+)$/, (m) => `✗ Invalid regex: ${m[1]}`],
    // GenKit
    [/^(\d+)% · 还有 (\d+) 个$/, (m) => `${m[1]}% · ${m[2]} more`],
    [/^(.+) 只支持纯数字$/, (m) => `${m[1]} only supports digits`],
    [/^(.+) 条形码：(.+)$/, (m) => `${m[1]} barcode: ${m[2]}`],
    [/^(.+) 输入格式不正确，请检查长度和字符$/, (m) => `${m[1]}: invalid input. Check length and characters.`],
    [/^✓ 已生成 · (\d+)×(\d+) 模块 · 容错 ([A-Za-z0-9]+)( · 含 Logo 建议使用 H 级容错)?$/, (m) => `✓ Generated · ${m[1]}×${m[2]} modules · EC ${m[3]}${m[4] ? ' · H error correction recommended with a logo' : ''}`],
    [/^✓ 已生成 (.+?)(（已自动补全校验位）)?$/, (m) => `✓ Generated ${m[1]}${m[2] ? ' (check digit auto-filled)' : ''}`],
    [/^✗ 校验失败：校验位应为 (.+)，实际为 (.+)$/, (m) => `✗ Validation failed: check digit should be ${m[1]}, got ${m[2]}`],
    [/^出生日期：(.+)$/, (m) => `Date of birth: ${m[1]}`],
    [/^地区代码：(\d+)(?:（(.+)）)?$/, (m) => `Region code: ${m[1]}${m[2] ? ` (${regionName(m[2])})` : ''}`],
    [/^性别：(男|女)$/, (m) => `Gender: ${GENDER_LABELS[m[1]] || m[1]}`],
    [/^强度：(弱|中|强|很强)$/, (m) => `Strength: ${STRENGTH_LABELS[m[1]] || m[1]}`],
    [/^校验位：(.+)$/, (m) => `Check digit: ${m[1]}`],
    [/^顺序码：(.+)$/, (m) => `Sequence code: ${m[1]}`],
    [/^例如：(.+)$/, (m) => `e.g. ${m[1]}`],
    [/^已生成 (\d+) 个测试身份证号$/, (m) => `Generated ${m[1]} test ID ${Number(m[1]) === 1 ? 'number' : 'numbers'}`],
    [/^已生成 (\d+) 条(.+)$/, (m) => `Generated ${m[1]} ${FAKE_LABELS[m[2]] || m[2]}`],
    [/^生成失败：(.+)$/, (m) => `Generation failed: ${m[1]}`],
    [/^(.+?) · (\d{2,6})$/, (m) => (MAP[m[1]] ? `${MAP[m[1]]} · ${m[2]}` : null)],
    [/^无法生成：(.+)$/, (m) => `Unable to generate: ${m[1]}`],
    // PicPress
    [/^下载(?: (.+))?$/, (m) => `Download${m[1] ? ` ${m[1]}` : ''}`],
    [/^省 (\d+)%$/, (m) => `${m[1]}% smaller`],
    [/^大了 (\d+)%$/, (m) => `${m[1]}% larger`],
    [/^已添加 (\d+) 张图片$/, (m) => `Added ${m[1]} ${Number(m[1]) === 1 ? 'image' : 'images'}`],
    [/^已跳过 (\d+) 个不支持的文件（仅支持 JPG \/ PNG \/ WebP）$/, (m) => `Skipped ${m[1]} unsupported ${Number(m[1]) === 1 ? 'file' : 'files'} (JPG / PNG / WebP only)`],
    [/^开始下载 (\d+) 张压缩后的图片$/, (m) => `Downloading ${m[1]} compressed ${Number(m[1]) === 1 ? 'image' : 'images'}`],
    // ClipRelay
    [/^上传「(.+)」失败$/, (m) => `Failed to upload "${m[1]}"`],
    [/^上传「(.+)」失败，请检查网络$/, (m) => `Failed to upload "${m[1]}". Check your network.`],
    [/^「(.+)」超过大小限制（(.+)）$/, (m) => `"${m[1]}" exceeds the size limit (${m[2]})`],
    [/^文本超过大小限制（(.+)）$/, (m) => `Text exceeds the size limit (${m[1]})`],
    [/^置顶内容长期保留 · 其他内容保留 (\d+) 天 · 最多 (\d+) 条 · 单文件最大 (.+?) · 文本最大 (.+)$/, (m) => `Pinned items are kept long-term · Other items expire after ${m[1]} days · Up to ${m[2]} items · Max file size ${m[3]} · Max text size ${m[4]}`],
    [/^已复制所选内容（(\d+) 字符）$/, (m) => `Selected text copied (${charCount(m[1])})`],
    [/^(\d+) 字符 · (\d+) 行$/, (m) => `${charCount(m[1])} · ${m[2]} ${Number(m[2]) === 1 ? 'line' : 'lines'}`],
    [/^(\d+) 字符$/, (m) => charCount(m[1])],
    [/^房间码：(.+)$/, (m) => `Room code: ${m[1]}`],
    [/^从最近列表移除房间 (.+)$/, (m) => `Remove room ${m[1]} from recents`],
    [/^已从最近列表移除 (.+)$/, (m) => `Removed ${m[1]} from recents`],
    [/^已清空 (\d+) 条内容$/, (m) => `Cleared ${itemCount(m[1])}`],
    [/^房间已满（最多 (\d+) 条，且内容已全部置顶），请先取消部分置顶或删除不需要的内容$/, (m) => `Room is full (max ${m[1]} items, all pinned). Unpin or delete some items first.`],
    [/^粘贴内容-(.+)\.(.+)$/, (m) => `Pasted content-${m[1]}.${m[2]}`],
    [/^主题已切换：(.+)$/, (m) => `Theme switched: ${THEME_LABELS[m[1]] || m[1]}`],
    [/^主题：(.+)（点击切换）$/, (m) => `Theme: ${THEME_LABELS[m[1]] || m[1]} (click to switch)`],
    [/^切换主题，当前：(.+)$/, (m) => `Switch theme, current: ${THEME_LABELS[m[1]] || m[1]}`],
    [/^打开 (.+)$/, (m) => `Open ${m[1]}`],
    [/^(.+) · ClipRelay$/, (m) => `${MAP[m[1]] || m[1]} · ClipRelay`],
    // CmdNotes
    [/^共 (\d+) 条命令$/, (m) => commandCount(m[1])],
    [/^找到 (\d+) 条命令$/, (m) => `Found ${commandCount(m[1])}`],
    [/^(\d+) 条$/, (m) => itemCount(m[1])],
    [/^已导入 (\d+) 条$/, (m) => `Imported ${itemCount(m[1])}`],
    [/^跳过 (\d+) 条重复$/, (m) => `Skipped ${m[1]} ${Number(m[1]) === 1 ? 'duplicate' : 'duplicates'}`],
    [/^忽略 (\d+) 条无效记录$/, (m) => `Ignored ${m[1]} invalid ${Number(m[1]) === 1 ? 'record' : 'records'}`],
    [/^取消置顶：(.+)$/, (m) => `Unpin: ${m[1]}`],
    [/^置顶：(.+)$/, (m) => `Pin: ${m[1]}`],
    [/^复制命令：(.+)$/, (m) => `Copy command: ${m[1]}`],
    [/^编辑：(.+)$/, (m) => `Edit: ${m[1]}`],
    [/^删除：(.+)$/, (m) => `Delete: ${m[1]}`],
    [/^预览完整命令：(.+)$/, (m) => `Preview full command: ${m[1]}`],
  ];

  function translateCore(core) {
    if (Object.prototype.hasOwnProperty.call(MAP, core)) return MAP[core];
    for (let i = 0; i < RULES.length; i += 1) {
      const [pattern, fn] = RULES[i];
      const match = pattern.exec(core);
      if (match) {
        const value = typeof fn === 'function' ? fn(match) : match.replace(pattern, fn);
        if (value !== null && value !== undefined) return value;
      }
    }
    return null;
  }

  function translateValue(raw) {
    if (typeof raw !== 'string' || !CJK.test(raw)) return null;
    const trimmed = raw.trim();
    if (Object.prototype.hasOwnProperty.call(MAP, trimmed)) {
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      return lead + MAP[trimmed] + trail;
    }
    if (raw.includes('\n')) {
      let changed = false;
      const lines = raw.split('\n').map((line) => {
        if (!CJK.test(line)) return line;
        const core = line.replace(/\s+/g, ' ').trim();
        if (!core) return line;
        const result = translateCore(core);
        if (result === null || result === undefined || result === core) return line;
        changed = true;
        const lead = line.match(/^\s*/)[0];
        const trail = line.match(/\s*$/)[0];
        return lead + result + trail;
      });
      return changed ? lines.join('\n') : null;
    }
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.replace(/\s+/g, ' ').trim();
    if (!core) return null;
    const result = translateCore(core);
    if (result === null || result === undefined || result === core) return null;
    return lead + result + trail;
  }

  const SKIP_SELECTOR = [
    'script',
    'style',
    'noscript',
    'textarea',
    '[contenteditable="true"]',
    '[data-i18n-skip]',
    '.item__text',
    '.file-card__name',
    '#preview-body',
    '.card-note',
    '.cmd-preview',
    '#previewNote',
    '#previewCode',
    '.pp-item__name',
    '.ck-svg-wrap',
    '.ck-colors',
    '#json-output',
    '#diff-output',
    '#b64-output',
    '#url-output',
    '#regex-preview',
    '#regex-matches li:not(.is-empty)',
    '#qr-decode-text',
    '#bc-decode-text',
    '#id-output',
    '#fake-output',
    '#pwd-output',
    '#phrase-output',
    '#token-output',
    '.site-menu-wrap',
    '[data-site-menu]',
  ].join(',');

  const ATTR_SKIP_SELECTOR = [
    'script',
    'style',
    'noscript',
    '[data-i18n-skip]',
    '.item__text',
    '.file-card__name',
    '.item__image-frame',
    '#preview-body',
    '.card-note',
    '.cmd-preview',
    '#previewNote',
    '#previewCode',
    '.pp-item__name',
    '.ck-svg-wrap',
    '.ck-colors',
    '.site-menu-wrap',
    '[data-site-menu]',
  ].join(',');

  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  function skipNode(node) {
    const parent = node.nodeType === 1 ? node : node.parentElement;
    return Boolean(parent && parent.closest && parent.closest(SKIP_SELECTOR));
  }

  function skipAttrNode(el) {
    return Boolean(el && el.closest && el.closest(ATTR_SKIP_SELECTOR));
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (!CJK.test(node.nodeValue || '')) return;
    if (skipNode(node)) return;
    const next = translateValue(node.nodeValue);
    if (next !== null) node.nodeValue = next;
  }

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (skipAttrNode(el)) return;
    for (let i = 0; i < ATTRS.length; i += 1) {
      const name = ATTRS[i];
      const value = el.getAttribute(name);
      if (!value || !CJK.test(value)) continue;
      const next = translateValue(value);
      if (next !== null) el.setAttribute(name, next);
    }
    if (el.tagName === 'META' && el.getAttribute('name') === 'description') {
      const content = el.getAttribute('content');
      if (content && CJK.test(content)) {
        const next = translateValue(content);
        if (next !== null) el.setAttribute('content', next);
      }
    }
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      translateTextNode(node);
      return;
    }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1) {
      translateAttrs(node);
      if (node.matches && node.matches(SKIP_SELECTOR)) return;
    }
    let child = node.firstChild;
    while (child) {
      const next = child.nextSibling;
      walk(child);
      child = next;
    }
  }

  let queued = false;
  const pendingRoots = new Set();

  function flush() {
    queued = false;
    pendingRoots.forEach((node) => {
      if (node.isConnected) walk(node);
    });
    pendingRoots.clear();
  }

  function queue(node) {
    if (!node) return;
    pendingRoots.add(node);
    if (!queued) {
      queued = true;
      queueMicrotask(flush);
    }
  }

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => queue(node));
      } else if (mutation.type === 'characterData') {
        queue(mutation.target);
      } else if (mutation.type === 'attributes') {
        const target = mutation.target;
        if (target && target.nodeType === 1) {
          translateAttrs(target);
          Array.from(target.children || []).forEach(translateAttrs);
        }
      }
    });
  });

  function start() {
    walk(document.documentElement);
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label', 'alt', 'content'],
    });
  }

  if (document.readyState === 'loading') {
    // Observe immediately so parser-generated and script-generated content is translated before paint.
    try {
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['placeholder', 'title', 'aria-label', 'alt', 'content'],
      });
      walk(root);
    } catch {
      // ignore
    }
    document.addEventListener('DOMContentLoaded', () => {
      walk(document.documentElement);
    });
  } else {
    start();
  }
})();
