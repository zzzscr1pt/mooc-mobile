// 郭金瑞 | 24001011125 | 2026-12-10
"use strict";

function guoPortrait(guoIndex) {
  const guoImage = guoMake("img", "avatar");
  guoImage.src = "images/portrait-" + guoIndex % 4 + ".webp";
  guoImage.alt = "";
  return guoImage;
}

function guoCarousel() {
  document.querySelectorAll(".guo_slides, .guo_highlights, #guo_home_courses").forEach(guoDragRail);
  const guoTrack = document.querySelector(".guo_slides");
  const guoDots = [...document.querySelectorAll(".guo_dots button")];
  let guoIndex = 0;
  let guoTimer;
  const guoMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function guoShow(guoNext) {
    guoTrack.scrollTo({left: guoTrack.clientWidth * guoNext, behavior: guoMotion.matches ? "instant" : "smooth"});
  }
  function guoResume() {
    clearInterval(guoTimer);
    if (!guoMotion.matches) guoTimer = setInterval(() => {
      if (!document.hidden && guoTrack.clientWidth) guoShow((guoIndex + 1) % guoDots.length);
    }, 4500);
  }
  guoTrack.onscroll = () => {
    if (!guoTrack.clientWidth) return;
    guoIndex = Math.round(guoTrack.scrollLeft / guoTrack.clientWidth);
    guoDots.forEach((guoDot, guoI) => guoDot.setAttribute("aria-current", String(guoIndex === guoI)));
  };
  guoDots[0].setAttribute("aria-current", "true");
  guoDots.forEach((guoDot, guoI) => { guoDot.onclick = () => guoShow(guoI); });
  const guoPanel = guoTrack.parentElement;
  for (const guoEvent of ["pointerenter", "pointerdown", "focusin"]) guoPanel.addEventListener(guoEvent, () => clearInterval(guoTimer));
  for (const guoEvent of ["pointerleave", "pointerup", "pointercancel", "focusout"]) guoPanel.addEventListener(guoEvent, guoResume);
  guoMotion.addEventListener("change", guoResume);
  guoResume();
}

const guoReaders = ["陈海萍825", "一肖而过", "朱泠", "山间拾光"];

function guoHomeFeed(guoCourses) {
  const guoOrder = [10,12,11,13,2,9];
  const guoCards = guoOrder.map(guoId => guoCourses.find(guoItem => guoItem.id === guoId)).filter(Boolean).map(guoCourse => {
    const guoId = guoCourse.id;
    const guoCard = guoMake("a","hot_card");
    guoCard.href = "detail.html?id=" + guoId;
    const guoCover = guoMake("div","hot_cover");
    guoCover.style.backgroundImage = "url(images/" + guoCourse.cover + ")";
    guoCover.append(guoMake("b","",guoCourse.title),guoMake("small","","认证学习"));
    guoCard.append(guoCover,guoMake("strong","",guoCourse.title),guoMake("small","",guoCourse.school),
      guoMake("span","", "♙ " + (guoCourse.learners >= 10000 ? (guoCourse.learners/10000)+"万" : guoCourse.learners)));
    return guoCard;
  });
  guoById("home_courses").replaceChildren(...guoCards);
  const guoFeatured = [1, 2, 7, 9].map(guoId => guoCourses.find(guoItem => guoItem.id === guoId)).filter(guoCourse => guoCourse?.reviews.length).map((guoCourse, guoIndex) => {
    const guoId = guoCourse.id;
    const guoCard = guoMake("a","quote");
    guoCard.href = "detail.html?id=" + guoId + "#guo_reviews";
    const guoAuthor = guoMake("header");
    guoAuthor.append(guoPortrait(guoIndex), guoReaders[guoIndex]);
    guoCard.append(guoAuthor,guoMake("p","",guoCourse.reviews[0]),guoMake("small","","来自《" + guoCourse.title + "》"));
    return guoCard;
  });
  guoById("highlights").replaceChildren(...guoFeatured);
}

