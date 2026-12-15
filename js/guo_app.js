// 姓名：郭金瑞 | 学号：24001011125 | 日期：2026-12-10
"use strict";

const guoById = (guoId) => document.getElementById("guo_" + guoId);
const guoCategories = ["程序设计与开发", "计算机基础与应用", "软件工程", "网络技术"];
const guoPage = document.body.dataset.page;

function guoMake(guoTag, guoClass, guoText) {
  const guoElement = document.createElement(guoTag);
  if (guoClass) guoElement.className = "guo_" + guoClass;
  if (guoText !== undefined) guoElement.textContent = guoText;
  return guoElement;
}

function guoFontIcon(guoName) {
  const guoIcon = guoMake("i", "icon");
  guoIcon.classList.add("guo_icon_" + guoName);
  guoIcon.setAttribute("aria-hidden", "true");
  return guoIcon;
}

function guoCourseRow(guoCourse) {
  const guoLink = guoMake("a", "row");
  guoLink.href = "detail.html?id=" + guoCourse.id;
  const guoCover = guoMake("div", "thumb");
  const guoImage = guoMake("img");
  guoImage.src = "images/" + guoCourse.cover;
  guoImage.alt = "";
  guoCover.append(guoImage, guoMake("b", "", guoCourse.title), guoMake("small", "", guoCourse.id === 1 ? "智慧课程" : "认证学习"));
  const guoInfo = guoMake("div", "list_text");
  const guoFoot = guoMake("div", "row_foot");
  const guoProgress = guoMake("em", "", "进行至第" + guoCourse.week + "周");
  guoProgress.prepend(guoFontIcon("clock"));
  guoFoot.append(guoProgress, guoMake("span", "", guoCourse.learners + "人参加"));
  guoInfo.append(guoMake("h3", "", guoCourse.title), guoMake("small", "", guoCourse.school), guoFoot);
  guoLink.append(guoCover, guoInfo);
  return guoLink;
}

function guoHome(guoCourses) {
  const guoIsComputing = location.hash === "#computing";
  document.body.classList.toggle("guo_computing", guoIsComputing);
  const guoChannels = guoIsComputing ? ["认证学习", "四六级", "计算机", "保研及论文"] : ["推荐", "期末不挂", "考研", "大学规划"];
  const guoChannelBar = guoById("channels");
  guoChannelBar.replaceChildren();
  for (const guoName of guoChannels) {
    const guoButton = guoMake("button", "", guoName);
    if (guoName === (guoIsComputing ? "计算机" : "推荐")) guoButton.setAttribute("aria-current", "true");
    guoChannelBar.append(guoButton);
  }
  const guoMenu = guoMake("button");
  guoMenu.append(guoFontIcon("menu"));
  guoMenu.setAttribute("aria-label", guoIsComputing ? "返回推荐频道" : "频道菜单");
  if (guoIsComputing) guoMenu.onclick = () => { location.hash = "recommend"; };
  guoChannelBar.append(guoMenu);
  const guoBanner = guoById("banner");
  const guoTitle = guoBanner.querySelector("h1");
  const guoSub = guoBanner.querySelector("p");
  guoTitle.replaceChildren(guoIsComputing ? "计算机网络" : "期末考试", guoMake("span", "", guoIsComputing ? "" : "轻松过"));
  guoSub.replaceChildren(guoIsComputing ? "系统掌握计算机网络的基础理论、技术方法" : "2~4小时轻松通过 ");
  if (!guoIsComputing) guoSub.append(guoMake("b", "", "期末考"));
  guoBanner.setAttribute("aria-label", guoTitle.textContent);

  const guoTopics = guoIsComputing ? ["名师公开课","计算机基础","程序设计","人工智能","网络安全","考研","期末突击","专升本","AI技能","大学英语"] : ["一流课程","认证学习","计算机","理工科","名师公开课","大学规划","期末突击","考研","专升本","求职就业"];
  const guoIconOrder = guoIsComputing ? [4,2,5,0,3,7,6,8,9,1] : [0,1,2,3,4,5,6,7,8,9];
  const guoGrid = guoById("shortcut_grid");
  guoGrid.replaceChildren();
  guoTopics.forEach((guoTopic, guoIndex) => {
    const guoButton = guoMake("button", "shortcut");
    const guoIcon = guoMake("span", "pict");
    guoIcon.classList.add("guo_pict_" + guoIconOrder[guoIndex]);
    guoIcon.setAttribute("aria-hidden", "true");
    guoButton.append(guoIcon, guoTopic);
    guoButton.onclick = () => {
      if (guoTopic === "计算机") location.hash = "computing";
      else if (guoTopic === "计算机基础") location.href = "list.html";
      else if (guoTopic === "程序设计") location.href = "list.html?category=" + encodeURIComponent("程序设计与开发");
    };
    guoGrid.append(guoButton);
  });
  guoBanner.querySelector(".guo_banner_link")?.remove();
  if (guoIsComputing) {
    const guoCourseLink = guoMake("a", "banner_link", "立即学习");
    guoCourseLink.href = "detail.html?id=9";
    guoBanner.append(guoCourseLink);
  }
  guoById("live_title").textContent = guoIsComputing ? "最新直播" : "最近直播";
  const guoLive = guoById("live_rows");
  guoLive.replaceChildren();
  const guoSessions = guoIsComputing ? ["30天拿权威证书：高薪+升职【AI+Python+数据分析】", "人工智能模型与应用"] : ["专四备考攻略（12月3日开课）", "从0开启 AI 漫剧全流程", "专八备考攻略（12月3日开课）"];
  guoSessions.forEach((guoSession,guoIndex) => {
    const guoRow = guoMake("div","live_row");
    const guoCopy = guoMake("div","live_copy");
    const guoDate = guoMake("small");
    guoDate.append(guoMake("i","","未开始"), guoIndex === 0 ? " 12月03日 19:00–20:00" : " 12月03日 19:30–21:30");
    guoCopy.append(guoDate,guoMake("b","",guoSession),guoMake("small","",guoIsComputing ? "计算机公开课" : "有道专四备考"));
    const guoReserve = guoMake("button","reserve","预约");

    guoRow.append(guoPortrait(guoIndex),guoCopy,guoReserve);
    guoLive.append(guoRow);
  });
  guoHomeFeed(guoCourses);
}

