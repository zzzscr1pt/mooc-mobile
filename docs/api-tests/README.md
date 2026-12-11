# 阶段二接口实测

测试环境为本机独立 PostgreSQL 19.0、PostgREST 16.7 和 Postman Newman 6.2.3。Postman 集合通过 Newman 执行，本地转发器仅将 /rest/v1 前缀转给 PostgREST。Supabase 托管项目部署和云端 Auth 登录须另行验证。测试账号使用本次运行临时签发的 JWT，数据库及 RLS 均真实运行。

建表、导入初始数据和事务回滚验证脚本依次执行成功。以下 15 次 HTTP 请求与 38 个断言全部通过。逐项截图呈现 Newman 的实际请求和响应摘要。完整响应见同目录 newman-results.json，运行器原始输出见 newman-cli.txt。

| 请求 | HTTP | 截图 |
|---|---:|---|
| 01 课程分页 | 200 | [查看](request-01.png) |
| 02 课程详情 | 200 | [查看](request-02.png) |
| 03 搜索 | 200 | [查看](request-03.png) |
| 04 分类 | 200 | [查看](request-04.png) |
| 05 课程章节 | 200 | [查看](request-05.png) |
| 06 课程评价 | 200 | [查看](request-06.png) |
| 07 未找到课程 | 404 | [查看](request-07.png) |
| 08 页码错误 | 400 | [查看](request-08.png) |
| 匿名创建被拦截 | 401 | [查看](request-09.png) |
| 匿名更新被拦截 | 401 | [查看](request-10.png) |
| 匿名删除被拦截 | 401 | [查看](request-11.png) |
| 创建临时分类并记录编号 | 200 | [查看](request-12.png) |
| 修改本次创建的分类 | 200 | [查看](request-13.png) |
| 删除本次创建的分类 | 200 | [查看](request-14.png) |
| 普通用户创建被拦截 | 403 | [查看](request-15.png) |
