// Priority: explicit URL, manual preference, then the browser's primary language.
const languagePreferenceKey = "homepage-language";
const urlLanguage = new URLSearchParams(window.location.search).get("lang");
let savedLanguage = null;
try {
  savedLanguage = window.localStorage.getItem(languagePreferenceKey);
} catch {
  // The site also works when storage is blocked or opened as a local file.
}
const supportedLanguage = (value) => value === "ja" || value === "en";
const browserLanguage = navigator.languages?.[0] || navigator.language || "en";
const language = supportedLanguage(urlLanguage) ? urlLanguage
  : supportedLanguage(savedLanguage) ? savedLanguage
  : /^ja(?:-|$)/i.test(browserLanguage) ? "ja" : "en";
const isJapanese = language === "ja";
document.documentElement.lang = language;
const siteTitle = "Keisuke Kawahara | 川原 啓輔";
document.title = siteTitle;
document.querySelectorAll("[data-en][data-ja]").forEach((element) => {
  element.textContent = element.dataset[language];
});
document.querySelectorAll("[data-alt-ja]").forEach((image) => {
  if (isJapanese) image.alt = image.dataset.altJa;
});

document.querySelectorAll("a[data-href-en][data-href-ja]").forEach((link) => {
  link.href = isJapanese ? link.dataset.hrefJa : link.dataset.hrefEn;
});

document.querySelectorAll("[data-keep-language]").forEach((link) => {
  const url = new URL(link.getAttribute("href"), window.location.href);
  url.searchParams.set("lang", language);
  link.href = url.href;
});
document.querySelectorAll("[data-language]").forEach((link) => {
  if (link.dataset.language === language) link.setAttribute("aria-current", "true");
  else link.removeAttribute("aria-current");
  // Keep the reader at the same section when changing language.
  link.addEventListener("click", () => {
    try {
      window.localStorage.setItem(languagePreferenceKey, link.dataset.language);
    } catch {
      // URL-based switching still works without persistent storage.
    }
    link.href = `?lang=${link.dataset.language}${window.location.hash}`;
  });
});
document.querySelectorAll(".conference-label").forEach((label) => {
  label.textContent = isJapanese ? "関連発表：" : "Related presentation:";
});
document.querySelectorAll(".award-link").forEach((button) => {
  button.textContent = isJapanese ? button.dataset.titleJa : button.dataset.title;
  const trophy = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  trophy.setAttribute("class", "award-icon");
  trophy.setAttribute("viewBox", "0 0 24 24");
  trophy.setAttribute("aria-hidden", "true");
  trophy.setAttribute("focusable", "false");
  const silhouette = document.createElementNS("http://www.w3.org/2000/svg", "path");
  silhouette.setAttribute("fill-rule", "evenodd");
  silhouette.setAttribute("d", "M6 2h12v2h4v4a5 5 0 0 1-5 5h-.53A6 6 0 0 1 13 14.92V18h3v2h2v2H6v-2h2v-2h3v-3.08A6 6 0 0 1 7.53 13H7a5 5 0 0 1-5-5V4h4V2ZM4 6v2a3 3 0 0 0 2.35 2.93A6 6 0 0 1 6 9V6H4Zm14 0v3c0 .68-.12 1.33-.35 1.93A3 3 0 0 0 20 8V6h-2Z");
  trophy.append(silhouette);
  button.prepend(trophy);
});
// Paper titles and citation metadata remain in their original language.
document.querySelectorAll(".research-body h3, .research-citation").forEach((element) => {
  element.lang = "en";
});

// Keep short Japanese technical terms intact, without prescribing line breaks.
if (isJapanese) {
  const terms = /(大容量光トランシーバ|波形サンプリング|DA\/AD変換|電子回路|光電協調設計基盤|シリコンフォトニクス)/;
  document.querySelectorAll(".topic-content h3, .topic-detail h1").forEach((element) => {
    const parts = element.textContent.split(terms);
    element.replaceChildren(...parts.map((part, index) => {
      if (index % 2 === 0) return part;
      const term = document.createElement("span");
      term.className = "technical-term";
      term.textContent = part;
      return term;
    }));
  });
}

const topicHeading = document.querySelector(".topic-detail h1");
if (topicHeading) document.title = `${topicHeading.textContent} | ${isJapanese ? "川原 啓輔" : "Keisuke Kawahara"}`;
const description = document.querySelector(".topic-detail-summary")?.textContent || (isJapanese
  ? "東京科学大学 工学院 電気電子系 助教 川原啓輔。電子・光集積回路を研究しています。"
  : "Keisuke Kawahara is an Assistant Professor at the Institute of Science Tokyo. His research interests include electronic and photonic integrated circuits.");
document.querySelector('meta[name="description"]').content = description;
document.querySelector('meta[property="og:description"]').content = description;
document.querySelector('meta[property="og:title"]').content = topicHeading?.textContent || siteTitle;
document.querySelector(".site-nav").setAttribute("aria-label", isJapanese ? "メインナビゲーション" : "Primary navigation");
document.querySelector(".language-switch").setAttribute("aria-label", isJapanese ? "表示言語" : "Language");
document.querySelectorAll('[aria-label="External profiles"]').forEach((element) => {
  element.setAttribute("aria-label", isJapanese ? "外部プロフィール" : "External profiles");
});
const dialogClose = document.querySelector(".dialog-close");
if (dialogClose) {
  dialogClose.textContent = isJapanese ? "閉じる ×" : "close ×";
  dialogClose.setAttribute("aria-label", isJapanese ? "賞状を閉じる" : "Close certificate");
}

