-- 郭金瑞 | 24001011125 | 2026-12-15
-- 仅项目所有者在 Supabase SQL Editor 手动执行。把下面空引号内填入自己已验证账号的 UID。
-- 不要将带有真实 UID 的副本提交至仓库。授权后退出网站再登录以更新 JWT。
do $$
declare
  guo_target text := '';
begin
  if trim(guo_target) = '' then
    raise exception '请先把「我的 → 复制我的 UID」所得内容填进 guo_target 的单引号内';
  end if;
  update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"guo_admin":true}'::jsonb
    where id=trim(guo_target)::uuid and email_confirmed_at is not null and deleted_at is null;
  if not found then raise exception '账号不存在或邮箱未验证，未授权'; end if;
end $$;
