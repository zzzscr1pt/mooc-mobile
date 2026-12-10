-- 郭金瑞 | 24001011125 | 2026-12-10
-- 在 Supabase SQL Editor 中运行一次。事务确保失败时完整回滚。
begin;
create schema guo_private;
revoke all on schema guo_private from public;
grant usage on schema guo_private to anon, authenticated;

create table guo_private.guo_category (
  id integer generated always as identity primary key,
  name text not null unique check (length(btrim(name)) between 1 and 80)
);
create table guo_private.guo_course (
  id integer generated always as identity primary key,
  category_id integer not null references guo_private.guo_category on delete restrict,
  title text not null check (length(btrim(title)) between 1 and 160),
  school text not null check (length(btrim(school)) between 1 and 120),
  cover text not null default 'course-intro.webp'
    check (cover ~ '^[a-zA-Z0-9_-]+[.](webp|png|jpg|jpeg)$'),
  summary text not null default '',
  week integer not null default 1 check (week >= 1),
  learners integer not null default 0 check (learners >= 0),
  score numeric(2,1) not null default 0 check (score between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0)
);
create index guo_course_category_idx on guo_private.guo_course(category_id, id);
create table guo_private.guo_chapter (
  id integer generated always as identity primary key,
  course_id integer not null references guo_private.guo_course on delete cascade,
  position integer not null check (position > 0),
  title text not null check (length(btrim(title)) between 1 and 200),
  unique (course_id, position)
);
create table guo_private.guo_review (
  id integer generated always as identity primary key,
  course_id integer not null references guo_private.guo_course on delete cascade,
  position integer not null check (position > 0),
  content text not null check (length(btrim(content)) > 0),
  unique (course_id, position)
);

-- Supabase Auth 签发的服务端 app_metadata 决定管理权限。
create function guo_private.guo_is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
  select auth.uid() is not null and
         coalesce(auth.jwt() -> 'app_metadata' -> 'guo_admin' = 'true'::jsonb, false);
$$;

do $$
declare guo_table text;
begin
  foreach guo_table in array array['guo_category','guo_course','guo_chapter','guo_review'] loop
    execute format('alter table guo_private.%I enable row level security', guo_table);
    execute format('grant select on guo_private.%I to anon, authenticated', guo_table);
    execute format('create policy guo_read on guo_private.%I for select to anon, authenticated using (true)', guo_table);
    if guo_table <> 'guo_review' then
      execute format('grant insert, update, delete on guo_private.%I to authenticated', guo_table);
      execute format('create policy guo_manage on guo_private.%I for all to authenticated using ((select guo_private.guo_is_admin())) with check ((select guo_private.guo_is_admin()))', guo_table);
    end if;
  end loop;
end $$;

-- 可写实体使用自增 ID。序列位于未暴露的内部 schema。
grant usage on sequence guo_private.guo_category_id_seq, guo_private.guo_course_id_seq,
  guo_private.guo_chapter_id_seq to authenticated;

create view guo_private.guo_course_card with (security_invoker = true) as
select c.id, c.title, c.school, c.cover, k.name as category, c.week, c.learners,
       c.summary, c.score, c.rating_count as "ratingCount",
       coalesce((select jsonb_agg(h.title order by h.position) from guo_private.guo_chapter h
                 where h.course_id=c.id), '[]'::jsonb) as chapters,
       coalesce((select jsonb_agg(r.content order by r.position) from guo_private.guo_review r
                 where r.course_id=c.id), '[]'::jsonb) as reviews
from guo_private.guo_course c join guo_private.guo_category k on k.id=c.category_id;
grant select on guo_private.guo_course_card to anon, authenticated;

create function guo_private.guo_reply(guo_code integer, guo_message text, guo_data jsonb default null)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  if guo_code <> 0 then
    perform set_config('response.status', guo_code::text, true);
  end if;
  return jsonb_build_object('code',guo_code,'message',guo_message,'data',guo_data);
end $$;

create function guo_private.guo_page(guo_kw text, guo_page integer, guo_size integer, guo_category text)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare guo_payload jsonb;
begin
  if guo_page is null or guo_page < 1 or guo_size is null or guo_size not between 1 and 100 then
    return guo_private.guo_reply(400,'页码应大于 0，每页条数应在 1 到 100 之间');
  end if;
  with guo_matches as materialized (
    select c.id from guo_private.guo_course c join guo_private.guo_category k on c.category_id=k.id
    where (guo_category is null or guo_category=k.name) and
      (guo_kw is null or strpos(lower(concat_ws(' ', c.title,c.school,k.name)),lower(guo_kw))>0)
  ), guo_slice as (
    select id from guo_matches order by id limit guo_size offset ((guo_page::bigint-1)*guo_size)
  )
  select jsonb_build_object('total',(select count(*) from guo_matches),'page',guo_page,'size',guo_size,
    'list',coalesce(jsonb_agg(to_jsonb(c) order by c.id),'[]'::jsonb))
    into guo_payload from guo_slice s join guo_private.guo_course_card c on s.id=c.id;
  return guo_private.guo_reply(0,'ok',guo_payload);
end $$;

create function public.guo_courses(guo_page integer default 1, guo_size integer default 10, guo_category text default null)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select guo_private.guo_page(null,guo_page,guo_size,guo_category);
$$;
create function public.guo_search(guo_kw text, guo_page integer default 1, guo_size integer default 10, guo_category text default null)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select case when nullif(btrim(guo_kw),'') is null then guo_private.guo_reply(400,'请填写搜索词')
    else guo_private.guo_page(btrim(guo_kw),guo_page,guo_size,guo_category) end;
