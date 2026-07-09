/* =========================================================
   СРАВНЕНИЕ ЗАСТРОЙЩИКОВ
   ========================================================= */
(function () {
  "use strict";
  const { $, $$, fmtPrice, fmtNum } = window.NAV;

  document.addEventListener("DOMContentLoaded", () => {
    const picker = $("#comparePicker");
    if (!picker) return;

    picker.innerHTML = DEVELOPERS.map(d => `
      <button type="button" class="chip-toggle js-pick-chip" data-id="${d.id}">${d.name}</button>
    `).join("");

    let selected = window.NAV.getCompareList().filter(id => getDeveloperById(id));
    if (selected.length < 2) {
      selected = DEVELOPERS.slice(0, 2).map(d => d.id);
    }
    selected = selected.slice(0, 4);

    function syncChips() {
      $$(".js-pick-chip", picker).forEach(chip => {
        chip.classList.toggle("active", selected.includes(chip.dataset.id));
      });
    }

    picker.addEventListener("click", (e) => {
      const chip = e.target.closest(".js-pick-chip");
      if (!chip) return;
      const id = chip.dataset.id;
      if (selected.includes(id)) {
        selected = selected.filter(s => s !== id);
      } else {
        if (selected.length >= 4) {
          showToast("Можно сравнить максимум 4 застройщика одновременно.", "warning");
          return;
        }
        selected.push(id);
      }
      window.NAV.setCompareList(selected);
      syncChips();
      renderTable();
    });

    const rows = [
      { label: "Год основания", get: d => d.founded || d.foundedNote || "Нет данных" },
      { label: "Класс жилья", get: d => d.class },
      { label: "Районы строительства", get: d => d.districts.join(", ") },
      { label: "Домов сдано", get: d => fmtNum(d.stats.built) },
      { label: "Строится сейчас", get: d => fmtNum(d.stats.building) },
      { label: "Актуальных ЖК", get: d => d.currentProjects.length },
      { label: "Минимальная цена", get: d => d.priceMin ? fmtPrice(d.priceMin) : "Нет данных" },
      { label: "Рассрочка", get: d => d.installment },
      { label: "Ипотека", get: d => d.mortgage },
      { label: "Рейтинг отзывов", get: d => d.rating ? `★ ${d.rating.toFixed(1)}` : "Нет данных" },
      { label: "Официальный сайт", get: d => `<a href="${d.website}" target="_blank" rel="noopener">${d.website.replace('https://','')}</a>` }
    ];

    function renderTable() {
      const wrap = $("#compareTableWrap");
      if (selected.length === 0) {
        wrap.innerHTML = `<p class="text-muted-soft text-center py-5">Выберите хотя бы одного застройщика выше, чтобы начать сравнение.</p>`;
        return;
      }
      const devs = selected.map(getDeveloperById);
      let html = `<div class="table-analytics"><table class="table compare-table mb-0"><thead><tr><th>Параметр</th>`;
      devs.forEach(d => html += `<th class="dev-col">${d.name}</th>`);
      html += `</tr></thead><tbody>`;
      rows.forEach(row => {
        html += `<tr><td>${row.label}</td>`;
        devs.forEach(d => html += `<td>${row.get(d)}</td>`);
        html += `</tr>`;
      });
      html += `</tbody></table></div>`;
      html += `<div class="d-flex flex-wrap gap-2 mt-3">`;
      devs.forEach(d => html += `<a href="developer-${d.id}.html" class="btn btn-outline-accent btn-sm-pill">Профиль «${d.name}» →</a>`);
      html += `</div>`;
      wrap.innerHTML = html;
    }

    syncChips();
    renderTable();

    $("#clearCompare")?.addEventListener("click", () => {
      selected = [];
      window.NAV.setCompareList(selected);
      syncChips();
      renderTable();
    });
  });
})();