function guoList(guoCourses, guoCategoryNames = guoCategories) {
  const guoUrl = new URL(location.href);
  const guoKeyword = (guoUrl.searchParams.get("q") || "").trim();
  let guoCategory = guoUrl.searchParams.get("category") || (guoKeyword ? "全部" : guoCategories[1]);
  const guoAvailable = [...new Set([...guoCategoryNames, "全部"])];
  if (!guoAvailable.includes(guoCategory)) guoCategory = "全部";
  function guoDraw() {
    const guoMatches = guoCourses.filter((guoCourse) =>
      (guoCategory === "全部" || guoCourse.category === guoCategory) &&
      [guoCourse.title, guoCourse.school, guoCourse.category].join(" ").toLowerCase().includes(guoKeyword.toLowerCase()));
    guoById("course_list").replaceChildren(...guoMatches.map(guoCourseRow));
    const guoStatus = guoById("list_status");
    guoStatus.hidden = !guoKeyword && guoMatches.length > 0;
    guoStatus.textContent = guoMatches.length ? "“" + guoKeyword + "” · " + guoMatches.length + " 门课程" : "未找到符合条件的课程。";
    document.querySelectorAll("[data-category]").forEach((guoButton) => guoButton.setAttribute("aria-pressed", String(guoButton.dataset.category === guoCategory)));
  }
  for (const guoContainer of [guoById("filters"),guoById("filter_all")]) {
    for (const guoName of guoAvailable) {
      const guoButton = guoMake("button","filter",guoName);
      guoButton.dataset.category = guoName;
      guoButton.onclick = () => {
        guoCategory = guoName;
        guoUrl.searchParams.set("category",guoName);
        history.replaceState(null,"",guoUrl);
        guoById("filter_all").hidden = true;
        guoById("filter_toggle").setAttribute("aria-expanded","false");
        guoDraw();
      };
      guoContainer.append(guoButton);
    }
  }
  guoById("filter_toggle").onclick = () => {
    const guoPanel = guoById("filter_all");
    guoPanel.hidden = !guoPanel.hidden;
    guoById("filter_toggle").setAttribute("aria-expanded",String(!guoPanel.hidden));
  };
  guoDraw();
}

