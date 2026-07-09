/* =========================================================
   ПОДБОР ЗАСТРОЙЩИКА ПО ПАРАМЕТРАМ КЛИЕНТА
   ========================================================= */
(function () {
  "use strict";
  const { $, $$, fmtPrice } = window.NAV;

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("#selectorForm");
    if (!form) return;

    const budgetRange = $("#budgetRange");
    const budgetOut = $("#budgetOut");
    budgetRange.addEventListener("input", () => {
      budgetOut.textContent = new Intl.NumberFormat("ru-RU").format(budgetRange.value) + " ₽";
    });
    budgetOut.textContent = new Intl.NumberFormat("ru-RU").format(budgetRange.value) + " ₽";

    // Заполняем select районов
    const districtSelect = $("#selDistrict");
    ALL_DISTRICTS.forEach(d => {
      const opt = document.createElement("option");
      opt.value = d; opt.textContent = d;
      districtSelect.appendChild(opt);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        showToast("Пожалуйста, заполните обязательные поля формы.", "danger");
        return;
      }

      const params = {
        budget: Number(budgetRange.value),
        district: districtSelect.value,
        rooms: $("#selRooms").value,
        area: Number($("#selArea").value) || null,
        deadline: $("#selDeadline").value,
        finishing: $("#selFinishing").checked,
        parking: $("#selParking").checked,
        mortgage: $("#selMortgage").checked,
        installment: $("#selInstallment").checked
      };

      window.NAV.saveFilters({ selector: params });

      const results = matchDevelopers(params);
      renderResults(results, params);

      const modalEl = $("#successModal");
      const modal = new bootstrap.Modal(modalEl);
      modal.show();

      $("#resultsSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    function matchDevelopers(p) {
      return DEVELOPERS.map(dev => {
        let score = 0, maxScore = 0;
        const reasons = [];

        // Бюджет (вес 30)
        maxScore += 30;
        if (dev.priceMin) {
          if (dev.priceMin <= p.budget) { score += 30; reasons.push("Минимальная цена укладывается в бюджет клиента"); }
          else if (dev.priceMin <= p.budget * 1.15) { score += 15; reasons.push("Минимальная цена немного выше бюджета, но близка"); }
          else reasons.push("Минимальная цена выше указанного бюджета");
        } else {
          score += 10; // нет данных — нейтрально
        }

        // Район (вес 25)
        maxScore += 25;
        if (p.district === "all" || !p.district) { score += 15; }
        else if (dev.districts.includes(p.district)) { score += 25; reasons.push("Есть проекты в нужном районе"); }
        else { reasons.push("Нет подтверждённых проектов в выбранном районе"); }

        // Ипотека (вес 15)
        maxScore += 15;
        if (p.mortgage) {
          if (dev.mortgage && !dev.mortgage.toLowerCase().includes("нет офиц")) { score += 15; reasons.push("Работает с ипотечными программами"); }
        } else { score += 15; }

        // Рассрочка (вес 15)
        maxScore += 15;
        if (p.installment) {
          if (dev.installment && !dev.installment.toLowerCase().includes("нет офиц")) { score += 15; reasons.push("Предоставляет рассрочку"); }
        } else { score += 15; }

        // Парковка (вес 10)
        maxScore += 10;
        if (p.parking) {
          const text = (dev.infrastructure + " " + dev.pros.join(" ")).toLowerCase();
          if (text.includes("паркинг") || text.includes("парков")) { score += 10; reasons.push("Есть данные о парковке/паркинге"); }
        } else { score += 10; }

        // Отделка (вес 5)
        maxScore += 5;
        if (p.finishing) {
          const text = (dev.infrastructure + " " + dev.description).toLowerCase();
          if (text.includes("отделк")) { score += 5; reasons.push("Возможна сдача с отделкой"); }
        } else { score += 5; }

        const pct = Math.round((score / maxScore) * 100);
        return { dev, pct, reasons };
      }).sort((a, b) => b.pct - a.pct);
    }

    function renderResults(results, p) {
      const wrap = $("#resultsGrid");
      const top = results.slice(0, 3);
      wrap.innerHTML = top.map((r, i) => `
        <div class="col-lg-4">
          <div class="card-surface match-card p-4 h-100 reveal is-visible">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <span class="tag tag-accent">Совпадение №${i + 1}</span>
              <span class="match-score">${r.pct}%</span>
            </div>
            <h3 class="h5">${r.dev.name}</h3>
            <p class="small text-muted-soft mb-2">${r.dev.class} · ${r.dev.districts.join(", ")}</p>
            <ul class="small mb-3" style="padding-left:1.1rem">
              ${r.reasons.slice(0, 3).map(reason => `<li>${reason}</li>`).join("") || "<li>Недостаточно данных для детального совпадения — уточните у застройщика</li>"}
            </ul>
            <a href="developer-${r.dev.id}.html" class="btn btn-accent btn-sm-pill w-100">Открыть профиль</a>
          </div>
        </div>
      `).join("");

      $("#resultsSection").classList.remove("d-none");
      $("#resultsSummary").textContent =
        `По параметрам клиента (бюджет до ${fmtPrice(p.budget)}${p.district !== "all" ? ", район: " + p.district : ""}) наиболее подходят:`;
    }
  });
})();
