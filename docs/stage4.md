# 阶段四 · 登录注册与后台管理

郭金瑞 · 24001011125 · 2026-12-15

## 已运行阶段二 SQL 的项目

1. 打开自己的 Supabase 项目，点击左侧 SQL Editor，新建查询，复制 [04_admin.sql](../supabase/04_admin.sql) 的全文，点 Run。该文件只增加管理列表与统计函数，可重复执行。已有课程的项目不重跑 01、02、03。
2. 用 Live Server 打开 [register.html](../register.html)。填写用户名、能收信的邮箱、密码与图形验证码，点击注册。如果启用了邮箱确认，点邮件中的验证链接，再回到网站手动登录。若确认后跳到默认站点，可回到原网站登录。无需在邮件跳转页输入密码。管理员也用同一个注册入口。
3. 登录后在「我的」点击「复制我的 UID」。也可从 Supabase → Authentication → Users 对照邮箱复制 User UID。UID 是账号标识，不是登录令牌。
4. 只在自己的 Supabase SQL Editor 里粘贴 [05_grant_admin.sql](../supabase/05_grant_admin.sql)。将 `guo_target text := '';` 的两枚单引号之间填入刚复制的 UID。确认它属于自己，执行一次。保留源码里的空模板，不把填好的副本放到公开仓库。
5. 在网站「我的」退出登录，再登录一次，以取得更新后的角色声明。点击「管理后台」，或打开 [admin/index.html](../admin/index.html)。管理入口对普通账号也可见，普通账号不能查看或操作后台数据。

新项目需先运行 01、02，并按 README 配置公开项目地址和 Publishable key。登录、管理必须联网。前台学习清单按账号 UID 保存在当前浏览器。旧版的号码登录属于阶段三本机演示，不能用于云端登录。

## 登录与鉴权

- 用户名允许 2–16 位汉字、英文、数字或下划线，用于显示。邮箱是登录标识。密码用正则限制 8–32 位，UTF-8 最长 72 字节，注册时再次核对密码。
- 登录和注册通过本地 Canvas 显示 4 位图形验证码，忽略大小写，2 分钟内有效，点图可更换。它是前端交互校验，直接调用接口不经过画布。需要服务端反自动化保护时应在 Auth 项目配置受支持的验证码服务。
- [Supabase Auth 的密码存储说明](https://supabase.com/docs/guides/auth/password-security)说明其使用随机盐与 bcrypt。应用不在本地存储密码，不自建明文密码表。
- [guo_auth.js](../js/guo_auth.js) 通过本地 Supabase JS 2.120.1 创建客户端并托管会话。按 Ctrl + Shift + I，打开 Application → Local Storage → 当前站点，检查 guo_auth_session。刷新页面后仍能打开「我的」。退出后该项清除。演示时遮住密码、邮件链接、Authorization、access_token、refresh_token 和个人信息。
- [guo_admin.js](../js/guo_admin.js) 先恢复会话，再调用 getUser 验证身份，只接受 app_metadata.guo_admin 为布尔值 true 的管理员。首次接口请求成功前不显示管理内容。读写均经 guoRpc 携带 Bearer 身份令牌。未登录跳转登录页，401 清理会话并跳转，403 显示无权限。数据库函数再次检查 auth.uid() 和管理员标记。私有表保留 RLS。授权变更后应重新登录，已签发的旧 JWT 可能在过期前继续有效。

## 接口与示例

以下均相对于项目 URL。公开密钥放在 apikey 请求头，JSON 请求使用 Content-Type 为 application/json。管理请求额外携带 Authorization，值为 Bearer 加空格和用户 access_token。请勿在前端使用管理员密钥。

| 用途 | 请求 | 请求体示例 | 响应要点 |
|---|---|---|---|
| 注册 | POST /auth/v1/signup | `{"email":"<本人邮箱>","password":"<密码>","data":{"username":"小慕"}}` | 邮件确认开启时返回用户信息，确认后再登录 |
| 登录 | POST /auth/v1/token?grant_type=password | `{"email":"<本人邮箱>","password":"<密码>"}` | `{"access_token":"<已遮挡>","refresh_token":"<已遮挡>","user":{"id":"<UID>"}}`，示意节选 |
| 校验 | GET /auth/v1/user | 无请求体，携带用户令牌 | 用户 id、app_metadata |
| 管理列表 | POST /rest/v1/rpc/guo_admin_list | `{"guo_entity":"course","guo_kw":"大学","guo_page":1,"guo_size":5}` | data 包含 total、page、size 和 list |
| 新增 | POST /rest/v1/rpc/guo_admin_create | `{"guo_entity":"category","guo_values":{"name":"交互设计"}}` | data 为新记录，含 id |
| 编辑 | POST /rest/v1/rpc/guo_admin_update | `{"guo_entity":"category","guo_id":5,"guo_values":{"name":"交互设计入门"}}` | data 为修改后的记录 |
| 删除 | POST /rest/v1/rpc/guo_admin_delete | `{"guo_entity":"category","guo_id":5}` | data 返回删除的 id |
| 仪表盘 | POST /rest/v1/rpc/guo_admin_stats | `{}` | data 包含 courses、categories、chapters 和 distribution |

编号仅为示意。实际编辑与删除必须用刚创建的测试记录编号。前台及数据库结构见 [接口文档](api.md) 和 [数据字典](database.md)。

[Postman 只读集合](stage4.postman_collection.json) 只包含未登录拦截、统计、课程搜索、分类分页、章节列表。设置 projectUrl 与 publishableKey 后即可跑首项。其余项需将管理员 access_token 放在本机环境变量 userToken，不要提交真实令牌。

## 后台功能与验收

[仪表盘](../admin/index.html) 通过统计接口读取课程、分类、章节总数，以及各分类课程数量。ECharts 6.1.0 使用本地脚本，包含零课程分类。点击刷新数据可重读统计。

| 页面 | 管理字段 | 搜索范围 |
|---|---|---|
| [课程](../admin/courses.html) | 名称、学校、分类、封面、周次、参与人数、评分、评分人数、简介 | 名称、学校、分类 |
| [分类](../admin/categories.html) | 分类名称，列表另显示课程数 | 分类名 |
| [章节](../admin/chapters.html) | 章节标题、所属课程、章序号 | 章节名、课程名 |

三页均可搜索、重置、选择每页 2 / 5 / 10 条、翻页、新增、编辑与确认删除。分类数较少时选每页 2 条即可演示分页。课程名称可直接进入详情。被引用的分类不能删除，同门课程章序不允许重复；删除课程会同时删除关联章节和评价。演示请使用临时记录，按分类 → 课程 → 章节新增，按相反顺序清理。

## 截图说明

[操作截图索引](stage4-shots.md) 来自隔离环境中的 Chrome，使用真实前端代码、本地 PostgreSQL、PostgREST 与项目 SQL。测试环境模拟 Auth 响应、用户角色及验证码输入，未使用真实邮箱注册或改写云端课程。报告中请注明测试环境。云端授权完成后可补拍本人账号的邮箱验证、登录态和后台截图。
