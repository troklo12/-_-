/* =========================================================
   НАВИГАТОР РИЕЛТОРА — общий скрипт сайта
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Утилиты ---------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const fmtPrice = (n) => {
    if (n === null || n === undefined) return "Нет официальных данных";
    return new Intl.NumberFormat("ru-RU").format(n) + " ₽";
  };
  const fmtNum = (n) => (n === null || n === undefined ? "—" : new Intl.NumberFormat("ru-RU").format(n));

  window.NAV = { $, $$, fmtPrice, fmtNum };

  /* ---------- Избранное (localStorage) ---------- */
  const FAV_KEY = "nrur_favorites";
  const getFavorites = () => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
    catch (e) { return []; }
  };
  const toggleFavorite = (id) => {
    let favs = getFavorites();
    if (favs.includes(id)) favs = favs.filter(f => f !== id);
    else favs.push(id);
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    return favs;
  };
  window.NAV.getFavorites = getFavorites;
  window.NAV.toggleFavorite = toggleFavorite;

  /* ---------- Последние фильтры (localStorage) ---------- */
  const FILTERS_KEY = "nrur_last_filters";
  window.NAV.saveFilters = (obj) => localStorage.setItem(FILTERS_KEY, JSON.stringify(obj));
  window.NAV.loadFilters = () => {
    try { return JSON.parse(localStorage.getItem(FILTERS_KEY)) || {}; }
    catch (e) { return {}; }
  };

  /* ---------- Шапка: поиск ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const navSearchForms = $$(".js-nav-search-form");
    navSearchForms.forEach(form => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = $("input", form).value.trim();
        window.location.href = "catalog.html" + (q ? ("?q=" + encodeURIComponent(q)) : "");
      });
    });

    // Активный пункт меню
    const path = window.location.pathname.split("/").pop() || "index.html";
    $$(".nav-links .nav-link").forEach(link => {
      const href = link.getAttribute("href");
      if (href === path) link.classList.add("active");
    });

    // Год в футере
    $$(".js-year").forEach(el => el.textContent = new Date().getFullYear());

    // Scroll-reveal
    const revealEls = $$(".reveal");
    if (revealEls.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(el => io.observe(el));
    } else {
      revealEls.forEach(el => el.classList.add("is-visible"));
    }

    // Мобильное меню: закрыть по клику на ссылку
    $$(".navbar-collapse .nav-link").forEach(link => {
      link.addEventListener("click", () => {
        const collapse = $(".navbar-collapse");
        if (collapse && collapse.classList.contains("show")) {
          bootstrap.Collapse.getOrCreateInstance(collapse).hide();
        }
      });
    });
  });

  /* ---------- Вспомогательная функция: карточка застройщика ---------- */
  window.NAV.buildDevCardHTML = function (dev) {
    const favs = getFavorites();
    const isFav = favs.includes(dev.id);
    const builtN = dev.stats.built || 0;
    const buildingN = dev.stats.building || 0;
    const total = builtN + buildingN;
    const pct = total ? Math.round((builtN / total) * 100) : 0;
    const circumference = 2 * Math.PI * 26;
    const offset = circumference - (pct / 100) * circumference;

    return `
    <div class="col-md-6 col-lg-4 dev-card-col" data-dev-id="${dev.id}" data-dev-name="${dev.name.toLowerCase()}"
         data-dev-district="${dev.districts.join("|")}" data-dev-founded="${dev.founded || 0}"
         data-dev-priceMin="${dev.priceMin || 0}">
      <div class="card-surface dev-card reveal">
        ${dev.coverImage ? `
        <div class="dev-card-photo">
          <img src="${dev.coverImage}" alt="${dev.name} — фото жилого комплекса" loading="lazy"
               onerror="this.closest('.dev-card-photo').classList.add('d-none')">
          <span class="dev-logo dev-logo-onphoto">${dev.logo}</span>
        </div>` : ""}
        <div class="dev-top" ${dev.coverImage ? 'style="margin-top:0"' : ""}>
          ${dev.coverImage ? "" : `<div class="dev-logo">${dev.logo}</div>`}
          <div class="flex-grow-1">
            <h3><a href="developer-${dev.id}.html" class="text-reset">${dev.name}</a></h3>
            <span class="dev-class-tag">${dev.class}</span>
          </div>
          <button class="btn btn-ghost btn-sm-pill js-fav-btn" data-id="${dev.id}" aria-pressed="${isFav}" title="В избранное">
            ${isFav ? "★" : "☆"}
          </button>
        </div>
        <p class="desc">${dev.description.slice(0, 118)}${dev.description.length > 118 ? "…" : ""}</p>
        <div class="d-flex align-items-center justify-content-between">
          <div class="dev-mini-stats">
            <div>Основана<strong>${dev.founded || "—"}</strong></div>
            <div>Сдано<strong>${fmtNum(dev.stats.built)}</strong></div>
            <div>Строится<strong>${fmtNum(dev.stats.building)}</strong></div>
          </div>
          <div class="ring-wrap" title="Доля сданных объектов от общего числа проектов">
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle class="ring-bg" cx="32" cy="32" r="26"></circle>
              <circle class="ring-fg" cx="32" cy="32" r="26" stroke-dasharray="${circumference}" stroke-dashoffset="${total ? offset : circumference}"></circle>
            </svg>
            <div class="ring-label">${total ? pct + "%" : "н/д"}</div>
          </div>
        </div>
        <div class="d-flex gap-2 mt-3">
          <a href="developer-${dev.id}.html" class="btn btn-accent btn-sm-pill flex-grow-1">Профиль</a>
          <button class="btn btn-outline-accent btn-sm-pill js-compare-add" data-id="${dev.id}">В сравнение</button>
        </div>
      </div>
    </div>`;
  };

  /* ---------- Compare selection (localStorage, shared across pages) ---------- */
  const COMPARE_KEY = "nrur_compare_list";
  const getCompareList = () => {
    try { return JSON.parse(localStorage.getItem(COMPARE_KEY)) || []; }
    catch (e) { return []; }
  };
  const setCompareList = (list) => localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
  window.NAV.getCompareList = getCompareList;
  window.NAV.setCompareList = setCompareList;

  document.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".js-fav-btn");
    if (favBtn) {
      const id = favBtn.dataset.id;
      const favs = toggleFavorite(id);
      const isFav = favs.includes(id);
      favBtn.textContent = isFav ? "★" : "☆";
      favBtn.setAttribute("aria-pressed", isFav);
    }
    const cmpBtn = e.target.closest(".js-compare-add");
    if (cmpBtn) {
      const id = cmpBtn.dataset.id;
      let list = getCompareList();
      if (!list.includes(id)) {
        if (list.length >= 4) {
          showToast("Можно сравнить не более 4 застройщиков. Уберите один в разделе «Сравнение».", "warning");
        } else {
          list.push(id);
          setCompareList(list);
          cmpBtn.textContent = "Добавлено ✓";
          cmpBtn.disabled = true;
          showToast(`«${window.DEVELOPERS ? (getDeveloperById(id)?.name || id) : id}» добавлен к сравнению.`, "success");
        }
      }
    }
  });

  /* ---------- Toast helper (Bootstrap) ---------- */
  window.showToast = function (message, type) {
    type = type || "success";
    let container = $("#toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container position-fixed bottom-0 end-0 p-3";
      container.style.zIndex = 1080;
      document.body.appendChild(container);
    }
    const bg = type === "success" ? "text-bg-success" : type === "danger" ? "text-bg-danger" : "text-bg-warning";
    const el = document.createElement("div");
    el.className = `toast align-items-center ${bg} border-0`;
    el.setAttribute("role", "alert");
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    container.appendChild(el);
    const toast = new bootstrap.Toast(el, { delay: 3200 });
    toast.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  };
})();
