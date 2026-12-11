-- 郭金瑞 | 24001011125 | 2026-12-10
-- 仅在本课程项目的初始数据环境验证。样例写入全部回滚，自增序列允许留空号。
begin;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$
declare guo_result jsonb;
begin
  guo_result := public.guo_courses(1,2);
  if (guo_result #>> '{data,total}')::integer <> 13 or jsonb_array_length(guo_result #> '{data,list}') <> 2 then
    raise exception '课程数量或分页错误'; end if;
  if (public.guo_course(1) #>> '{data,title}') <> '大学计算机' then raise exception '课程 1 标题错误'; end if;
  if jsonb_array_length(public.guo_chapters(1)->'data') <> 9 or
     jsonb_array_length(public.guo_reviews(1)->'data') <> 4 then raise exception '课程子资源数量错误'; end if;
  if (public.guo_course(-1)->>'code')::integer <> 404 then raise exception '缺失详情状态错误'; end if;
  if (public.guo_search('武汉大学') #>> '{data,total}')::integer < 1 then raise exception '学校搜索错误'; end if;
  if (public.guo_courses(1,0)->>'code')::integer <> 400 then raise exception '分页校验错误'; end if;
  if (public.guo_admin_create('category','{"name":"临时分类"}')->>'code')::integer <> 401 then raise exception '访客写入拦截失败'; end if;
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001","user_metadata":{"guo_admin":true}}',true);
do $$
begin
  if (public.guo_admin_create('category','{"name":"临时分类"}')->>'code')::integer <> 403 then raise exception '普通用户拦截失败'; end if;
end $$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001","app_metadata":{"guo_admin":true}}',true);
do $$
declare guo_category integer; guo_course integer; guo_chapter_id integer; guo_values jsonb;
begin
  guo_values := jsonb_build_object('name','阶段二验证-' || txid_current());
  guo_category := (public.guo_admin_create('category',guo_values) #>> '{data,id}')::integer;
  if guo_category is null then raise exception '管理员新增分类失败'; end if;
  guo_values := jsonb_build_object('category_id',guo_category,'title','阶段二测试课程','school','课程项目');
  guo_course := (public.guo_admin_create('course',guo_values) #>> '{data,id}')::integer;
  if guo_course is null then raise exception '管理员新增课程失败'; end if;
  guo_values := jsonb_build_object('course_id',guo_course,'position',1,'title','测试章节');
  guo_chapter_id := (public.guo_admin_create('chapter',guo_values) #>> '{data,id}')::integer;
  if guo_chapter_id is null then raise exception '管理员新增章节失败'; end if;
  if (public.guo_admin_update('chapter',guo_chapter_id,'{"title":"修改后的章节"}') #>> '{data,title}')
     is distinct from '修改后的章节' then raise exception '管理员修改失败'; end if;
  if (public.guo_course(guo_course) #>> '{data,chapters,0}') is distinct from '修改后的章节' then raise exception '详情关联失败'; end if;
  if (public.guo_admin_delete('category',guo_category)->>'code')::integer <> 409 then raise exception '分类引用保护失败'; end if;
  if (public.guo_admin_delete('course',guo_course)->>'code')::integer <> 0 then raise exception '管理员删除课程失败'; end if;
  if
     exists(select 1 from guo_private.guo_chapter h where h.id=guo_chapter_id) then raise exception '课程删除或级联失败'; end if;
  if (public.guo_admin_delete('category',guo_category)->>'code')::integer <> 0 then raise exception '管理员删除失败'; end if;
end $$;
rollback;
