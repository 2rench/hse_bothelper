/* Year recap stories. Loaded after app.js; reuses its api() helper. */
(() => {
    const overlay = document.getElementById("yearRecapOverlay");
    const openButton = document.getElementById("yearRecapButton");
    const closeButton = document.getElementById("yearRecapClose");
    const progress = document.getElementById("yearRecapProgress");
    const content = document.getElementById("yearRecapContent");
    if (!overlay || !openButton || !closeButton || !progress || !content) return;

    const GIFT_URL = "https://go.redav.online/df7f755fd41bb011?erid=2VfnxyWikRG&m=61&promocode=iviy64zw0m8f";
    const fallbackStats = { tomorrow: 21500, week: 14000, today: 16000 };
    let slides = [];
    let currentIndex = 0;
    let highestSeen = 0;
    let isOpen = false;

    function escape(value) {
        return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
    }
    function number(value, fallback) {
        const parsed = Number(value);
        const resolved = Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
        return new Intl.NumberFormat("ru-RU").format(resolved);
    }
    function buildSlides(data) {
        const firstName = escape(String(data.first_name || "Друг").trim());
        const counts = data.command_stats || {};
        return [
            { kicker: "HSE · YOUR YEAR", title: `${firstName},<br>это твой год`, description: "Собрали итоги с сентября. Нажми, чтобы увидеть их.", kind: "intro" },
            { kicker: "ЗАВТРА", number: `>${number(counts.tomorrow, fallbackStats.tomorrow)}`, description: "раз просмотрели расписание на завтра" },
            { kicker: "НАШЕ СООБЩЕСТВО", number: number(data.total_users, 2315), description: "зарегистрировано в боте. Это как 0,00003% человечества" },
            { kicker: "ТВОЁ МЕСТО В ИСТОРИИ", number: data.registration_number ? `№ ${number(data.registration_number, 1)}` : "—", description: "это — твой номер регистрации", compact: true },
            { kicker: "НЕДЕЛЯ", number: `>${number(counts.week, fallbackStats.week)}`, description: "раз смотрели расписание на неделю" },
            { kicker: "MINI APP", number: "1 000", description: "запросов за 15 минут было к мини-апп" },
            { kicker: "МЫ РАБОТАЕМ", number: "165 000", description: "минут непрерывно работаем с 1 сентября. Это примерно 0,31 светового года.", compact: true },
            { kicker: "СКОРОСТЬ", number: "12 мс", description: "за такое время отдаём ответ с сервера. В 20 раз быстрее реакции человека", compact: true },
            { kicker: "СЕГОДНЯ", number: `>${number(counts.today, fallbackStats.today)}`, description: "раз смотрели расписание на сегодня" },
            { kicker: "ГРУППА ГОДА", number: "?", description: "Эту статистику мы пока не собирали по группам. Не будем придумывать победителя задним числом.", note: "В следующем сезоне сможем точно определить самую активную группу." },
            { kicker: "ТВОЙ ПОДАРОК", title: "35 дней подписки ИВИ", description: "Если сейчас подписки нет — бесплатно ✌️", note: "Забирай подарок по кнопке ниже.", kind: "gift" },
        ];
    }
    function renderProgress() {
        progress.innerHTML = slides.map((_, index) => `<div class="year-recap-progress-segment ${index <= highestSeen ? "seen" : ""}"><span></span></div>`).join("");
    }
    function renderSlide() {
        const slide = slides[currentIndex];
        if (!slide) return;
        overlay.classList.toggle("is-last", currentIndex === slides.length - 1);
        content.innerHTML = `<section class="year-recap-slide" data-kind="${escape(slide.kind || "metric")}">
            <div class="year-recap-kicker">${escape(slide.kicker || "HSE · ИТОГИ ГОДА")}</div>
            ${slide.title ? `<div class="year-recap-title">${slide.title}</div>` : ""}
            ${slide.number ? `<div class="year-recap-number ${slide.compact ? "compact" : ""}">${escape(slide.number)}</div>` : ""}
            <p class="year-recap-description">${escape(slide.description || "")}</p>
            ${slide.note ? `<p class="year-recap-note">${escape(slide.note)}</p>` : ""}
            ${slide.kind === "gift" ? `<a class="year-recap-gift-button" href="${GIFT_URL}" target="_blank" rel="noopener noreferrer">Получить подарок <span aria-hidden="true">↗</span></a>` : ""}
        </section>`;
        renderProgress();
    }
    function goTo(index) {
        if (index < 0 || index >= slides.length) { if (index >= slides.length) close(); return; }
        currentIndex = index;
        highestSeen = Math.max(highestSeen, currentIndex);
        renderSlide();
        try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light"); } catch (_) {}
    }
    function next() { goTo(currentIndex + 1); }
    function previous() { goTo(currentIndex - 1); }
    async function open() {
        if (isOpen) return;
        isOpen = true; currentIndex = 0; highestSeen = 0;
        overlay.hidden = false; document.body.style.overflow = "hidden";
        content.innerHTML = '<div class="year-recap-error">Собираем твои итоги…</div>';
        try {
            const data = await api("/api/year-recap");
            slides = buildSlides(data); renderSlide();
            try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium"); } catch (_) {}
        } catch (error) {
            content.innerHTML = `<div class="year-recap-error">Не удалось загрузить итоги.<br><br>${escape(error.message || "Попробуй ещё раз позже.")}</div>`;
        }
    }
    function close() { overlay.hidden = true; document.body.style.overflow = ""; isOpen = false; }

    openButton.addEventListener("click", open);
    closeButton.addEventListener("click", close);
    overlay.addEventListener("click", event => {
        if (event.target.closest("a, button") || !slides.length) return;
        if (event.clientX < window.innerWidth / 2) previous(); else next();
    });
    document.addEventListener("keydown", event => {
        if (!isOpen) return;
        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft") previous();
        if (event.key === "ArrowRight") next();
    });
})();