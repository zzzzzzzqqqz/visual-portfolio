const viewer = document.getElementById("viewer");
const filmViewer = document.getElementById("film-viewer");

function connectDialog(dialog, closeButton) {
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

if (viewer) {
  const fullImage = document.getElementById("full-image");
  const fullCaption = document.getElementById("full-caption");

  for (const button of document.querySelectorAll(".frame-open")) {
    const image = button.querySelector("img");
    const caption = button.dataset.caption || image.alt;
    button.setAttribute("aria-label", "放大 " + caption);
    button.addEventListener("click", () => {
      fullImage.src = image.currentSrc || image.src;
      fullImage.alt = image.alt;
      fullCaption.textContent = caption;
      viewer.showModal();
    });
  }

  connectDialog(viewer, document.getElementById("close-viewer"));
}

if (filmViewer) {
  const filmPlayer = document.getElementById("film-player");
  const videoLink = document.getElementById("sde-play");

  videoLink.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    filmPlayer.src = "https://player.bilibili.com/player.html?bvid=BV1wonwz1ExP&cid=32554615270&p=2&autoplay=0";
    filmViewer.showModal();
  });

  connectDialog(filmViewer, document.getElementById("close-film"));
  filmViewer.addEventListener("close", () => filmPlayer.removeAttribute("src"));
}

document.documentElement.classList.add("js");

const rail = document.querySelector(".rail");
const menu = rail.querySelector(".menu-toggle");

function setMenuOpen(open) {
  rail.classList.toggle("menu-open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenuOpen(!rail.classList.contains("menu-open")));
rail.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && rail.classList.contains("menu-open")) {
    setMenuOpen(false);
    menu.focus();
  }
});

const chapterLinks = [...document.querySelectorAll(".case-directory a")];
const chapters = chapterLinks.map(link => document.getElementById(link.hash.slice(1)));

if (chapterLinks.length) {
  function updateChapter() {
    const offset = window.matchMedia("(max-width: 860px)").matches ? 90 : 72;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const atEnd = maxScroll > 0 && maxScroll - window.scrollY <= 2;
    const current = atEnd
      ? chapters.length - 1
      : chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= offset);
    chapterLinks.forEach((link, index) => {
      if (index === Math.max(0, current)) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  for (const link of chapterLinks) {
    link.addEventListener("click", () => setMenuOpen(false));
  }
  let scheduled = false;
  window.addEventListener("scroll", () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      updateChapter();
      scheduled = false;
    });
  }, { passive: true });
  window.addEventListener("resize", updateChapter);
  window.addEventListener("load", updateChapter, { once: true });
  updateChapter();
}
