/* =========================================================
   КАТАЛОГ ЗАСТРОЙЩИКОВ — поиск, фильтрация, сортировка
   ========================================================= */
(function () {
  "use strict";
  const { $, $$ } = window.NAV;

  document.addEventListener("DOMContentLoaded", () => {
    const grid = $("#catalogGrid");
    if (!grid) return;

    // Заполняем фильтр районов
    const districtSelect = $("#filterDistrict");
    ALL_DISTRICTS.forEach(d => {
      const opt = document.createElement("option");
      opt.value = d; opt.textContent = d;
      districtSelect.appendChild(opt);
    });

    // Рендерим все карточки один раз
    grid.innerHTML = DEVELOPERS.map(d => window.NAV.buildDevCardHTML(d)).join("");
    $("#resultCount").textContent = DEVELOPERS.length;

    const searchInput = $("#catalogSearch");
    const sortSelect = $("#filterSort");
    const classChips = $$(".js-class-chip");

    // Из URL: ?q=
    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchInput.value = params.get("q");

    // Восстановить последние фильтры
    const saved = window.NAV.loadFilters();
    if (saved.district) districtSelect.value = saved.district;
    if (saved.sort) sortSelect.value = saved.sort;

    let activeClass = saved.classFilter || "all";
    classChips.forEach(chip => {
      chip.classList.toggle("active", chip.dataset.class === activeClass);
      chip.addEventListener("click", () => {
        activeClass = chip.dataset.class;
        classChips.forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        applyFilters();
      });
    });

    function applyFilters() {
      const q = searchInput.value.trim().toLowerCase();
      const district = districtSelect.value;
      const sort = sortSelect.value;

      let cards = $$(".dev-card-col", grid);
      let visibleCount = 0;

      cards.forEach(card => {
        const name = card.dataset.devName;
        const districts = card.dataset.devDistrict.split("|");
        let visible = true;

        if (q && !name.includes(q)) visible = false;
        if (district && district !== "all" && !districts.includes(district)) visible = false;
        if (activeClass !== "all") {
          const dev = getDeveloperById(card.dataset.devId);
          if (!dev.class.toLowerCase().includes(activeClass)) visible = false;
        }

        card.style.display = visible ? "" : "none";
        if (visible) visibleCount++;
      });

      // Сортировка (пересортировка видимых элементов)
      const sorted = cards.slice().sort((a, b) => {
        const devA = getDeveloperById(a.dataset.devId);
        const devB = getDeveloperById(b.dataset.devId);
        switch (sort) {
          case "founded-asc": return (devA.founded || 9999) - (devB.founded || 9999);
          case "founded-desc": return (devB.founded || 0) - (devA.founded || 0);
          case "price-asc": return (devA.priceMin || Infinity) - (devB.priceMin || Infinity);
          case "name-asc": return devA.name.localeCompare(devB.name, "ru");
          default: return 0;
        }
      });
      sorted.forEach(card => grid.appendChild(card));

      $("#resultCount").textContent = visibleCount;
      $("#emptyState").classList.toggle("d-none", visibleCount !== 0);

      window.NAV.saveFilters({ district, sort, classFilter: activeClass, q });
    }

    searchInput.addEventListener("input", applyFilters);
    districtSelect.addEventListener("change", applyFilters);
    sortSelect.addEventListener("change", applyFilters);
    $("#resetFilters").addEventListener("click", () => {
      searchInput.value = ""; districtSelect.value = "all"; sortSelect.value = "default";
      activeClass = "all";
      classChips.forEach(c => c.classList.toggle("active", c.dataset.class === "all"));
      applyFilters();
    });

    applyFilters();
  });
})();
