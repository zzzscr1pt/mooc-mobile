// 郭金瑞 | 24001011125 | 2026-12-15
"use strict";
const guoEntity = document.body.dataset.entity;
const guoById = guoKey => document.getElementById("guo_" + guoKey);
const guoGate = guoById("gate");
const guoDesk = guoById("workspace");
const guoLoginPath = "../login.html?reason=auth&next=" + location.pathname.split("/").pop().replace(".html","").replace(/^$/,"index");
function guoLock(guoMessage) {
  guoById("editor")?.close();
  guoDesk.hidden = true;
  guoGate.hidden = false;
  guoGate.querySelector("p").textContent = guoMessage;
}
async function guoExit() {
  guoLock("正在返回登录页…");
  try { await guoSignOut(); } finally { location.replace(guoLoginPath); }
}
function guoReport(guoMessage, guoBad=false) {
  guoById("notice").textContent = guoMessage;
  guoById("notice").classList.toggle("guo_bad",guoBad);
}
// 后台的读写请求统一经过此处。令牌由 Auth 自动刷新，权限由 RPC 再次检查。
async function guoRpc(guoAction,guoArgs={}) {
  const guoSession=await guoRestore();
  if (!guoSession) {
    location.replace(guoLoginPath);
    throw new Error("请先登录");
  }
  const guoResponse=await fetch(guoSupabaseUrl+"/rest/v1/rpc/guo_admin_"+guoAction,{
    method:"POST",headers:{apikey:guoPublishableKey, Authorization:"Bearer "+guoSession.access_token,
      "Content-Type":"application/json"},body:JSON.stringify(guoArgs)
  });
  const guoJson=await guoResponse.json().catch(()=>({}));
  if (guoResponse.status===401 || guoJson.code===401) {
    await guoExit(); throw new Error("登录已过期");
  }
  if (guoResponse.status===403 || guoJson.code===403) {
    guoLock("当前账号没有管理员权限，请联系项目管理员。");
    throw new Error("需要管理员权限");
  }
  if (guoJson.code==="PGRST202") throw new Error("请先在 Supabase 运行 04_admin.sql。");
  if (!guoResponse.ok || guoJson.code!==0) throw new Error(guoJson.message || "请求失败，请重试。");
  return guoJson.data;
}

function guoNode(guoTag,guoText) {
  const guoEl=document.createElement(guoTag);
  if (guoText!==undefined) guoEl.textContent=guoText;
  return guoEl;
}
const guoKinds={
  course:{label:"课程",columns:{title:"课程名称",school:"开课学校",category:"分类",learners:"参与人数",score:"评分"}},
  category:{label:"分类",columns:{name:"分类名称",courses:"课程数量"}},
  chapter:{label:"章节",columns:{title:"章节标题",course:"所属课程",position:"章节序号"}}
};
const guoKind=guoKinds[guoEntity];
let guoCurrent=1,guoKeyword="",guoSerial=0;
function guoShowRows(guoList) {
  const guoBody=guoById("rows");
  guoBody.replaceChildren();
  for (const guoRecord of guoList) {
    const guoRow=guoNode("tr");
    guoRow.append(guoNode("td",guoRecord.id));
    for (const guoField of Object.keys(guoKind.columns)) {
      const guoCell=guoNode("td");
      if (guoField==="title" && guoEntity==="course") {
        const guoLink=guoNode("a"), guoImage=guoNode("img");
        guoLink.href="../detail.html?id="+guoRecord.id;
        guoImage.src="../images/"+guoRecord.cover;
        guoImage.alt="";
        guoLink.append(guoImage,guoRecord.title);
        guoCell.append(guoLink);
      } else guoCell.textContent=guoRecord[guoField];
      guoRow.append(guoCell);
    }
    const guoActions=guoNode("td");
    for (const guoMode of ["update","delete"]) {
      const guoBtn=guoNode("button",guoMode==="update"?"编辑":"删除");
      guoBtn.onclick=()=>guoOpen(guoMode,guoRecord);
      guoActions.append(guoBtn);
    }
    guoRow.append(guoActions);
    guoBody.append(guoRow);
  }
}
async function guoLoad(guoPage=1) {
  const guoRequest=++guoSerial;
  const guoSize=Number(guoById("size").value);
  const guoData=await guoRpc("list",{guo_entity:guoEntity,guo_kw:guoKeyword,guo_page:guoPage,guo_size:guoSize});
  if (guoRequest!==guoSerial) return;
  const guoMax=Math.max(1,Math.ceil(guoData.total/guoSize));
  if (guoPage>guoMax) return guoLoad(guoMax);
  guoCurrent=guoPage;
  guoShowRows(guoData.list);
  guoById("empty").hidden=guoData.total>0;
  guoById("count").textContent="共 "+guoData.total+" 条";
  guoById("page").textContent=guoPage+" / "+guoMax;
  guoById("prev").disabled=guoPage===1;
  guoById("next").disabled=guoPage===guoMax;
}
function guoReload(guoPage=1) {
  guoReport("");
  guoLoad(guoPage).catch(guoError=>guoReport(guoError.message,true));
}
async function guoOptions(guoType) {
  const guoResult=[];
  let guoIndex=1;
  while(true) {
    const guoData=await guoRpc("list",{guo_entity:guoType,guo_page:guoIndex++,guo_size:100});
    guoResult.push(...guoData.list.map(guoRow=>[guoRow.id,guoRow.name||guoRow.title]));
    if (!guoData.list.length || guoResult.length>=guoData.total) return guoResult;
  }
}
const guoCovers=["intro","ai","campus","imaging","network","robot"].map((guoName,guoI)=>
  ["course-"+guoName+".webp",["计算机导论","人工智能","校园","图像处理","计算机网络","机器人"][guoI]]);
