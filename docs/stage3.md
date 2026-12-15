<!-- 郭金瑞 | 24001011125 | 2026-12-10 -->
# 阶段三 · 前台页面开发

**选题**　中国大学慕课 App 移动端网页仿制  
**对照基准**　以提供的 1290 × 2796 App 原图换算为 430 × 932 CSS 像素对照。网页从 App 搜索栏或页面标题开始，手机的时间、信号和灵动岛由操作系统显示。

## 页面与资源

在 VS Code 中打开项目目录，右键根目录的 index.html，选择 Open with Live Server。用浏览器的设备模拟工具将视口调为 430 × 932。

| 页面文件 | 可操作的入口或状态 |
| --- | --- |
| index.html | 从「计算机」图标进入计算机频道，再选「计算机基础」进入列表。推荐频道有四张专题轮播、热门好课与横滑的精彩评价。 |
| list.html | 点击分类标签或打开筛选面板。课程卡片显示图片、标题、学校、进度和人数。 |
| detail.html | 从课程卡片进入；预览《大学计算机》用 detail.html?id=1。详情增加介绍、章节、知识图谱、常见问题、逐条评价与参加课程入口。 |
| search.html | 输入课程、学校或分类关键词，也可点热门搜索。结果可进入详情。 |
| login.html | 本机账号一键登录后昵称为 Gjr1125。其他号码登录使用在当前浏览器注册的账号。 |
| register.html | 填写号码、本页验证码和密码，勾选「同意保留本次账号」后提交。 |
| profile.html | 查看登录状态、进入学习页或退出账号。 |
| learning.html | 参加课程后显示在「我的课程」。点「开始学习」可回到课程目录。 |

八个页面都含有页头、主体与页脚。首页、学习页和我的页用底部导航作为页脚；详情页底部是参加课程按钮；列表末尾可返回顶部；搜索页末尾展示历史记录或返回热门搜索的入口。登录和注册的页脚显示表单操作结果。

八页共用 css/guojinrui.css，页面先声明 viewport。图片、图标、脚本、样式均随包提供，中文使用系统字体。扫码、频道菜单、首页、学习、我的、返回、筛选、分享、时钟、展开箭头和点赞共 11 个图标使用阿里巴巴矢量图标库导出的本地字体。css/guojinrui.css 通过 @font-face 加载 fonts/ 下的字体，图标编码见 fonts/iconfont.json。首页消息铃铛使用 images/icons.svg 中的 guo_bell。原图收录在 docs/reference 供比对，宣传文字由 HTML 与 CSS 排版。

**重点对照页**为大学计算机详情。对照时检查主图和智慧课程区域、四个页内栏目、吸顶标题与底部「立即参加」。介绍、目录、常见问题和评价随页面纵向滚动。主图插画和评论正文使用本项目素材。[原图与页面对照](comparison.webp) · [八页预览](front-pages.webp)

## JavaScript 交互记录

下表的截图均来自 Chrome 的 430 × 932 视口。截图使用随包课程样例进行页面联调，数据库接口的独立验证见阶段二交付物。

| 效果 | 用途与触发方式 | 关键实现 | 实际画面 |
| --- | --- | --- | --- |
| 专题轮播 | 首页自动轮播；也可点击底部指示点或横滑。右侧推广位固定。 | js/guo_feed.js 的 guoCarousel 以 setInterval 设置 4500 毫秒间隔，guoShow 通过 scrollTo 定位；scroll 事件切换当前圆点。 | [切到期末考试专题](effects/carousel.png) |
| 分类切换 | 在类目页点「网络技术」，列表只显示对应分类，同时更新地址参数。 | js/guo_app.js 的 guoList 更新 category 参数，guoDraw 重绘课程行并设置 aria-pressed。 | [类目筛选结果](effects/category.png) |
| 目录折叠与定位 | 点「课程目录」跳至章节，点章节标题可展开课时；知识图谱节点也能定位对应章。 | 原生 details 和 summary 支持键盘与点击。guoDetail 的节点回调设置 guoTarget.open 并调用 scrollIntoView。 | [已展开的第二章](effects/outline.png) |
| 吸顶与滚动监听 | 滚动详情页到「评价」，标题和导航保持可见，当前栏目显示绿色下划线。 | js/guo_app.js 的 guoSyncScroll 根据各 section 的 getBoundingClientRect().top 和吸顶高度更新 aria-current。 | [评价栏目高亮](effects/scroll-tabs.png) |
| 搜索 | 提交学校名「武汉大学」，显示对应课程；点卡片可进入详情。 | 网址的 q 保存关键词，js/guo_front.js 的 guoSearch 将命中课程渲染到 guo_result_rows。 | [学校关键词命中一门课](effects/search.png) |
| 搜索历史 | 返回热门搜索后显示刚查过的词；再次查询去重，可清除记录。 | guoSearch 使用 localStorage.getItem、setItem、removeItem 管理 guo_search_history，最近八条保留在本机。 | [关键词出现在历史记录中](effects/history.png) |
| 注册校验 | 在注册页获取本页验证码，改填错误数字后提交，原页显示错误信息。 | js/guo_front.js 的 guoAccountsPage 比对 guoChallenge.number 和 guoChallenge.code；号码、密码、勾选状态同时受 HTML 表单约束。 | [验证码不匹配](effects/validation.png) |

## 三处动画

| 位置 | 类型 | 用途与触发方式 | 关键代码 | 运行截图 |
| --- | --- | --- | --- | --- |
| 首页轮播指示点 | CSS transition | 切换专题时，当前圆点伸长并变亮。 | .guo_dots button::after 对 width 和 background-color 过渡 0.22 秒；当前项使用 aria-current 定位。 | [切换中的指示点](effects/indicator.png) |
| 热门好课卡片 | CSS transition | 按住课程卡片，卡片轻微缩小，松手可进入详情。 | .guo_hot_card:active 使用 transform:scale(.96)，过渡时间 0.16 秒。 | [卡片按压时](effects/press.png) |
| 类目筛选面板 | CSS animation | 点击筛选图标时面板下移并显现，帮助辨认新展开的筛选项。 | .guo_filter_all:not([hidden]) 使用 guo_filter_reveal，0.2 秒内将 opacity 从 0 变为 1、translateY 从 -8px 归零。 | [面板展开中](effects/filter-motion.png) |

动效位于 css/guojinrui.css 的 prefers-reduced-motion 媒体查询内。启用系统「减少动态效果」后，三处 CSS 动画直接显示最终状态，首页轮播也停止自动切换。动画截图在浏览器触发相应操作后暂停当前动画帧采集。

## 已验证的操作

在本地预览数据下，已使用 Chrome 检查八页结构、320 与 430 像素宽度下的页头，以及 430 像素宽度下的横向溢出。已走通首页至课程详情、首页评价至对应课程、一键登录与退出、注册、密码登录、加入课程后刷新学习页，以及搜索历史的写入和清除。当前的注册与本机账号登录保存在浏览器，验证码由页面生成。

另外，已让浏览器通过 HTTP 读取本机 PostgreSQL 与 PostgREST 的实际响应，验证首页、分类列表、关键词搜索、课程详情和编号不存在的提示。连接自己的 Supabase 项目时，执行阶段二的建表及导入脚本，然后填写 js/guo_config.js 中的项目 URL 和公开密钥。
