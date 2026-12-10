// 姓名：郭金瑞 | 学号：24001011125 | 日期：2026-12-10
"use strict";

function guoAccount() {
  return sessionStorage.getItem("guo_demo_session");
}

function guoAfterLogin() {
  const guoParams = new URLSearchParams(location.search);
  const guoCourse = guoParams.get("course");
  if (guoCourse && /^[1-9][0-9]*$/.test(guoCourse)) return "detail.html?id=" + guoCourse;
  return guoParams.get("next") === "learning" ? "learning.html" : "profile.html";
}

function guoLoginAs(guoNumber) {
  sessionStorage.setItem("guo_demo_session", guoNumber);
  location.replace(guoAfterLogin());
}

async function guoPasswordHash(guoPassword, guoSalt) {
  const guoKey = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(guoPassword), "PBKDF2", false, ["deriveBits"]
  );
  const guoBits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: Uint8Array.from(guoSalt), iterations: 600000, hash: "SHA-256" },
    guoKey, 256
  );
  return Array.from(new Uint8Array(guoBits), (guoByte) => guoByte.toString(16).padStart(2, "0")).join("");
}

function guoAccountsPage() {
  const guoNumber = guoById("number");
  const guoPassword = guoById("password");
  const guoStatus = guoById("form_status");
  const guoRegister = guoPage === "register";
  const guoForm = guoById(guoRegister ? "register_form" : "login_form");
  let guoChallenge;
  if (guoRegister) {
    document.querySelector(".guo_subhead a").href = "login.html" + location.search;
    guoById("get_code").onclick = () => {
      if (!guoNumber.reportValidity()) return;
      const guoRandom = crypto.getRandomValues(new Uint32Array(1))[0];
      guoChallenge = { number: guoNumber.value, code: String(100000 + guoRandom % 900000) };
      guoById("code_hint").textContent = "本地演示码 " + guoChallenge.code;
    };
  } else {
    guoById("register_link").href += location.search;
    guoById("demo_login").onclick = () => guoLoginAs("guest");
  }

  guoForm.onsubmit = async (guoEvent) => {
    guoEvent.preventDefault();
    const guoId = guoNumber.value;
    const guoKey = "guo_demo_user_" + guoId;
    const guoButton = guoEvent.submitter || guoForm.querySelector(".guo_solid");
    guoButton.disabled = true;
    try {
      if (guoRegister) {
        if (!guoChallenge || guoChallenge.number !== guoId || guoChallenge.code !== guoById("code").value) {
          guoStatus.textContent = "请获取并填写当前演示号码的验证码。";
          return;
        }
        const guoSalt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
        const guoHash = await guoPasswordHash(guoPassword.value, guoSalt);
        if (localStorage.getItem(guoKey)) {
          guoStatus.textContent = "这个演示号码已经注册，请登录。";
          return;
        }
        localStorage.setItem(guoKey, JSON.stringify({ salt: guoSalt, hash: guoHash }));
      } else {
        const guoStored = JSON.parse(localStorage.getItem(guoKey));
        if (!guoStored || await guoPasswordHash(guoPassword.value, guoStored.salt) !== guoStored.hash) {
          guoStatus.textContent = "演示号码或密码有误。";
          return;
        }
      }
      guoLoginAs(guoId);
    } catch {
      guoStatus.textContent = "账号保存或验证失败，请通过 localhost 的 Live Server 打开，并允许本地存储。";
    } finally {
      guoButton.disabled = false;
    }
  };
}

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
  guoById("my_name").textContent = guoUser === "guest" ? "体验学员" : "学员 " + guoUser.slice(-4);
  guoById("my_login").hidden = true;
  guoById("logout").hidden = false;
  guoById("logout").onclick = () => {
    sessionStorage.removeItem("guo_demo_session");
    location.replace("profile.html");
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
  if (guoPage === "login" || guoPage === "register") guoAccountsPage();
  if (guoPage === "profile") guoProfile();
  if (guoPage === "learning") guoLearning(guoCourses);
  if (guoPage === "search") guoSearch(guoCourses);
}

