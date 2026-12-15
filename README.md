# 中国大学MOOC 移动端页面模仿与制作

郭金瑞 · 24001011125 · 2026-12-10

## 阶段四 · 登录注册与后台管理

当前版本继续使用本目录。先看 [部署与使用说明](docs/stage4.md) 和 [阶段四操作截图](docs/stage4-shots.md)。原项目只需新增 04_admin.sql，注册验证后按个人 UID 执行 05_grant_admin.sql 并重新登录。入口在「我的 → 管理后台」。[只读接口测试集合](docs/stage4.postman_collection.json) 供 Postman 导入。

## 阶段二 · 数据与接口设计

从 [接口文档](docs/api.md) 开始，在作业的 Supabase 项目依次执行 [建表及接口 SQL](supabase/01_schema.sql) 与 [初始数据 SQL](supabase/02_seed.sql)。[数据库文档](docs/database.md) 说明实体、主外键及权限。[Postman 集合](docs/mooc.postman_collection.json) 可直接导入，包含 6 个公开接口和 3 个管理员写接口的验证用例。

## 阶段三 · 前台页面开发

[阶段三说明与运行截图](docs/stage3.md) 对照 8 个页面、JavaScript 交互和动画。用 Live Server 打开 index.html 可以直接预览。接入自己的项目时，先按阶段二说明建表并导入课程，再把 Project URL 和公开的 publishable key 填入 [guo_config.js](js/guo_config.js)，保存后刷新页面。配置后列表、分类、详情和搜索通过 fetch 请求 Supabase，接口出错时页面显示错误。配置项留空时读取本地样例。阶段四已切换到 Supabase Auth，学习清单仍按用户保存在本机。

## 选题与范围
依据本人提供的中国大学慕课 App 截图，面向移动浏览器实现课程浏览、分类筛选和课程详情。使用指导书中「模仿已有页面」的设计路径。选题是否已在班内登记、是否需按自拟题目审核，以任课教师的登记为准。

第一阶段产物包括本说明、docs/pages.md 页面清单、docs/reference/ 对照图、agents.md 和本地 Git 仓库。前台已实现八个独立 HTML 页面：首页、类目详情、课程详情、登录、注册、我的、搜索和学习。另有四个独立的管理页面。

## 技术与目录
采用原生 HTML5、CSS3、JavaScript、Flex/Grid。css/guojinrui.css 是前后台共用的样式，js/ 是页面逻辑，images/ 是本地网页素材，fonts/ 存放本地 iconfont 字体和编码表，data/ 是示例数据，docs/ 用于设计与报告。项目名、频道、标签、列表次序及移动布局以截图为依据。截图内的宣传文字在网页中用 HTML 排列，封面与推广配图使用本地无字插画。对照图仅用于报告。

## 本地运行
用 VS Code 打开本目录，右键 index.html 后选 Open with Live Server。也可在本目录执行 python -m http.server 5500，然后打开 http://localhost:5500/ 。使用开发者工具将视口设为 430 × 932 进行对照。首页选「计算机」进入频道，再选「计算机基础」查看类目，点「大学计算机」进入带 id 的详情页。列表、详情等业务数据在本阶段用于界面联调。

## 浏览器演示
首页底部「我的」可进入登录或注册。账号使用邮箱验证，登录与注册均含图形验证码。旧版演示账号不能用于云端登录。
课程详情点「立即参加」，登录后再次点击即可加入「学习」，再次访问仍可查看。搜索可按名称、学校或分类查找课程，并保留最近的搜索词。课程数据和图片均随项目提供。八页预览见 docs/front-pages.webp。

## 版本记录
使用 git log --oneline 查看真实阶段提交。公开发布安排在课程的发布阶段。
