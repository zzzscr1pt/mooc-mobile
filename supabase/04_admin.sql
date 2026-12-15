-- 郭金瑞 | 24001011125 | 2026-12-15
-- 阶段四，依赖 01_schema.sql。可重复执行，不修改课程、用户和已有权限。
begin;
create or replace function public.guo_admin_list(
  guo_entity text, guo_kw text default '', guo_page integer default 1, guo_size integer default 5
) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare guo_result jsonb;
begin
  if auth.uid() is null then return guo_private.guo_reply(401,'未登录'); end if;
  if not guo_private.guo_is_admin() then return guo_private.guo_reply(403,'需要管理员权限'); end if;
  if guo_entity is null or guo_entity not in ('category','course','chapter')
      or guo_page is null or guo_page<1 or guo_size is null or guo_size not between 1 and 100 then
    return guo_private.guo_reply(400,'请检查实体、页码与每页数量');
  end if;
  with guo_records as (
    select c.id, concat_ws(' ',c.title,c.school,k.name) as terms,
      to_jsonb(c) || jsonb_build_object('category',k.name) as item
    from guo_private.guo_course c join guo_private.guo_category k on k.id=c.category_id
    where guo_entity='course'
    union all
    select k.id, k.name, to_jsonb(k) || jsonb_build_object('courses',
      (select count(*) from guo_private.guo_course c where c.category_id=k.id))
    from guo_private.guo_category k where guo_entity='category'
    union all
    select h.id, concat_ws(' ',h.title,c.title), to_jsonb(h) || jsonb_build_object('course',c.title)
    from guo_private.guo_chapter h join guo_private.guo_course c on c.id=h.course_id
    where guo_entity='chapter'
  ), guo_matches as materialized (
    select id,item from guo_records where strpos(lower(terms),lower(trim(coalesce(guo_kw,''))))>0
  ), guo_slice as (
    select * from guo_matches order by id desc limit guo_size offset (guo_page::bigint-1)*guo_size
  )
  select jsonb_build_object('total',(select count(*) from guo_matches),
    'page',guo_page,'size',guo_size,'list',coalesce(jsonb_agg(item order by id desc),'[]'::jsonb))
    into guo_result from guo_slice;
  return guo_private.guo_reply(0,'ok',guo_result);
end $$;

create or replace function public.guo_admin_stats()
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare guo_result jsonb;
begin
  if auth.uid() is null then return guo_private.guo_reply(401,'未登录'); end if;
  if not guo_private.guo_is_admin() then return guo_private.guo_reply(403,'需要管理员权限'); end if;
  with guo_totals as (
    select k.id,k.name,count(c.id) as courses from guo_private.guo_category k
    left join guo_private.guo_course c on k.id=c.category_id group by k.id,k.name
  )
  select jsonb_build_object('courses',coalesce(sum(courses),0),'categories',count(*),
    'chapters',(select count(*) from guo_private.guo_chapter),
    'distribution',coalesce(jsonb_agg(to_jsonb(t) order by courses desc,id),'[]'::jsonb))
    into guo_result from guo_totals t;
  return guo_private.guo_reply(0,'ok',guo_result);
end $$;
revoke execute on function public.guo_admin_list(text,text,integer,integer), public.guo_admin_stats() from public;
grant execute on function public.guo_admin_list(text,text,integer,integer), public.guo_admin_stats() to anon,authenticated;
notify pgrst,'reload schema';
commit;