function guoCourseReviews(guoCourse) {
  if (!guoCourse.reviews.length) guoById("ratings").textContent = "暂无评价";
  const guoTopic = guoCourse.chapters[0] || guoCourse.title;
  const guoQuestions = guoById("questions");
  guoQuestions.append(guoMake("p","","Q1：学习这门课程需要哪些基础？"),
    guoMake("p","","A1：课程从「" + guoTopic + "」讲起，每周配有案例和练习。建议先看老师的演示，记下操作步骤，再独立完成单元任务。遇到不熟悉的内容，可以结合课程目录回看相应章节。"),
    guoMake("p","","Q2：怎样安排每周的学习？"),
    guoMake("p","","A2：每周留出两次学习时间，一次听课，一次实践。完成「" + (guoCourse.chapters[1] || guoTopic) + "」后，可以用自己的例子检验学习效果。"));
  const guoMore = guoById("expand");
  guoMore.onclick = () => {
    const guoOpen = guoQuestions.classList.toggle("guo_expanded");
    guoMore.replaceChildren(guoOpen ? "收起" : "更多", guoFontIcon("down"));
    guoMore.setAttribute("aria-expanded", String(guoOpen));
  };
  const guoRatings = guoById("ratings");
  const guoScore = guoMake("div","score",guoCourse.score + " ");
  guoScore.append(guoMake("span","","★★★★★"));
  const guoReviewFilter = guoMake("p", "review_filter", "全部评价");
  guoReviewFilter.append(guoFontIcon("down"));
  guoRatings.append(guoScore, guoReviewFilter);
  guoCourse.reviews.forEach((guoText, guoIndex) => {
    const guoRow = guoMake("article","review_row");
    const guoBody = guoMake("div","review_body");
    const guoAuthor = guoMake("header","",guoReaders[guoIndex]);
    const guoLikes = guoMake("small", "likes", String([170,6,6,5][guoIndex]));
    guoLikes.prepend(guoFontIcon("like"));
    guoAuthor.append(guoMake("time","",["04-26","07-03","11-23","01-03"][guoIndex]), guoLikes);
    const guoMeta = guoMake("small","review_meta","★★★★★");
    guoMeta.append(guoMake("span","","第" + [7,10,9,7][guoIndex] + "次开课"));
    guoBody.append(guoAuthor,guoMeta,guoMake("p","",guoText));
    guoRow.append(guoPortrait(guoIndex),guoBody);
    guoRatings.append(guoRow);
  });
}
// 在桌面预览中允许用鼠标拖动横向列表。触摸设备使用浏览器原生滚动。
function guoDragRail(guoRail) {
  let guoOrigin;
  let guoDragged = false;
  guoRail.addEventListener("dragstart", guoEvent => guoEvent.preventDefault());
  guoRail.addEventListener("pointerdown", guoEvent => {
    if (guoEvent.pointerType !== "mouse" || guoEvent.button !== 0) return;
    guoOrigin = { x: guoEvent.clientX, offset: guoRail.scrollLeft };
    guoDragged = false;
  });
  guoRail.addEventListener("pointermove", guoEvent => {
    if (!guoOrigin || guoEvent.buttons !== 1) return;
    const guoShift = guoEvent.clientX - guoOrigin.x;
    if (Math.abs(guoShift) < 5 && !guoDragged) return;
    guoDragged = true;
    guoRail.setPointerCapture(guoEvent.pointerId);
    guoRail.style.scrollSnapType = "none";
    guoRail.scrollLeft = guoOrigin.offset - guoShift;
  });
  function guoRelease() {
    guoOrigin = null;
    guoRail.style.removeProperty("scroll-snap-type");
  }
  guoRail.addEventListener("pointerup", guoRelease);
  guoRail.addEventListener("pointercancel", guoRelease);
  guoRail.addEventListener("click", guoEvent => {
    if (guoDragged && guoEvent.detail) guoEvent.preventDefault();
    guoDragged = false;
  }, true);
}
