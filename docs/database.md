# 课程数据库说明

郭金瑞 · 24001011125 · 2026-12-10

## 部署和校验

后端选用路径 B。课程、分类、章节和学员评价存在同一个 Supabase 项目的 PostgreSQL 中。建议为本作业使用独立项目，PostgreSQL 版本 15 或更高，开启 Data API，保留默认公开的 public schema。

1. 在项目的 SQL Editor 中运行 `supabase/01_schema.sql`，创建四张表、九个公开 RPC、内部辅助函数与访问策略。
2. 运行 `supabase/02_seed.sql`，写入原型中的 4 个分类、13 门课、45 个章节和 52 条学员评价。前台沿用原来的课程编号，大学计算机的 id 为 1。这两个脚本各自使用事务，供第一次部署使用。重跑会报告已有对象或重复键，事务会回滚。
3. 数据初次导入后，运行 `supabase/03_verify.sql`。它校验分页、搜索、按编号读取、关联记录、管理员写入、权限和级联删除。测试写入会回滚，数据库自增序列可能留下空号。脚本中切换角色是为了在 SQL Editor 验证策略。浏览器访问时由 Supabase 验证用户令牌。
4. 在 Table Editor 的 schema 下拉菜单中选择 `guo_private`，即可查阅四张表。API 设置中的 Exposed schemas 只需包含 `public`。打开 Data API 设置可找到项目 URL 和 publishable key。前端不需要数据库口令或 service_role 密钥。

## 数据表与关联

一个分类包含多门课；一门课可以有多个章节与多条学员评价。章节和评价的顺序各自在同一门课内唯一。没有章节或评价的新课程返回空数组。以下编号均为数据库生成的整数主键。实际表位于 `guo_private`，以免把底层表的更新直接暴露为 HTTP 接口。

| 表 | 字段与约束 | 用途 |
|---|---|---|
| guo_category | id 主键；name 非空、唯一，最多 80 字 | 首页频道或类目筛选使用的名称 |
| guo_course | id 主键；category_id 外键；title 非空、最多 160 字；school 非空、最多 120 字 | 编号、归属分类、课程名和开课机构 |
| guo_course（续） | cover 本地图片文件名，默认 course-intro.webp；summary 课程简介；week 正整数；learners 非负整数；score 为 0 至 5 的一位小数；rating_count 非负整数 | 课程展示数据。rating_count 是展示的历史总数，guo_review 保存其中用于展示的评价摘录 |
| guo_chapter | id 主键；course_id 外键；position 正整数；title 非空、最多 200 字；(course_id, position) 唯一 | 课程大纲，按 position 升序展示 |
| guo_review | id 主键；course_id 外键；position 正整数；content 非空文本；(course_id, position) 唯一 | 首页精彩评价与详情页评论正文 |

删除仍含课程的分类会返回 409。删除某门课将同时删除它的章节与评价。课程表在 (category_id, id) 上建立索引，章节和评价各自的联合唯一约束也可支持按课读取和排序。

## 读写方式

`public.guo_course(1)` 将编号为 1 的课程、分类名、章节名及评价正文组合成一个对象。返回的 category 为分类名称，库内 rating_count 在前端表示为 ratingCount。列表与搜索按 id 升序分页，页码从 1 开始，每页允许 1 至 100 条；搜索可匹配课程名、学校名和分类名。公开 RPC 返回 code、message、data 三个字段。对无效请求在业务函数内记录 400、401、403、404 或 409，由 PostgREST 写入 HTTP 状态码。无有效 API key 等网关错误由 Supabase 直接返回。

后台创建、修改、删除的实体参数依次可取 category、course、chapter。新增时分类必须提供 name；课程必须提供 category_id、title、school；章节必须提供 course_id、position、title。更新只传需要修改的字段。id 由数据库分配。所有 RPC 使用调用者权限，四张表启用 RLS。访客可以读公开课程。持有用户令牌的普通账号不能修改课程，写操作要求管理员的可信 JWT 声明 app_metadata.guo_admin 为布尔值 true。

管理标记须由项目管理员在服务端设置于相应 Supabase Auth 用户的 app_metadata。用户登录后需刷新令牌。前台原型的本地一键登录不产生 Supabase 管理员令牌。学员评价是本阶段的公开只读数据，后台的三个可管理实体对应分类、课程和章节。

数据库函数和权限配置依据 [Supabase 数据库函数](https://supabase.com/docs/guides/database/functions) 与 [Supabase 行级安全](https://supabase.com/docs/guides/database/postgres/row-level-security)。