const guoDialog=guoById("editor");
const guoForm=guoById("edit");
let guoDialogVersion=0;
async function guoOpen(guoMode,guoRow={}) {
  const guoVersion=++guoDialogVersion;
  const guoDelete=guoMode==="delete";
  const guoLabel={create:"新增",update:"编辑",delete:"删除"}[guoMode]+guoKind.label;
  const guoFields=guoById("fields"),guoSave=guoById("save"),guoErrorBox=guoById("modal_msg");
  guoById("modal_title").textContent=guoLabel;
  guoErrorBox.textContent="";
  guoSave.textContent=guoDelete?"确认删除":"保存";
  guoSave.classList.toggle("guo_danger",guoDelete);
  guoSave.disabled=true;
  guoForm.onsubmit=guoEvent=>guoEvent.preventDefault();
  guoFields.replaceChildren();
  guoDialog.showModal();
  function guoField(guoKey,guoCaption,guoType="text",guoConfig={}) {
    const guoLabelEl=guoNode("label",guoCaption);
    const guoControl=guoNode(["select","textarea"].includes(guoType)?guoType:"input");
    if (guoControl.tagName==="INPUT") guoControl.type=guoType;
    guoControl.name=guoKey;
    guoControl.required=guoKey!=="summary";
    for (const [guoValue,guoName] of guoConfig.options||[]) guoControl.add(new Option(guoName,guoValue));
    for (const guoAttr of ["min","max","step","maxLength"]) if (guoConfig[guoAttr]!==undefined) guoControl[guoAttr]=guoConfig[guoAttr];
    guoControl.value=guoRow[guoKey]??guoConfig.initial??guoConfig.options?.[0]?.[0]??"";
    guoLabelEl.append(guoControl);guoFields.append(guoLabelEl);
  }
  try {
    if (guoDelete) {
      guoFields.append(guoNode("p","确定删除「"+(guoRow.name||guoRow.title)+"」吗？"+
        (guoEntity==="course"?"关联章节与评价也将一并删除。":"此操作无法撤销。")));
    } else if (guoEntity==="category") guoField("name","分类名称","text",{maxLength:80});
    else {
      guoFields.textContent="正在读取关联数据…";
      const guoChoices=await guoOptions(guoEntity==="course"?"category":"course");
      if (guoVersion!==guoDialogVersion || !guoDialog.open) return;
      guoFields.replaceChildren();
      if (!guoChoices.length) throw new Error(guoEntity==="course"?"请先新增分类。":"请先新增课程。");
      if (guoEntity==="chapter") {
        guoField("title","章节标题","text",{maxLength:200});
        guoField("course_id","所属课程","select",{options:guoChoices});
        guoField("position","章节序号","number",{min:1,initial:1});
      } else {
        guoField("title","课程名称","text",{maxLength:160});
        guoField("school","开课学校","text",{maxLength:120});
        guoField("category_id","课程分类","select",{options:guoChoices});
        guoField("cover","课程封面","select",{options:guoCovers});
        guoField("week","当前周次","number",{min:1,initial:1});
        guoField("learners","参与人数","number",{min:0,initial:0});
        guoField("score","评分（0–5）","number",{min:0,max:5,step:0.1,initial:0});
        guoField("rating_count","评分人数","number",{min:0,initial:0});
        guoField("summary","课程简介","textarea");
      }
    }
    guoSave.disabled=false;
    guoFields.querySelector("input")?.focus();
  } catch(guoError) {guoErrorBox.textContent=guoError.message;return;}
  guoForm.onsubmit=async guoEvent=>{
    guoEvent.preventDefault();
    if (guoSave.disabled || guoVersion!==guoDialogVersion) return;
    const guoArgs={guo_entity:guoEntity};
    if (guoRow.id) guoArgs.guo_id=guoRow.id;
    if (!guoDelete) {
      guoArgs.guo_values={};
      for (const [guoKey,guoValue] of new FormData(guoForm)) {
        if (guoKey!=="summary" && !guoValue.trim()) return guoErrorBox.textContent="必填项不能只填空格。";
        guoArgs.guo_values[guoKey]=guoForm.elements[guoKey].type==="number"||guoKey.endsWith("_id")?Number(guoValue):guoValue.trim();
      }
    }
    guoSave.disabled=true;
    guoById("cancel").disabled=guoById("close").disabled=true;
    guoDialog.oncancel=guoEvent=>guoEvent.preventDefault();
    try {
      await guoRpc(guoMode,guoArgs);
      guoDialog.close();
      guoReport(guoLabel+"成功");
      if (!guoRow.id) guoKeyword=guoById("kw").value="";
      await guoLoad(guoRow.id?guoCurrent:1).catch(()=>guoReport("操作已保存，请刷新列表。",true));
    } catch(guoError){guoErrorBox.textContent=guoError.message;}
    finally {
      guoSave.disabled=guoById("cancel").disabled=guoById("close").disabled=false;
      guoDialog.oncancel=null;
    }
  };
}
function guoBindList() {
  for (const guoTitle of ["编号",...Object.values(guoKind.columns),"操作"])
    guoById("columns").append(guoNode("th",guoTitle));
  guoById("lookup").onsubmit=guoEvent=>{guoEvent.preventDefault();guoKeyword=guoById("kw").value.trim();guoReload();};
  guoById("reset").onclick=()=>{guoKeyword=guoById("kw").value="";guoReload();};
  guoById("size").onchange=()=>guoReload();
  guoById("prev").onclick=()=>guoReload(guoCurrent-1);
  guoById("next").onclick=()=>guoReload(guoCurrent+1);
  guoById("add").onclick=()=>guoOpen("create");
  guoById("cancel").onclick=guoById("close").onclick=()=>guoDialog.close();
}
async function guoStartAdmin() {
  try {
    if (!guoClient) return guoLock("请先配置 Supabase 项目地址和公开密钥。");
    if (!await guoRestore()) return location.replace(guoLoginPath);
    const {data:guoData,error:guoError}=await guoClient.auth.getUser();
    if (guoError?.status===401 || guoError?.status===403 || guoError?.code==="bad_jwt" || guoError?.code==="session_not_found") return guoExit();
    if (guoError || !guoData.user) return guoLock("无法验证登录状态，请检查网络后刷新页面。");
    if (guoData.user.app_metadata?.guo_admin!==true) return guoLock("当前账号没有管理员权限。请返回「我的」复制 UID，授权后重新登录。");
    guoById("admin_name").textContent=guoData.user.user_metadata?.username || "管理员";
    guoById("exit").onclick=guoExit;
    if (guoKind) {guoBindList(); await guoLoad();}
    else await guoDashboard();
    guoGate.hidden=true;guoDesk.hidden=false;
    if (!guoKind) guoDrawChart();
  } catch(guoError) {guoLock(guoError.message);}
}
window.addEventListener("storage",guoEvent=>{
  if (guoEvent.key==="guo_auth_session" || guoEvent.key===null) {
    let guoNew;
    try { guoNew=JSON.parse(guoEvent.newValue||"null"); } catch { guoNew=null; }
    if (!guoNew || guoNew.user?.id!==guoAccount()) location.replace(guoLoginPath);
  }
});
window.addEventListener("pageshow",guoEvent=>{if(guoEvent.persisted) location.reload();});
guoStartAdmin();