// Account for wrapping navigation, language changes, and font loading.
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const mobileMenu = window.matchMedia("(max-width: 720px)");
const setMenuOpen = (open, returnFocus = false) => {
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", isJapanese ? (open ? "メニューを閉じる" : "メニューを開く") : (open ? "Close menu" : "Open menu"));
  if (returnFocus) menuToggle.focus();
};
header.classList.add("menu-ready");
setMenuOpen(false);
menuToggle.addEventListener("click", () => setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true"));
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a") && mobileMenu.matches) setMenuOpen(false, true);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) setMenuOpen(false, true);
});
document.addEventListener("pointerdown", (event) => {
  if (!header.contains(event.target) && header.classList.contains("menu-open")) setMenuOpen(false, siteNav.contains(document.activeElement));
});
mobileMenu.addEventListener("change", () => setMenuOpen(false));

// Keep the complete, newest-first list readable without JavaScript.
const newsToggle = document.querySelector(".news-toggle");
if (newsToggle) {
  const items = document.querySelectorAll("#news-list > li");
  const showAll = isJapanese ? `すべて表示（全${items.length}件）` : `Show all ${items.length} news items`;
  const showLess = isJapanese ? "折りたたむ" : "Show less";
  const limit = () => mobileMenu.matches ? 5 : 10;
  let expanded = false;
  const updateNews = () => {
    const count = limit();
    newsToggle.hidden = items.length <= count;
    items.forEach((item, index) => { item.hidden = !expanded && index >= count; });
    newsToggle.textContent = expanded ? showLess : showAll;
    newsToggle.setAttribute("aria-expanded", String(expanded));
  };
  newsToggle.addEventListener("click", () => {
    expanded = !expanded;
    updateNews();
    if (expanded) {
      // Continue keyboard navigation at the first newly revealed item.
      const next = items[limit()];
      next.tabIndex = -1;
      next.focus({ preventScroll: true });
    } else {
      newsToggle.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  });
  mobileMenu.addEventListener("change", updateNews);
  updateNews();
}

const updateHeaderHeight = () => {
  document.documentElement.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
};
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(header);
// Re-align direct fragment links after fonts and images have settled.
window.addEventListener("load", () => {
  updateHeaderHeight();
  const target = document.getElementById(window.location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
});

const dialog = document.querySelector("#award-dialog");
let dialogImage = document.querySelector("#award-dialog-image");
const dialogStatus = document.querySelector("#award-dialog-status");
const dialogTitle = document.querySelector("#award-dialog-title");
const dialogYear = document.querySelector("#award-dialog-year");
let awardRequest = 0;
let preparedAward;

document.querySelectorAll(".award-link").forEach((button) => {
  // Warm just the selected certificate. Use the same request on click.
  const prepare = () => {
    const previous = preparedAward?.image;
    if (preparedAward?.button !== button || (previous.complete && !previous.naturalWidth)) {
      const image = document.createElement("img");
      image.src = button.dataset.image;
      preparedAward = { button, image };
    }
    return preparedAward.image;
  };
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") prepare();
  });
  button.addEventListener("pointerdown", prepare);
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) prepare();
  });

  button.addEventListener("click", async () => {
    const request = ++awardRequest;
    const title = isJapanese ? button.dataset.titleJa : button.dataset.title;
    const image = prepare();
    preparedAward = null;
    image.id = "award-dialog-image";
    image.hidden = true;
    image.alt = isJapanese ? `${title}の賞状` : `${title} certificate`;
    dialogImage.replaceWith(image);
    dialogImage = image;
    dialog.setAttribute("aria-busy", "true");
    dialogStatus.hidden = true;
    dialogStatus.textContent = "";
    dialogTitle.textContent = title;
    dialogYear.textContent = button.dataset.year;
    if (!dialog.open) dialog.showModal();
    try {
      await image.decode();
      if (request !== awardRequest || !dialog.open) return;
      image.hidden = false;
    } catch {
      if (request !== awardRequest || !dialog.open) return;
      dialogStatus.textContent = isJapanese ? "画像を読み込めませんでした。閉じて、もう一度お試しください。" : "The image could not be loaded. Please close and try again.";
      dialogStatus.hidden = false;
    }
    dialog.removeAttribute("aria-busy");
  });
});

dialog?.addEventListener("close", () => {
  if (dialog.open) return;
  ++awardRequest;
  dialog.removeAttribute("aria-busy");
  dialogImage.hidden = true;
  dialogStatus.hidden = true;
});

dialog?.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  const inside =
    event.clientX >= bounds.left &&
    event.clientX <= bounds.right &&
    event.clientY >= bounds.top &&
    event.clientY <= bounds.bottom;
  if (!inside) dialog.close();
});
