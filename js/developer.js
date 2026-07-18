/* =========================================================
   СТРАНИЦА ЗАСТРОЙЩИКА — рендер профиля по data-dev-id
   ========================================================= */
(function () {
  "use strict";
  const { $, fmtPrice, fmtNum } = window.NAV;

  document.addEventListener("DOMContentLoaded", () => {
    const root = $("#devProfileRoot");
    if (!root) return;
    const id = document.body.dataset.devId;
    const dev = getDeveloperById(id);
    if (!dev) {
      root.innerHTML = `<div class="section container"><p>Застройщик не найден.</p></div>`;
      return;
    }

    document.title = `${dev.name} — застройщик Ульяновска | Навигатор риелтора`;
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", `${dev.name}: год основания, жилые комплексы, цены, ипотека, плюсы и минусы. Профиль застройщика для риелторов Ульяновска.`);

    const favs = window.NAV.getFavorites();
    const isFav = favs.includes(dev.id);

    /* ---------- Hero ---------- */
    $("#devHero").innerHTML = `
      ${dev.coverImage ? `
      <div class="profile-hero-photo mb-4">
        <img src="${dev.coverImage}" alt="${dev.name} — фото жилого комплекса" loading="lazy"
             onerror="this.closest('.profile-hero-photo').classList.add('d-none')">
        ${dev.photoCredit ? `<a href="${dev.photoCredit.url}" target="_blank" rel="noopener" class="profile-photo-credit">${dev.photoCredit.label} ↗</a>` : ""}
      </div>` : ""}
      <div class="d-flex flex-wrap align-items-center gap-4">
        <div class="profile-logo">${dev.logo}</div>
        <div class="flex-grow-1">
          <span class="eyebrow">Профиль застройщика</span>
          <h1 class="mt-2 mb-2">${dev.name}</h1>
          <div class="d-flex flex-wrap gap-2">
            <span class="tag" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">${dev.class}</span>
            <span class="tag" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">Основана: ${dev.founded || dev.foundedNote || "н/д"}</span>
            ${dev.rating ? `<span class="rating-pill">★ ${dev.rating.toFixed(1)}</span>` : ""}
          </div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-accent js-fav-btn" style="border-color:rgba(255,255,255,.3);color:#fff" data-id="${dev.id}" aria-pressed="${isFav}">
            ${isFav ? "★ В избранном" : "☆ В избранное"}
          </button>
          <a href="${dev.website}" target="_blank" rel="noopener" class="btn btn-accent">Официальный сайт ↗</a>
        </div>
      </div>
      <p class="lead mt-4" style="color:rgba(255,255,255,.75);max-width:70ch">${dev.description}</p>
      ${dev.ratingNote ? `<p class="small" style="color:rgba(255,255,255,.5)">${dev.ratingNote}</p>` : ""}
    `;

    /* ---------- Stat blocks ---------- */
    const stats = [
      { num: fmtNum(dev.stats.built), lbl: "Домов сдано" },
      { num: fmtNum(dev.stats.building), lbl: "Строится сейчас" },
      { num: dev.currentProjects.length, lbl: "Актуальных ЖК" },
      { num: dev.priceMin ? fmtPrice(dev.priceMin) : "Нет данных", lbl: "Минимальная цена" }
    ];
    $("#devStats").innerHTML = stats.map(s => `
      <div class="col-6 col-md-3">
        <div class="stat-block">
          <span class="num">${s.num}</span>
          <span class="lbl">${s.lbl}</span>
        </div>
      </div>`).join("");
    if (dev.stats.note) {
      $("#devStatsNote").innerHTML = `<p class="notice-box mt-3 mb-0">${dev.stats.note}</p>`;
    }
    if (dev.priceMinNote) {
      $("#devPriceNote").innerHTML = `<p class="small text-muted-soft mt-2">${dev.priceMinNote}</p>`;
    }

    /* ---------- Projects ---------- */
    $("#devProjects").innerHTML = dev.currentProjects.map(p => `
      <div class="project-row">
        <div>
          <strong>${p.name}</strong>
          <div class="small text-muted-soft">${p.district}</div>
        </div>
        <div class="text-end">
          <span class="tag ${p.status === 'done' ? 'tag-success' : 'tag-accent'}">${p.status === 'done' ? 'Сдан' : 'Строится'}</span>
          <div class="small text-muted-soft mt-1">${p.deadline}</div>
        </div>
      </div>`).join("");

    /* ---------- Districts / tech / infra ---------- */
    $("#devDistricts").textContent = dev.districts.join(", ");
    $("#devTech").innerHTML = dev.tech.map(t => `<li>${t}</li>`).join("");
    $("#devInfra").textContent = dev.infrastructure;
    $("#devDeadlines").textContent = dev.deadlines;
    $("#devMortgage").textContent = dev.mortgage;
    $("#devInstallment").textContent = dev.installment;

    /* ---------- Pros / cons ---------- */
    $("#devPros").innerHTML = dev.pros.map(p => `<li>${p}</li>`).join("");
    $("#devCons").innerHTML = dev.cons.map(c => `<li>${c}</li>`).join("");

    /* ---------- Recommendation ---------- */
    $("#devRecommend").textContent = dev.recommendedFor;

    /* ---------- Sources ---------- */
    $("#devSources").innerHTML = dev.sources.map(s => `
      <a href="${s.url}" target="_blank" rel="noopener" class="source-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>
        ${s.label}
      </a>`).join("");

    /* ---------- Other developers ---------- */
    const others = DEVELOPERS.filter(d => d.id !== dev.id).slice(0, 3);
    $("#devOthers").innerHTML = others.map(d => window.NAV.buildDevCardHTML(d)).join("");
  });
})();
