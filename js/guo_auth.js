// 郭金瑞 | 24001011125 | 2026-12-15
"use strict";

// 浏览器只使用项目公开密钥。会话刷新与本地持久化由 Supabase Auth 负责。
const guoClient = guoSupabaseUrl && guoPublishableKey
  ? supabase.createClient(guoSupabaseUrl, guoPublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "guo_auth_session", detectSessionInUrl: false }
  }) : null;
let guoIdentity = null;
function guoAccount() { return guoIdentity?.id || null; }
async function guoRestore() {
  if (!guoClient) return null;
  const {data:guoData} = await guoClient.auth.getSession();
  guoIdentity = guoData.session?.user || null;
  return guoData.session;
}
async function guoSignOut() {
  try { await guoClient?.auth.signOut({scope:"local"}); }
  finally {
    localStorage.removeItem("guo_auth_session");
    guoIdentity = null;
  }
}
function guoAfterLogin() {
  const guoParams = new URLSearchParams(location.search);
  const guoNext = guoParams.get("next");
  if (["index","courses","categories","chapters"].includes(guoNext)) return "admin/" + guoNext + ".html";
  const guoCourse = guoParams.get("course");
  if (/^[1-9]\d*$/.test(guoCourse || "")) return "detail.html?id=" + guoCourse;
  return guoNext === "learning" ? "learning.html" : "profile.html";
}

// 课堂图形验证码仅拦截表单误提交，管理权限始终由服务端验证。
function guoChallenge(guoCanvas) {
  const guoContext = guoCanvas.getContext("2d");
  const guoChars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const guoBytes = crypto.getRandomValues(new Uint8Array(4));
  const guoCode = Array.from(guoBytes, guoByte => guoChars[guoByte % guoChars.length]).join("");
  guoContext.setTransform(2,0,0,2,0,0);
  guoContext.fillStyle = "#ebf8f5";
  guoContext.fillRect(0,0,128,46);
  for (let guoIndex=0;guoIndex<6;guoIndex++) {
    guoContext.strokeStyle = "rgba(35,136,150,.22)";
    guoContext.beginPath();
    guoContext.moveTo(0,Math.random()*46);
    guoContext.lineTo(128,Math.random()*46);
    guoContext.stroke();
  }
  Array.from(guoCode).forEach((guoChar, guoIndex) => {
    guoContext.save();
    guoContext.translate(21+guoIndex*29,25+Math.random()*6);
    guoContext.rotate(Math.random()*.42-.21);
    guoContext.textAlign="center";
    guoContext.font="bold 25px monospace";
    guoContext.fillStyle=guoIndex%2 ? "#15755d" : "#21558b";
    guoContext.fillText(guoChar,0,6);
    guoContext.restore();
  });
  return guoCode;
}
function guoAccountsPage() {
  const guoForm = document.querySelector("#guo_auth_form");
  const guoRegister = document.body.dataset.page==="register";
  const guoHint = document.querySelector("#guo_form_status");
  const guoSubmit = document.querySelector("#guo_submit");
  const guoInput = guoForm.elements.guo_code;
  const guoPass = guoForm.elements.guo_password;
  const guoSwitch = document.querySelector("#guo_switch");
  guoSwitch.href += location.search;
  if (!guoRegister && new URLSearchParams(location.search).has("reason")) guoHint.textContent="请先登录管理员账号。";
  let guoAnswer, guoDeadline;
  function guoRenew() {
    guoInput.value="";
    guoAnswer=guoChallenge(document.querySelector("#guo_canvas"));
    guoDeadline=Date.now()+120000;
  }
  guoRenew();
  document.querySelector("#guo_change").onclick=()=>{guoRenew();guoInput.focus();};
  document.querySelector("#guo_show").onclick=guoEvent=>{
    guoPass.type=guoPass.type==="password" ? "text" : "password";
    guoEvent.currentTarget.textContent=guoPass.type==="password" ? "显示" : "隐藏";
  };
  guoForm.onsubmit=async guoEvent=>{
    guoEvent.preventDefault();
    if (guoSubmit.disabled) return;
    const guoEmail=guoForm.elements.guo_email.value.trim();
    const guoName=guoForm.elements.guo_username?.value.trim();
    const guoPassword=guoPass.value;
    if (guoRegister && !/^[\p{Script=Han}a-zA-Z0-9_]{2,16}$/u.test(guoName))
      return guoHint.textContent="用户名限 2–16 个汉字、字母、数字或下划线。";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guoEmail)) return guoHint.textContent="请输入完整的邮箱地址。";
    if (!/^.{8,32}$/u.test(guoPassword) || new TextEncoder().encode(guoPassword).length>72)
      return guoHint.textContent="密码应为 8–32 位，且不超过 72 字节。";
    if (guoRegister && guoForm.elements.guo_repeat.value!==guoPassword) return guoHint.textContent="两次密码不一致。";
    if (Date.now()>guoDeadline || guoInput.value.trim().toUpperCase()!==guoAnswer) {
      guoRenew();guoInput.focus();
      return guoHint.textContent="图形验证码有误或已过期，请输入新图片中的字符。";
    }
    if (!guoClient) return guoHint.textContent="请先在 js/guo_config.js 填写 Supabase 项目地址和公开密钥。";
    guoSubmit.disabled=true;
    guoHint.textContent=guoRegister ? "正在创建账号…" : "正在登录…";
    try {
      const guoCredentials={email:guoEmail,password:guoPassword};
      const {data:guoData,error:guoError}=guoRegister
        ? await guoClient.auth.signUp({...guoCredentials,options:{data:{username:guoName}}})
        : await guoClient.auth.signInWithPassword(guoCredentials);
      if (guoError) {
        const guoErrors={
          invalid_credentials:"邮箱或密码不正确。",email_not_confirmed:"请先点击邮箱中的验证链接。",
          user_already_exists:"该邮箱已注册，请直接登录。",weak_password:"密码强度不足，请使用更复杂的密码。",
          email_address_invalid:"邮箱地址无效，请使用真实邮箱。",signup_disabled:"当前项目尚未开放注册。"
        };
        guoHint.textContent=guoErrors[guoError.code] || (guoError.status===429 ? "请求过于频繁，请稍后再试。" : "操作失败，请检查网络或项目设置。"+guoError.message);
      } else if (!guoData.session) {
        guoForm.hidden=true;
        guoHint.textContent="请查收注册邮件并完成验证，再回到这里点击登录。已有账号可直接登录。";
      } else location.replace(guoAfterLogin());
    } catch { guoHint.textContent="暂时无法连接登录服务，请稍后再试。"; }
    finally {guoSubmit.disabled=false;guoRenew();}
  };
}
if (document.querySelector("#guo_auth_form")) guoAccountsPage();
// 返回已缓存的页面时，重新核对个人信息与学习清单。
window.addEventListener("pageshow", guoEvent => {
  if (guoEvent.persisted && !document.body.classList.contains("guo_console")) location.reload();
});