$$;
create function public.guo_course(guo_id integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce((select guo_private.guo_reply(0,'ok',to_jsonb(c))
    from guo_private.guo_course_card c where c.id=guo_id), guo_private.guo_reply(404,'找不到该课程'));
$$;
create function public.guo_categories()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select guo_private.guo_reply(0,'ok', coalesce(jsonb_agg(to_jsonb(k) order by k.id),'[]'::jsonb))
    from guo_private.guo_category k;
$$;
create function public.guo_chapters(guo_id integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce((select guo_private.guo_reply(0,'ok',chapters)
    from guo_private.guo_course_card where id=guo_id), guo_private.guo_reply(404,'找不到该课程'));
$$;
create function public.guo_reviews(guo_id integer)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce((select guo_private.guo_reply(0,'ok',reviews)
    from guo_private.guo_course_card where id=guo_id), guo_private.guo_reply(404,'找不到该课程'));
$$;

-- 可写列显式列入名单，JSON 始终作为绑定参数传给数据库。
create function guo_private.guo_write(guo_action text, guo_entity text, guo_id integer, guo_values jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  guo_table text;
  guo_allowed text[];
  guo_columns text;
  guo_assignments text;
  guo_sql text;
  guo_row jsonb;
begin
  if auth.uid() is null then return guo_private.guo_reply(401,'未登录'); end if;
  if not guo_private.guo_is_admin() then return guo_private.guo_reply(403,'需要管理员权限'); end if;
  case guo_entity
    when 'category' then guo_allowed := array['name'];
    when 'chapter' then guo_allowed := array['course_id','position','title'];
    when 'course' then guo_allowed := array['category_id','title','school','cover','summary','week','learners','score','rating_count'];
    else return guo_private.guo_reply(400,'未知实体');
  end case;
  guo_table := 'guo_' || guo_entity;
  if guo_action in ('update','delete') and (guo_id is null or guo_id < 1) then
    return guo_private.guo_reply(400,'请输入有效编号');
  end if;

  if guo_action = 'delete' then
    execute format('delete from guo_private.%I where id=$1 returning jsonb_build_object(''id'',id)',guo_table)
      into guo_row using guo_id;
  else
    if jsonb_typeof(guo_values) is distinct from 'object' or guo_values = '{}'::jsonb then
      return guo_private.guo_reply(400,'请提供非空的字段对象');
    end if;
    if exists (select 1 from jsonb_object_keys(guo_values) as k where not (k=any(guo_allowed))) then
      return guo_private.guo_reply(400,'请求含不可写字段');
    end if;
    select string_agg(format('%I',k),', ' order by k),
           string_agg(format('%1$I = v.%1$I',k),', ' order by k)
      into guo_columns,guo_assignments from jsonb_object_keys(guo_values) as k;
    if guo_action = 'create' then
      guo_sql := format('insert into guo_private.%1$I as t (%2$s)
        select %2$s from jsonb_populate_record(null::guo_private.%1$I,$1) returning to_jsonb(t)',guo_table,guo_columns);
    elsif guo_action = 'update' then
      guo_sql := format('update guo_private.%1$I as t set %2$s
        from jsonb_populate_record(null::guo_private.%1$I,$1) v where t.id=$2 returning to_jsonb(t)',guo_table,guo_assignments);
    else
      return guo_private.guo_reply(400,'未知操作');
    end if;
    execute guo_sql into guo_row using guo_values,guo_id;
  end if;
  if guo_row is null then return guo_private.guo_reply(404,'记录不存在'); end if;
  return guo_private.guo_reply(0,'ok',guo_row);
exception
  when unique_violation then return guo_private.guo_reply(409,'名称或章节顺序重复');
  when foreign_key_violation or restrict_violation then return guo_private.guo_reply(409,'关联记录不存在或仍被引用');
  when not_null_violation or check_violation or data_exception then
    return guo_private.guo_reply(400,'字段缺失、类型或范围有误');
end $$;

create function public.guo_admin_create(guo_entity text, guo_values jsonb)
returns jsonb language sql volatile security invoker set search_path = '' as $$
 select guo_private.guo_write('create',guo_entity,null,guo_values);
$$;
create function public.guo_admin_update(guo_entity text, guo_id integer, guo_values jsonb)
returns jsonb language sql volatile security invoker set search_path = '' as $$
 select guo_private.guo_write('update',guo_entity,guo_id,guo_values);
$$;
create function public.guo_admin_delete(guo_entity text, guo_id integer)
returns jsonb language sql volatile security invoker set search_path = '' as $$
 select guo_private.guo_write('delete',guo_entity,guo_id,null);
$$;

-- 只调整本次创建的对象。guo_private 不加入 Data API 的 exposed schemas。
revoke execute on all functions in schema guo_private from public;
grant execute on all functions in schema guo_private to anon, authenticated;
do $$
declare guo_signature text;
begin
  foreach guo_signature in array array[
    'guo_courses(integer,integer,text)', 'guo_search(text,integer,integer,text)',
    'guo_course(integer)', 'guo_categories()', 'guo_chapters(integer)', 'guo_reviews(integer)',
    'guo_admin_create(text,jsonb)', 'guo_admin_update(text,integer,jsonb)', 'guo_admin_delete(text,integer)']
  loop
    execute 'revoke all on function public.' || guo_signature || ' from public';
    execute 'grant execute on function public.' || guo_signature || ' to anon, authenticated';
  end loop;
end $$;
notify pgrst, 'reload schema';
commit;

