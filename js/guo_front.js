// 姓名：郭金瑞 | 学号：24001011125 | 日期：2026-12-10
"use strict";

function guoEnrollmentKey(guoUser, guoId) {
  return "guo_enrolled_" + guoUser + "_" + guoId;
}

function guoEnableEnrollment(guoId) {
  const guoButton = guoById("enroll");
  const guoUser = guoAccount();
  const guoKey = guoEnrollmentKey(guoUser, guoId);
  if (guoUser && localStorage.getItem(guoKey)) guoButton.textContent = "进入我的学习";
  guoButton.onclick = () => {
    if (!guoAccount()) {
      location.href = "login.html?course=" + guoId;
      return;
    }
    localStorage.setItem(guoEnrollmentKey(guoAccount(), guoId), "1");
    location.href = "learning.html";
  };
}

function guoProfile() {
  const guoUser = guoAccount();
  if (!guoUser) return;
  guoById("my_name").textContent = guoIdentity.user_metadata?.username || guoIdentity.email;
  guoById("my_login").hidden = true;
  const guoCopy = guoById("copy_uid");
  guoCopy.hidden = false;
  guoCopy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(guoUser);
      guoCopy.lastElementChild.textContent = "已复制";
    } catch { window.prompt("复制账号 UID", guoUser); }
  };
  guoById("logout").hidden = false;
  guoById("logout").onclick = async () => {
    try { await guoSignOut(); } finally { location.replace("profile.html"); }
  };
}

function guoLearning(guoCourses) {
  const guoUser = guoAccount();
  const guoSelected = guoCourses.filter((guoCourse) => guoUser && localStorage.getItem(guoEnrollmentKey(guoUser, guoCourse.id)));
  guoById("study_count").textContent = "课程 " + guoSelected.length;
  guoById("study_login").hidden = Boolean(guoUser);
  const guoList = guoById("study_courses");
  for (const guoCourse of guoSelected) {
    const guoRow = guoCourseRow(guoCourse);
    guoRow.href += "#guo_outline";
    guoRow.querySelector(".guo_row_foot").replaceChildren(guoMake("em", "", "开始学习"));
    guoList.append(guoRow);
  }
  if (!guoSelected.length) guoList.textContent = guoUser ? "还没有加入课程，可以从下方推荐里选一门。" : "登录后可查看已加入的课程。";
  const guoRecommendations = guoCourses.filter((guoCourse) => !guoSelected.includes(guoCourse)).slice(0, 3);
  guoById("recommended").replaceChildren(...guoRecommendations.map(guoCourseRow));
}

function guoSearch(guoCourses) {
  const guoQuery = (new URLSearchParams(location.search).get("q") || "").trim();
  const guoHistoryKey = "guo_search_history";
  const guoHistory = JSON.parse(localStorage.getItem(guoHistoryKey) || "[]");
  guoById("search_input").value = guoQuery;
  function guoLink(guoWord) {
    const guoItem = guoMake("a", "search_term", guoWord);
    guoItem.href = "search.html?q=" + encodeURIComponent(guoWord);
    return guoItem;
  }
  if (guoQuery) {
    guoById("discovery").hidden = true;
    guoById("results").hidden = false;
    const guoItems = guoCourses.filter((guoCourse) =>
      [guoCourse.title, guoCourse.school, guoCourse.category].join(" ").toLowerCase().includes(guoQuery.toLowerCase()));
    guoById("results_count").textContent = "课程（" + guoItems.length + "）";
    guoById("result_rows").replaceChildren(...guoItems.map(guoCourseRow));
    if (!guoItems.length) guoById("result_rows").textContent = "没有匹配的课程，试试其他关键词。";
    localStorage.setItem(guoHistoryKey, JSON.stringify([guoQuery, ...guoHistory.filter((guoWord) => guoWord !== guoQuery)].slice(0, 8)));
  } else {
    guoById("hot").replaceChildren(...["大学计算机", "数字图像处理", "计算机网络", "C语言", "软件工程", "武汉大学"].map(guoLink));
    guoById("history").replaceChildren(...guoHistory.map(guoLink));
    guoById("clear_history").hidden = !guoHistory.length;
    guoById("clear_history").onclick = () => {
      localStorage.removeItem(guoHistoryKey);
      guoById("history").replaceChildren();
      guoById("clear_history").hidden = true;
    };
  }
}

function guoExtraPage(guoCourses) {
  if (guoPage === "profile") guoProfile();
  if (guoPage === "learning") guoLearning(guoCourses);
  if (guoPage === "search") guoSearch(guoCourses);
}

