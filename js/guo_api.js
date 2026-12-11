// 姓名：郭金瑞 | 学号：24001011125 | 日期：2026-12-10
"use strict";

async function guoReadApi(guoResource, guoParameters = {}) {
  const guoUrl = new URL("/rest/v1/rpc/" + guoResource, guoSupabaseUrl);
  guoUrl.search = new URLSearchParams(guoParameters);
  const guoResponse = await fetch(guoUrl, { headers: { apikey: guoPublishableKey } });
  const guoResult = await guoResponse.json();
  if (guoResult.code === 404 && guoResource === "guo_course") return null;
  if (!guoResponse.ok || guoResult.code !== 0) {
    throw new Error(guoResult.message || "课程接口未能返回数据");
  }
  return guoResult.data;
}

async function guoReadPages(guoKeyword) {
  const guoResource = guoKeyword ? "guo_search" : "guo_courses";
  const guoParams = {guo_size: 30};
  if (guoKeyword) guoParams.guo_kw = guoKeyword;
  const guoItems = [];
  let guoPageNumber = 1;
  while (true) {
    const guoData = await guoReadApi(guoResource, {...guoParams, guo_page: guoPageNumber});
    guoItems.push(...guoData.list);
    if (!guoData.list.length || guoItems.length >= guoData.total) return guoItems;
    guoPageNumber += 1;
  }
}

async function guoLoadCourses() {
  const guoQuery = new URLSearchParams(location.search);
  if (!guoSupabaseUrl && !guoPublishableKey) {
    const guoResponse = await fetch("data/courses.json");
    if (!guoResponse.ok) throw new Error("读取本地课程样例失败");
    return guoResponse.json();
  }
  if (!guoSupabaseUrl || !guoPublishableKey) throw new Error("请在 guo_config.js 同时填写项目 URL 与公开密钥");
  if (guoPage === "detail") {
    const guoId = guoQuery.get("id");
    if (!/^[1-9]\d*$/.test(guoId || "")) return [];
    const guoCourse = await guoReadApi("guo_course", {guo_id: guoId});
    return guoCourse ? [guoCourse] : [];
  }
  if (guoPage === "search" && !guoQuery.get("q")?.trim()) return [];
  return guoReadPages(guoPage === "search" ? guoQuery.get("q").trim() : "");
}
