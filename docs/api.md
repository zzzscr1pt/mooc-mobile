# 阶段二 · 数据与接口设计

郭金瑞 · 24001011125 · 2026-12-10

## 先把数据放进自己的项目

1. 在 Supabase 控制台打开慕课作业项目，点左侧 **SQL Editor → New query**。把本项目 `supabase/01_schema.sql` 全文粘贴进去，点 **Run**。这一步在独立的 `guo_private` schema 建表，并在 `public` 提供接口函数。在新的作业项目执行一次即可。
2. 新建查询，运行同一目录的 `02_seed.sql`，导入课程、分类、章节、评论。在 SQL Editor 执行下面的查询，对照课程总数和第一门课。
3. 从项目的 **Connect** 面板复制 Project URL 和 publishable key。进入 Postman，点 **Import**，选择 `docs/mooc.postman_collection.json`。在集合 **Variables** 中填入 `projectUrl` 和 `publishableKey`，先运行「公开接口与匿名拦截」文件夹。请求头中的 apikey 使用公开密钥。
4. 管理员测试使用通过 Supabase Auth 登录且带有 `app_metadata.guo_admin=true` 的用户 access token，填写本地变量 `adminJwt`。运行「管理员顺序测试」文件夹会创建、更新并删除本次的临时分类。提交截图时可折叠 Headers 与 Variables，只保留请求方法、路径、HTTP 状态码和响应正文。

```sql
select public.guo_courses(1, 2)->'data'->'total' as course_count;
select public.guo_course(1)->'data'->>'title' as first_course;
```

初始数据应返回 13 和「大学计算机」。外部 HTTP 请求的地址前缀为 `<Project URL>/rest/v1/rpc/`。项目的 Data API 需要启用，公开 schema 包含 `public`。实体表位于私有 schema，公开读取和管理员操作通过下表中的函数完成。

## 接口清单

| 用途 | 方法和函数 | 请求示例 | 成功时 data |
|---|---|---|---|
| 列表 | GET guo_courses | `?guo_page=1&guo_size=2` | total、page、size、按 id 排序的 list |
| 详情 | GET guo_course | `?guo_id=1` | 课程对象，包括学校、介绍、章节、评论等字段 |
| 搜索 | GET guo_search | `?guo_kw=数字图像&guo_page=1&guo_size=10` | 与列表相同。按课名、学校、分类做包含匹配 |
| 分类 | GET guo_categories | 无参数 | 每项含 id、name 的数组 |
| 章节 | GET guo_chapters | `?guo_id=2` | 按章节顺序排列的标题数组 |
| 评价 | GET guo_reviews | `?guo_id=2` | 按展示顺序排列的评论正文数组 |
| 管理员新增 | POST guo_admin_create | `{"guo_entity":"category","guo_values":{"name":"互动媒体"}}` | 含新记录 id 的对象 |
| 管理员更新 | POST guo_admin_update | `{"guo_entity":"category","guo_id":123,"guo_values":{"name":"互动媒体基础"}}` | 操作结果 |
| 管理员删除 | POST guo_admin_delete | `{"guo_entity":"category","guo_id":123}` | 操作结果 |

两个分页接口都接受可选参数 `guo_category`，使用分类名称精确筛选。页码从 1 开始，默认每页 10 条，最多 100 条。超出最后一页返回空的 list，并保留 total。三个管理接口支持 category、course、chapter。更新和删除使用创建接口实际返回的 id。PostgREST 将每个只读数据库函数映射为独立 GET 地址，将写入函数映射为 POST 地址。

## 请求与响应示例

以下为初始数据的预期示例，可与 Postman 的实际响应对照。

```http
GET /rest/v1/rpc/guo_chapters?guo_id=2
apikey: <publishable key>
```

```json
{"code":0,"message":"ok","data":["数字图像基础","图像增强","图像分析"]}
```

```http
GET /rest/v1/rpc/guo_search?guo_kw=不存在的课程名&guo_page=1&guo_size=10
apikey: <publishable key>
```

```json
{"code":0,"message":"ok","data":{"page":1,"size":10,"total":0,"list":[]}}
```

课程不存在时返回 HTTP 404 和 `{"code":404,"message":"找不到该课程","data":null}`。业务函数的成功与失败均使用 code、message、data。HTTP 400 表示参数错误，401 表示缺少用户身份，403 表示账号缺少管理权限。Supabase 网关在进入函数前拒绝无效的 API Key 或 JWT 时，会返回平台自身的错误格式。

数据库字段与关系见同目录 `database.md`；可导入的测试集合含成功、失败和管理鉴权用例。登录注册、管理列表与统计接口见[阶段四](stage4.md)。

## 本次运行证据

在本机临时 PostgreSQL 与 PostgREST 上实际执行了建表、种子和 SQL 校验脚本。Postman 的命令行运行器 Newman 完成 15 次 HTTP 请求和 38 项断言。截图和脱敏结果位于 [api-tests](api-tests/)，覆盖公开读取、参数校验、匿名 401、普通用户 403 和管理员的创建、修改、删除。这里使用测试身份模拟 Supabase Auth 的用户声明；Supabase 托管项目的部署与密钥需在项目控制台单独配置。