function guoDetail(guoCourses) {
  const guoId = new URLSearchParams(location.search).get("id");
  const guoCourse = guoCourses.find((guoItem) => String(guoItem.id) === guoId);
  if (!guoCourse) {
    guoById("detail_status").textContent = "找不到该课程，请返回类目详情重新选择。";
    return;
  }
  const guoFirst = guoCourse.id === 1;
  document.title = guoCourse.title + " · 中国大学MOOC";
  const guoFields = {
    cover_title: guoFirst && guoCourse.title === "大学计算机" ? "大学计算机\n——面向人工智能通识教育" : guoCourse.title,
    cover_school: guoCourse.school, course_name: guoCourse.title,
    teacher: guoCourse.school + (guoFirst ? " 陈宇峰等" : ""),
    count: guoCourse.learners + "人参加", term_number: guoFirst ? "第23次开课" : "本期开课",
    dates: guoFirst ? "2026–09–21 至 2027–01–10" : "本学期课程",
    progress: "进行至第" + guoCourse.week + "周" + (guoFirst ? "，共16周" : ""),
    description: guoCourse.summary, goal: !guoCourse.chapters.length ? "课程大纲待发布" : "理解" + guoCourse.chapters.slice(0,2).join("、") + "等核心内容，并能在学习任务中应用。",
    review_tab: "评价(" + guoCourse.ratingCount + ")"
  };
  for (const [guoKey,guoValue] of Object.entries(guoFields)) guoById(guoKey).textContent = guoValue;
  guoById("detail_cover").style.backgroundImage = "url(images/" + guoCourse.cover + ")";
  if (!guoCourse.chapters.length) guoById("chapters").textContent = "暂无章节";
  guoCourse.chapters.forEach((guoTitle,guoIndex) => {
    const guoChapter = guoMake("details");
    guoChapter.open = guoIndex === 0;
    guoChapter.append(guoMake("summary","",String(guoIndex+1).padStart(2,"0") + "　" + guoTitle));
    const guoLessons = guoFirst && guoIndex === 0 ? ["课程介绍","1.0 本章导学","1.1 基于计算机的问题求解方法","1.2 问题描述与抽象","1.3 计算学科的知识领域"] : ["本章导学","核心概念与应用","单元练习"];
    for (const guoLesson of guoLessons) guoChapter.append(guoMake("p","",guoLesson));
    guoById("chapters").append(guoChapter);
  });
  const guoGraph = guoById("graph_content");
  const guoDiagram = guoMake("div","diagram");
  guoDiagram.append(guoMake("b","graph_root",guoCourse.title));
  guoCourse.chapters.forEach((guoTopic, guoIndex) => {
    const guoAngle = 2 * Math.PI * guoIndex / guoCourse.chapters.length;
    const guoNode = guoMake("button","graph_node",guoTopic);
    guoNode.style.left = (50 + 35 * Math.cos(guoAngle)) + "%";
    guoNode.style.top = (50 + 35 * Math.sin(guoAngle)) + "%";
    guoNode.onclick = () => {
      const guoTarget = guoById("chapters").children[guoIndex];
      guoTarget.open = true;
      guoTarget.scrollIntoView({block:"center"});
      guoTarget.querySelector("summary").focus({preventScroll:true});
    };
    guoDiagram.append(guoNode);
  });
  guoGraph.append(guoDiagram);
  guoCourseReviews(guoCourse);
  guoById("detail_status").hidden = true;
  guoById("article").hidden = false;
  guoById("join").hidden = false;
  guoEnableEnrollment(guoCourse.id);
  if (["#guo_reviews", "#guo_outline"].includes(location.hash)) document.querySelector(location.hash).scrollIntoView();
  guoById("share").onclick = () => navigator.clipboard?.writeText(location.href).catch(() => {});
  const guoTabs = [...document.querySelectorAll(".guo_tabs a")];
  function guoSelect(guoTab) {
    for (const guoLink of guoTabs) {
      if (guoLink === guoTab) guoLink.setAttribute("aria-current","location");
      else guoLink.removeAttribute("aria-current");
    }
  }
  function guoSyncScroll() {
    const guoThreshold = document.querySelector(".guo_tabs").getBoundingClientRect().height + document.querySelector(".guo_detail_head").getBoundingClientRect().bottom + 15;
    let guoActive = guoTabs[0];
    for (const guoLink of guoTabs) {
      if (document.querySelector(guoLink.hash).getBoundingClientRect().top <= guoThreshold) guoActive = guoLink;
    }
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) guoActive = guoTabs.at(-1);
    guoSelect(guoActive);
    guoById("sticky_name").textContent = window.scrollY > 220 ? guoCourse.title : "";
  }
  window.addEventListener("scroll",guoSyncScroll,{passive:true});
  guoSyncScroll();
}

async function guoStart() {
  try {
    if (["profile", "learning", "detail"].includes(guoPage)) await guoRestore();
    if (guoPage === "profile") {
      guoExtraPage([]);
      return;
    }
    const guoCourses = await guoLoadCourses();
    if (guoPage === "home") {
      guoCarousel();
      guoHome(guoCourses);
      window.addEventListener("hashchange", () => { guoHome(guoCourses); window.scrollTo(0,0); });
    } else if (guoPage === "list") {
      let guoNames = guoCategories;
      if (guoSupabaseUrl) {
        const guoRows = await guoReadApi("guo_categories");
        const guoNamesFromApi = guoRows.map(guoRow => guoRow.name);
        guoNames = [...new Set([...guoCategories.filter(guoName => guoNamesFromApi.includes(guoName)), ...guoNamesFromApi])];
      }
      guoList(guoCourses, guoNames);
    }
    else if (guoPage === "detail") guoDetail(guoCourses);
    else guoExtraPage(guoCourses);
  } catch (guoError) {
    const guoStatus = guoById("detail_status") || guoById("list_status") || guoMake("p");
    guoStatus.textContent = "课程加载失败。" + guoError.message;
    guoStatus.hidden = false;
    if (!guoStatus.isConnected) document.querySelector("main").prepend(guoStatus);
    console.error(guoError);
  }
}
guoStart();

