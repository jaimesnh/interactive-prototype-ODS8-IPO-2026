document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const pathname = window.location.pathname.toLowerCase();
    const page = pathname.includes("actions.html")
        ? "actions"
        : pathname.includes("challenges.html")
            ? "challenges"
            : pathname.includes("profile.html")
                ? "profile"
                : "feed";

    const state = {
        locale: navigator.language && navigator.language.startsWith("es") ? "es" : "en",
        xpCurrent: 750,
        xpTotal: 1000,
        answer: null,
        bonusClaimed: false,
        quizIndex: parseInt(localStorage.getItem("quizIndex")) || 0,
        answeredByLocale: JSON.parse(localStorage.getItem("answeredByLocale") || "{}"),
        maxXpShown: false,
        level: 12,
        weeklyCompletedAt: localStorage.getItem("weeklyChallengeCompletedAt") || null,
        highContrast: localStorage.getItem("high-contrast") === "true",
        largeText: localStorage.getItem("large-text") === "true",
        subtitles: localStorage.getItem("subtitles") === "true",
        haptic: localStorage.getItem("haptic") === "true",
        spinnerTimeout: null,
        toastTimeout: null,
        searchTimeout: null,
    };

    const i18n = {
        es: {
            "header.title": "El conocimiento es poder",
            "header.subtitle": "Potenciando tu vida laboral",
            "search.placeholder": "Buscar derechos, guías o empleos...",
            "actionCenter.title": "Centro de Acción",
            "actionCenter.tools": "3 HERRAMIENTAS DISPONIBLES",
            "rights.title": "Tus Derechos",
            "rights.badge": "ESENCIAL",
            "rights.imageAlt": "Imagen simbólica sobre empoderamiento laboral para representar el acceso a derechos y recursos de protección.",
            "rights.description": "Conoce tus derechos. Accede a guías sobre salario mínimo, descansos y contratos.",
            "rights.cta": "Explorar Guías",
            "alert.title": "Guía contra la Explotación",
            "alert.description": "Identifica las señales. Aprende a detectar y denunciar abusos laborales de forma segura.",
            "alert.cta": "Obtener ayuda ahora",
            "alert.easyRead": "Leer versión en texto fácil",
            "jobs.title": "Bolsa de Empleo Segura",
            "jobs.viewAll": "Ver todo",
            "jobs.job1.title": "Barista",
            "jobs.job1.details": "Café Centro · Jornada completa",
            "jobs.job2.title": "Repartidor",
            "jobs.job2.details": "Local Express · Flexible",
            "jobs.verified": "VERIFICADO",
            "jobs.new": "NUEVO",
            "tip.text": "Consejo: Guarda siempre una copia de tu contrato firmado en un entorno externo seguro (ej. tu propio Google Drive o un disco cifrado), para proteger tu privacidad.",
            "nav.home": "Inicio",
            "nav.action": "Acción",
            "nav.challenges": "Retos",
            "nav.profile": "Perfil",
            "toast.help": "Redirigiendo a recursos de ayuda...",
            "toast.guides": "Abriendo guías de derechos...",
            "toast.easyRead": "Abriendo guía en lectura fácil y formato compatible con lector de pantalla...",
            "cuestionario.title": "Leyes laborales",
            "cuestionario.question": "¿Cuál es el máximo legal de horas semanales sin horas extra?",
            "cuestionario.swipe": "Desliza para la siguiente pregunta",
        },
        en: {
            "header.title": "Knowledge is Power",
            "header.subtitle": "Empowering your work life",
            "search.placeholder": "Search rights, guides, or jobs...",
            "actionCenter.title": "Action Center",
            "actionCenter.tools": "3 TOOLS AVAILABLE",
            "rights.title": "Your Rights",
            "rights.badge": "ESSENTIAL",
            "rights.imageAlt": "Symbolic image about labor empowerment representing access to rights and worker protection resources.",
            "rights.description": "Know your worth. Access guides on minimum wage, rest periods, and contract basics.",
            "rights.cta": "Explore Guides",
            "alert.title": "Anti-Exploitation Guide",
            "alert.description": "Spot the signs. Learn how to identify and safely report workplace abuse or safety violations.",
            "alert.cta": "Get Help Now",
            "alert.easyRead": "Read easy-text version",
            "jobs.title": "Safe Job Board",
            "jobs.viewAll": "View All",
            "jobs.job1.title": "Barista",
            "jobs.job1.details": "Downtown Cafe · Full-time",
            "jobs.job2.title": "Delivery Partner",
            "jobs.job2.details": "Local Express · Flexible",
            "jobs.verified": "VERIFIED",
            "jobs.new": "NEW",
            "tip.text": "Tip: Always keep a copy of your signed contract in a secure external environment (e.g. your own Google Drive or an encrypted disk), to protect your privacy.",
            "nav.home": "Home",
            "nav.action": "Action",
            "nav.challenges": "Challenges",
            "nav.profile": "Profile",
            "toast.help": "Redirecting to help resources...",
            "toast.guides": "Opening rights guides...",
            "toast.easyRead": "Opening easy-read guide and screen-reader friendly format...",
            "cuestionario.title": "Labor Laws",
            "cuestionario.question": "What is the maximum legal working hours per week without overtime?",
            "cuestionario.swipe": "Swipe for next question",
        },
    };

    const quizData = {
        es: [
            { question: "¿Cuál es el máximo legal de horas semanales sin horas extra?", options: ["35", "40", "48"], suffix: "Horas", correctIndex: 1, xp: 50 },
            { question: "¿Qué norma regula los derechos laborales en España?", options: ["Estatuto de los Trabajadores", "Código Penal", "Constitución"], suffix: "", correctIndex: 0, xp: 50 },
            { question: "¿Qué significa un contrato indefinido?", options: ["Sin fecha de fin", "Solo 3 meses", "Trabajo temporal"], suffix: "", correctIndex: 0, xp: 50 },
            { question: "¿Cuántas horas de descanso mínimo hay entre jornadas?", options: ["8", "12", "16"], suffix: "Horas", correctIndex: 1, xp: 50 },
            { question: "¿Cuántos días de vacaciones pagadas tiene derecho mínimo un trabajador?", options: ["20", "30", "15"], suffix: "Días", correctIndex: 1, xp: 50 },
            { question: "¿Qué protege la negociación colectiva?", options: ["Precio del café", "Derechos y condiciones laborales", "Horas de reunión"], suffix: "", correctIndex: 1, xp: 50 },
            { question: "¿Cuál es la edad mínima legal para trabajar en España?", options: ["14", "16", "18"], suffix: "Años", correctIndex: 1, xp: 50 },
            { question: "¿Un empleador puede despedir sin causa justificada?", options: ["Sí, siempre", "No, necesita causa", "Solo los lunes"], suffix: "", correctIndex: 1, xp: 50 },
        ],
        en: [
            { question: "What is the maximum legal working hours per week without overtime?", options: ["35", "40", "48"], suffix: "Hours", correctIndex: 1, xp: 50 },
            { question: "Which statute sets core labor rights in Spain?", options: ["Workers Statute", "Criminal Code", "Constitution"], suffix: "", correctIndex: 0, xp: 50 },
            { question: "What does an open-ended contract mean?", options: ["No end date", "Only 3 months", "Temporary work"], suffix: "", correctIndex: 0, xp: 50 },
            { question: "Minimum rest time between workdays?", options: ["8", "12", "16"], suffix: "Hours", correctIndex: 1, xp: 50 },
            { question: "How many paid vacation days per year minimum?", options: ["20", "30", "15"], suffix: "Days", correctIndex: 1, xp: 50 },
            { question: "What does collective bargaining protect?", options: ["Coffee prices", "Labor rights and conditions", "Meeting hours"], suffix: "", correctIndex: 1, xp: 50 },
            { question: "Minimum legal working age in Spain?", options: ["14", "16", "18"], suffix: "Years", correctIndex: 1, xp: 50 },
            { question: "Can an employer fire without justified cause?", options: ["Yes, always", "No, cause required", "Only on Mondays"], suffix: "", correctIndex: 1, xp: 50 },
        ],
    };

    const weeklySteps = [
        { question: "Cambias a proveedores con menor huella ambiental.", options: [{ label: "Mantener el cambio", impact: { planet: 20, people: 10, profit: -15 } }, { label: "Volver al proveedor anterior", impact: { planet: -18, people: -12, profit: 16 } }] },
        { question: "Subes salarios por encima del mínimo legal.", options: [{ label: "Aplicar subida gradual", impact: { planet: 0, people: 18, profit: -12 } }, { label: "Mantener salarios actuales", impact: { planet: 0, people: -16, profit: 12 } }] },
        { question: "Inviertes en tecnología eficiente y formación interna.", options: [{ label: "Invertir ahora", impact: { planet: 16, people: 10, profit: -10 } }, { label: "Aplazar la inversión", impact: { planet: -12, people: -8, profit: 12 } }] },
        { question: "Implementas una jornada más flexible para conciliación.", options: [{ label: "Aplicar horario flexible", impact: { planet: 6, people: 16, profit: -8 } }, { label: "Mantener horario rígido", impact: { planet: -4, people: -14, profit: 10 } }] },
        { question: "Refuerzas auditorías de proveedores externos.", options: [{ label: "Auditar de forma trimestral", impact: { planet: 14, people: 14, profit: -10 } }, { label: "Auditar solo en incidentes", impact: { planet: -12, people: -12, profit: 10 } }] },
    ];

    const jobsData = [
        { id: 1, title: "Barista", company: "Café Centro", type: "Jornada completa", salary: "$18/hr", verified: true, description: "Buscamos baristas con experiencia en café especial. Ambiente joven y dinámico. Contrato indefinido, beneficios de comida incluida.", benefits: ["Contrato indefinido", "Comidas gratis", "Horario flexible", "Formación en café"], location: "Madrid Centro", requirements: ["Experiencia 1+ año", "Pasión por el café", "Disponibilidad inmediata"] },
        { id: 2, title: "Repartidor", company: "Local Express", type: "Flexible", salary: "$22/hr", new: true, description: "Se busca personal para reparto en zona metropolitana. Trabajo flexible con posibilidad de elegir horarios. Vehículo proporcionado.", benefits: ["Horario flexible", "Seguro de vehículo", "Bonos por desempeño", "Gastos de transporte"], location: "Área Metropolitana", requirements: ["Carnet de conducir", "Responsabilidad", "Buena actitud"] },
        { id: 3, title: "Asistente Administrativo", company: "Consultora Tech", type: "Jornada completa", salary: "$1,800-2,000", verified: true, description: "Apoya el equipo administrativo de una consultora tecnológica en crecimiento. Tareas variadas, ambiente colaborativo.", benefits: ["Contrato indefinido", "Tarjeta transporte", "Seguros médicos", "Plan de carrera"], location: "Barcelona", requirements: ["Ofimática avanzada", "Organización", "Nivel B1 inglés"] },
        { id: 4, title: "Limpiador Comercial", company: "CleanPro Services", type: "Parcial", salary: "$850/mes", new: true, description: "Limpieza de oficinas y espacios comerciales. Turnos de tarde/noche. Contrato con validación de derechos laborales.", benefits: ["Contrato validado", "Seguridad Social", "Uniformes", "Horario predecible"], location: "Valencia", requirements: ["Experiencia en limpieza", "Responsabilidad", "Disponibilidad tarde-noche"] },
        { id: 5, title: "Vendedor Retail", company: "Urban Fashion", type: "Jornada completa", salary: "$16/hr + comisión", verified: true, description: "Venta en tienda física de moda urbana. Equipo dinámico, descuentos en productos. Posibilidad de ascenso.", benefits: ["Descuentos 30%", "Comisión competitiva", "Formación", "Ambiente joven"], location: "Bilbao Centro", requirements: ["Habilidades de venta", "Idiomas (EN/ES)", "Disponibilidad fines de semana"] },
        { id: 6, title: "Técnico de Soporte", company: "DataFlow Solutions", type: "Jornada completa", salary: "$2,200-2,500", new: true, description: "Soporte técnico a clientes empresariales. Equipo remoto, flexible. Empresa certificada en derechos laborales.", benefits: ["100% remoto", "Flexible", "Formación continua", "Seguro médico"], location: "Teletrabajo", requirements: ["Técnico en IT", "Soporte a usuarios", "Inglés fluido"] },
    ];

    const refs = {
        toast: document.getElementById("toast") || document.getElementById("global-toast"),
        spinner: document.getElementById("global-spinner"),
        navItems: document.querySelectorAll(".bottom-nav .nav-item, .nav .nav-item"),
        bellButton: document.querySelector('.icon-button[aria-label="Notificaciones"]'),
        notifPanel: document.getElementById("notif-panel"),
        notifClose: document.getElementById("notif-close"),
        notifBackdrop: document.getElementById("notif-backdrop"),
    };

    function setStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            /* ignore */
        }
    }

    function getStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function showToast(message, duration = 2200) {
        if (!refs.toast) return;
        refs.toast.textContent = message;
        refs.toast.classList.add("show", "is-visible");
        window.clearTimeout(state.toastTimeout);
        state.toastTimeout = window.setTimeout(() => refs.toast.classList.remove("show", "is-visible"), duration);
    }

    function showSpinner() {
        if (!refs.spinner) return;
        refs.spinner.hidden = false;
        refs.spinner.classList.add("is-visible");
    }

    function hideSpinner() {
        if (!refs.spinner) return;
        refs.spinner.classList.remove("is-visible");
        window.clearTimeout(state.spinnerTimeout);
        state.spinnerTimeout = window.setTimeout(() => { refs.spinner.hidden = true; }, 120);
    }

    function withSpinner(action) {
        showSpinner();
        window.clearTimeout(state.spinnerTimeout);
        state.spinnerTimeout = window.setTimeout(() => {
            try { action(); } finally { hideSpinner(); }
        }, 400);
    }

    function setNavActive() {
        const map = {
            feed: ["feed.html", "main-page"],
            actions: ["actions.html", "actions and tools"],
            challenges: ["challenges.html", "challenges"],
            profile: ["profile.html", "profile"],
        };
        const active = Object.keys(map).find((key) => map[key].some((part) => pathname.includes(part))) || page;
        refs.navItems.forEach((item) => {
            const href = (item.getAttribute("href") || "").toLowerCase();
            const label = (item.getAttribute("aria-label") || "").toLowerCase();
            const isActive = (active === "feed" && (href.includes("feed.html") || href.includes("main-page") || label === "inicio")) ||
                (active === "actions" && (href.includes("actions.html") || label === "acción")) ||
                (active === "challenges" && (href.includes("challenges.html") || label === "retos")) ||
                (active === "profile" && (href.includes("profile.html") || label === "perfil"));
            item.classList.toggle("active", isActive);
            if (isActive) item.setAttribute("aria-current", "page"); else item.removeAttribute("aria-current");
        });
    }

    function applyA11y() {
        const hc = getStorage("high-contrast") === "true";
        const large = getStorage("large-text") === "true";
        const subtitles = getStorage("subtitles") === "true";
        state.highContrast = hc;
        state.largeText = large;
        state.subtitles = subtitles;

        body.classList.toggle("high-contrast-mode", hc);
        body.classList.toggle("high-contrast", hc);
        body.classList.toggle("large-text-mode", large);
        body.classList.toggle("large-text", large);
        body.classList.toggle("subtitles-on", subtitles);

        const hcToggle = document.getElementById("high-contrast");
        if (hcToggle) hcToggle.checked = hc;
        const largeToggle = document.getElementById("large-text");
        if (largeToggle) largeToggle.checked = large;
        const subtitlesToggle = document.getElementById("subtitles");
        if (subtitlesToggle) subtitlesToggle.checked = subtitles;
        const hapticToggle = document.getElementById("haptic");
        if (hapticToggle) hapticToggle.checked = getStorage("haptic") === "true";

        const banner = document.querySelector(".subtitles-banner");
        if (banner) banner.style.display = subtitles ? "block" : "none";
    }

    window.a11yTriggerHaptic = (pattern = 40) => {
        if (getStorage("haptic") !== "true") return;
        if (!navigator.vibrate) return;
        navigator.vibrate(pattern);
    };

    function triggerHaptic(pattern = 40) {
        window.a11yTriggerHaptic(pattern);
    }

    function openModal(modal, focusEl = null) {
        if (!modal) return;
        modal.hidden = false;
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
        const closeTarget = modal.querySelector("[data-close], .icon-button, button, input");
        (focusEl || closeTarget)?.focus?.();
    }

    function closeModal(modal, returnFocus = null) {
        if (!modal) return;
        modal.hidden = true;
        modal.classList.remove("is-open");
        document.body.style.overflow = "";
        returnFocus?.focus?.();
    }

    document.addEventListener("click", (event) => {
        const interactive = event.target.closest("button, a, input, [role='button'], [role='radio']");
        if (!interactive) return;
        if (page === "profile") return;
        triggerHaptic(25);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const actionable = target.closest("button, a, [role='button'], [role='radio'], .nav-item, .pill, .chip, .feed-action, .job-row, .toggle-label, .answer, .step-choice");
        if (!actionable || actionable.hasAttribute("disabled")) return;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
        event.preventDefault();
        actionable.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    });

    function setupFeedPage() {
        const factsMoreButton = document.querySelector(".facts .link");
        const factsRow = document.querySelector(".facts-row");
        const shareButtons = document.querySelectorAll(".share-btn");
        const playButtons = document.querySelectorAll(".play-button");
        const sideActions = document.querySelectorAll(".side-action");
        const quizButton = document.querySelector(".quiz-btn");
        const mediaAltButton = document.getElementById("open-media-alt");
        const mediaAltPanel = document.getElementById("media-alt-panel");
        const mediaAltClose = document.getElementById("media-alt-close");
        const mediaAltBackdrop = document.getElementById("media-alt-backdrop");

        const openMediaAlt = () => openModal(mediaAltPanel, mediaAltClose);
        const closeMediaAlt = () => closeModal(mediaAltPanel, mediaAltButton);

        refs.bellButton?.addEventListener("click", () => {
            if (!refs.notifPanel) return;
            if (refs.notifPanel.hidden) {
                refs.notifPanel.hidden = false;
                refs.notifPanel.classList.add("is-open");
                refs.notifClose?.focus();
            } else {
                refs.notifPanel.hidden = true;
                refs.notifPanel.classList.remove("is-open");
                refs.bellButton.focus();
            }
        });
        refs.notifClose?.addEventListener("click", () => { refs.notifPanel.hidden = true; refs.notifPanel.classList.remove("is-open"); refs.bellButton?.focus(); });
        refs.notifBackdrop?.addEventListener("click", () => { refs.notifPanel.hidden = true; refs.notifPanel.classList.remove("is-open"); refs.bellButton?.focus(); });
        refs.notifPanel?.addEventListener("keydown", (e) => { if (e.key === "Escape") { refs.notifPanel.hidden = true; refs.notifPanel.classList.remove("is-open"); refs.bellButton?.focus(); } });

        factsMoreButton?.addEventListener("click", () => {
            factsRow?.scrollBy({ left: 180, behavior: "smooth" });
            showToast("Mostrando más datos rápidos");
        });

        shareButtons.forEach((button) => button.addEventListener("click", () => showToast("Historia compartida")));
        sideActions.forEach((button) => button.addEventListener("click", () => showToast(`${button.getAttribute("aria-label") || "Acción"} registrado`)));

        mediaAltButton?.addEventListener("click", openMediaAlt);
        mediaAltClose?.addEventListener("click", closeMediaAlt);
        mediaAltBackdrop?.addEventListener("click", closeMediaAlt);
        mediaAltPanel?.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMediaAlt(); });

        quizButton?.addEventListener("click", () => withSpinner(() => { window.location.href = "challenges.html"; }));

        /* ── Gráfico interactivo: tooltips ──────────────────────────── */
        const chartWrap = document.getElementById("chart-wrap");
        const chartTooltip = document.getElementById("chart-tooltip");
        const chartNodes = document.querySelectorAll(".chart-node");
        const tooltipDay = chartTooltip?.querySelector(".chart-tooltip-day");
        const tooltipValue = chartTooltip?.querySelector(".chart-tooltip-value");

        function showChartTooltip(node) {
            if (!chartTooltip || !chartWrap) return;
            const day = node.getAttribute("data-day");
            const value = node.getAttribute("data-value");
            tooltipDay.textContent = day;
            tooltipValue.textContent = value + "%";
            const svgRect = chartWrap.querySelector("svg").getBoundingClientRect();
            const wrapRect = chartWrap.getBoundingClientRect();
            const cx = parseFloat(node.getAttribute("cx"));
            const cy = parseFloat(node.getAttribute("cy"));
            const viewBox = chartWrap.querySelector("svg").viewBox.baseVal;
            const scaleX = svgRect.width / viewBox.width;
            const scaleY = svgRect.height / viewBox.height;
            const posX = (cx * scaleX) + (svgRect.left - wrapRect.left);
            const posY = (cy * scaleY) + (svgRect.top - wrapRect.top);
            chartTooltip.style.left = posX + "px";
            chartTooltip.style.top = posY + "px";
            chartTooltip.classList.add("visible");
            chartTooltip.setAttribute("aria-hidden", "false");
        }

        function hideChartTooltip() {
            if (!chartTooltip) return;
            chartTooltip.classList.remove("visible");
            chartTooltip.setAttribute("aria-hidden", "true");
        }

        chartNodes.forEach((node) => {
            node.addEventListener("mouseenter", () => showChartTooltip(node));
            node.addEventListener("mouseleave", hideChartTooltip);
            node.addEventListener("focus", () => showChartTooltip(node));
            node.addEventListener("blur", hideChartTooltip);
            node.addEventListener("click", () => {
                const day = node.getAttribute("data-day");
                const value = node.getAttribute("data-value");
                showToast(`${day}: ${value}% desempleo juvenil`);
            });
        });

        /* ── Conmutador Gráfico / Tabla ─────────────────────────────── */
        const toggleButtons = document.querySelectorAll(".chart-view-toggle .toggle-btn");
        const chartDays = document.getElementById("chart-days");
        const trendTable = document.getElementById("trend-table");
        const trendAlt = document.getElementById("trend-alt");

        toggleButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const view = btn.getAttribute("data-view");
                toggleButtons.forEach((b) => {
                    b.classList.remove("active");
                    b.setAttribute("aria-checked", "false");
                });
                btn.classList.add("active");
                btn.setAttribute("aria-checked", "true");

                if (view === "table") {
                    if (chartWrap) chartWrap.hidden = true;
                    if (chartDays) chartDays.hidden = true;
                    if (trendTable) trendTable.hidden = false;
                    if (trendAlt) trendAlt.textContent = "Mostrando datos en formato tabla.";
                    showToast("Vista cambiada a tabla de datos");
                } else {
                    if (chartWrap) chartWrap.hidden = false;
                    if (chartDays) chartDays.hidden = false;
                    if (trendTable) trendTable.hidden = true;
                    if (trendAlt) trendAlt.textContent = "Resumen del gráfico: la tasa de desempleo juvenil muestra una bajada general del 2.4 por ciento durante esta semana, con una leve subida intermedia y cierre en su punto más bajo.";
                    showToast("Vista cambiada a gráfico");
                }
            });
        });

        /* ── Subtítulos sincronizados en historias ──────────────────── */
        const subtitleData = {
            1: [
                "«Antes me costaba conseguir entrevistas...»",
                "«Aprendí herramientas de IA para mejorar mi CV...»",
                "«Practiqué casos reales y preparé respuestas...»",
                "«En dos meses logré mi primer trabajo junior.»"
            ],
            2: [
                "«Trabajé 20 años en una fábrica...»",
                "«Decidí reinventarme a los 42 años...»",
                "«Estudié desarrollo web por las noches...»",
                "«Hoy trabajo remoto y soy más feliz.»"
            ],
            3: [
                "«Quería montar mi propio negocio...»",
                "«Desde el inicio, respeté derechos laborales...»",
                "«Mis empleados están motivados y comprometidos...»",
                "«Resulta que la ética también es rentable.»"
            ]
        };

        const subtitleIntervals = {};

        function startSubtitles(card) {
            const storyId = card.getAttribute("data-story-id");
            const lines = subtitleData[storyId];
            if (!lines) return;
            const subtitleEl = card.querySelector(".subtitle-text");
            if (!subtitleEl) return;

            let index = 0;
            subtitleEl.textContent = lines[0];
            card.classList.add("is-playing");

            if (subtitleIntervals[storyId]) clearInterval(subtitleIntervals[storyId]);
            subtitleIntervals[storyId] = setInterval(() => {
                index = (index + 1) % lines.length;
                subtitleEl.textContent = lines[index];
            }, 4000);
        }

        function stopSubtitles(card) {
            const storyId = card.getAttribute("data-story-id");
            card.classList.remove("is-playing");
            if (subtitleIntervals[storyId]) {
                clearInterval(subtitleIntervals[storyId]);
                delete subtitleIntervals[storyId];
            }
            const subtitleEl = card.querySelector(".subtitle-text");
            if (subtitleEl) subtitleEl.textContent = "";
        }

        playButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const card = button.closest(".story-card");
                if (!card) return;

                if (card.classList.contains("is-playing")) {
                    stopSubtitles(card);
                    showToast("Reproducción pausada.");
                    return;
                }

                /* Stop any other playing card */
                document.querySelectorAll(".story-card.is-playing").forEach((c) => stopSubtitles(c));

                const subtitlesEnabled = getStorage("subtitles") === "true" ||
                    card.querySelector('.cc-toggle[aria-pressed="true"]') !== null;

                if (subtitlesEnabled) {
                    startSubtitles(card);
                    showToast("Reproduciendo historia con subtítulos.");
                } else {
                    showToast("Reproduciendo historia. Tienes transcripción disponible.");
                }
            });
        });

        /* ── Botón CC toggle por tarjeta ────────────────────────────── */
        const ccToggles = document.querySelectorAll(".cc-toggle");
        ccToggles.forEach((btn) => {
            btn.addEventListener("click", () => {
                const pressed = btn.getAttribute("aria-pressed") === "true";
                btn.setAttribute("aria-pressed", pressed ? "false" : "true");
                btn.setAttribute("aria-label", pressed ? "Activar subtítulos" : "Desactivar subtítulos");

                const card = btn.closest(".story-card");
                if (card && card.classList.contains("is-playing")) {
                    if (pressed) {
                        stopSubtitles(card);
                        showToast("Subtítulos desactivados.");
                    } else {
                        startSubtitles(card);
                        showToast("Subtítulos activados.");
                    }
                } else {
                    showToast(pressed ? "Subtítulos desactivados para esta historia." : "Subtítulos activados para esta historia.");
                }
            });
        });
    }

    function setupActionsPage() {
        const dict = i18n[state.locale];
        const searchInput = document.querySelector(".search-input");
        const exploreBtn = document.getElementById("explore-guides");
        const helpBtn = document.getElementById("get-help");
        const easyReadBtn = document.getElementById("open-easy-read");
        const jobsViewAllBtn = document.querySelector('.link[data-i18n="jobs.viewAll"]');
        const guidesModal = document.getElementById("guides-modal");
        const helpModal = document.getElementById("help-modal");
        const easyReadModal = document.getElementById("easy-read-modal");
        const jobsModal = document.getElementById("jobs-modal");
        const jobDetailModal = document.getElementById("job-detail-modal");
        const jobsList = document.getElementById("jobs-list");
        const jobDetailContent = document.getElementById("job-detail-content");
        const jobDetailTitle = document.getElementById("job-detail-title");
        const applyJobBtn = document.getElementById("apply-job-btn");
        const modalCloseButtons = document.querySelectorAll("[data-close]");

        function setLocale(locale) {
            state.locale = i18n[locale] ? locale : "en";
            document.documentElement.lang = state.locale;
            const dictionary = i18n[state.locale];
            document.querySelectorAll("[data-i18n]").forEach((el) => {
                const key = el.getAttribute("data-i18n");
                if (dictionary[key]) el.textContent = dictionary[key];
            });
            document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
                const key = el.getAttribute("data-i18n-placeholder");
                if (dictionary[key]) el.placeholder = dictionary[key];
            });
        }

        function renderJobsList() {
            if (!jobsList) return;
            jobsList.innerHTML = jobsData.map((job, idx) => `
                <div class="job-list-item" role="listitem" ${idx === 0 ? 'data-apply-focus' : ''}>
                    <button class="job-button" type="button" data-job-id="${job.id}" style="width: 100%; text-align: left; padding: 16px; background: transparent; border: none; cursor: pointer;">
                        <div style="display: flex; gap: 12px; align-items: flex-start;">
                            <div class="job-avatar" style="background: ${["#fce4ec", "#fff3e0", "#e8f5e9", "#f1f8e9", "#fce4ec", "#e1f5fe"][idx % 6]}; flex-shrink: 0;">
                                <span style="color: ${["#e91e63", "#e65100", "#2e7d32", "#558b2f", "#c2185b", "#0277bd"][idx % 6]}; font-weight: 700;">${job.title.charAt(0)}</span>
                            </div>
                            <div style="flex: 1; min-width: 0;">
                                <h4 style="margin: 0 0 4px 0; font-size: 16px; color: var(--ink);">${job.title}</h4>
                                <p style="margin: 0 0 8px 0; font-size: 14px; color: var(--muted);">${job.company} · ${job.type}</p>
                                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                                    <span style="font-weight: 600; color: var(--accent);">${job.salary}</span>
                                    ${job.verified ? '<span style="background: #e8f5e9; color: #2e7d32; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">VERIFICADO</span>' : ""}
                                    ${job.new ? '<span style="background: #fff3e0; color: #e65100; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">NUEVO</span>' : ""}
                                </div>
                            </div>
                            <span style="color: var(--muted);" aria-hidden="true">→</span>
                        </div>
                    </button>
                </div>`).join("");
            jobsList.querySelectorAll("[data-job-id]").forEach((button) => {
                button.addEventListener("click", () => showJobDetail(Number(button.dataset.jobId)));
            });
        }

        function showJobDetail(jobId) {
            const job = jobsData.find((j) => j.id === jobId);
            if (!job || !jobDetailModal) return;
            jobDetailTitle.textContent = job.title;
            jobDetailContent.innerHTML = `
                <div style="display: grid; gap: 16px;">
                    <div style="display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: center; padding-bottom: 12px; border-bottom: 1px solid #f0f0f0;">
                        <div class="job-avatar" style="background: #fce4ec; width: 48px; height: 48px;"><span style="color: #e91e63; font-weight: 700; font-size: 20px;">${job.title.charAt(0)}</span></div>
                        <div><p style="margin: 0; font-size: 14px; color: var(--muted);">${job.company}</p><p style="margin: 0; font-weight: 600; color: var(--ink);">${job.salary}</p></div>
                    </div>
                    <div><h3 style="margin: 0 0 8px 0; font-size: 14px; color: var(--muted); text-transform: uppercase;">📍 Ubicación</h3><p style="margin: 0; color: var(--ink);">${job.location}</p></div>
                    <div><h3 style="margin: 0 0 8px 0; font-size: 14px; color: var(--muted); text-transform: uppercase;">📝 Descripción</h3><p style="margin: 0; color: var(--ink); line-height: 1.5;">${job.description}</p></div>
                    <div><h3 style="margin: 0 0 8px 0; font-size: 14px; color: var(--muted); text-transform: uppercase;">✓ Beneficios</h3><ul style="margin: 0; padding-left: 20px; color: var(--ink);">${job.benefits.map((b) => `<li style="margin: 4px 0;">${b}</li>`).join("")}</ul></div>
                    <div><h3 style="margin: 0 0 8px 0; font-size: 14px; color: var(--muted); text-transform: uppercase;">⚡ Requisitos</h3><ul style="margin: 0; padding-left: 20px; color: var(--ink);">${job.requirements.map((r) => `<li style="margin: 4px 0;">${r}</li>`).join("")}</ul></div>
                </div>`;
            jobsModal.hidden = true;
            jobDetailModal.hidden = false;
            applyJobBtn?.focus();
        }

        function openNotifPanel() { refs.notifPanel.hidden = false; refs.notifClose.focus(); }
        function closeNotifPanel() { refs.notifPanel.hidden = true; refs.bellButton.focus(); }

        setLocale(state.locale);

        exploreBtn?.addEventListener("click", () => openModal(guidesModal, exploreBtn));
        helpBtn?.addEventListener("click", () => openModal(helpModal, helpBtn));
        easyReadBtn?.addEventListener("click", () => openModal(easyReadModal, easyReadBtn));

        modalCloseButtons.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const closeType = btn.getAttribute("data-close");
                let modal = null;
                if (closeType === "guides") modal = guidesModal;
                else if (closeType === "help") modal = helpModal;
                else if (closeType === "easy-read") modal = easyReadModal;
                else if (closeType === "jobs") modal = jobsModal;
                else if (closeType === "job-detail") modal = jobDetailModal;
                if (modal) closeModal(modal, btn.closest(".modal") ? btn : e.target);
            });
        });

        document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
            backdrop.addEventListener("click", () => closeModal(backdrop.closest(".modal")));
        });

        jobsViewAllBtn?.addEventListener("click", () => { renderJobsList(); openModal(jobsModal, jobsViewAllBtn); });

        applyJobBtn?.addEventListener("click", () => {
            const jobTitle = jobDetailTitle.textContent;
            showToast(`Solicitud enviada para: ${jobTitle}`);
            setTimeout(() => { closeModal(jobDetailModal); closeModal(jobsModal); }, 1500);
        });

        let searchTimeout;
        const searchIcon = document.getElementById("search-icon");
        const filterableElements = document.querySelectorAll(".rights-card, .alert-card, .job-item");

        searchInput?.addEventListener("input", () => {
            const query = searchInput.value.toLowerCase().trim();

            if (searchIcon) {
                searchIcon.className = "ph ph-spinner search-icon spinning";
                searchIcon.setAttribute("aria-hidden", "false");
                searchIcon.setAttribute("aria-label", "Buscando...");
            }

            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (searchIcon) {
                    searchIcon.className = "ph ph-magnifying-glass search-icon";
                    searchIcon.setAttribute("aria-hidden", "true");
                    searchIcon.removeAttribute("aria-label");
                }

                filterableElements.forEach(el => {
                    const text = el.textContent.toLowerCase();
                    if (query === "" || text.includes(query)) {
                        el.style.display = "";
                    } else {
                        el.style.display = "none";
                    }
                });

                const jobsSection = document.querySelector(".jobs-card")?.closest(".section");
                if (jobsSection) {
                    const anyJobVisible = Array.from(document.querySelectorAll(".jobs-card .job-item"))
                        .some(job => job.style.display !== "none");
                    jobsSection.style.display = (query !== "" && !anyJobVisible) ? "none" : "";
                }
            }, 400);
        });

        refs.bellButton?.addEventListener("click", () => {
            if (refs.notifPanel.hidden) openNotifPanel(); else closeNotifPanel();
        });
        refs.notifClose?.addEventListener("click", closeNotifPanel);
        refs.notifBackdrop?.addEventListener("click", closeNotifPanel);
        refs.notifPanel?.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNotifPanel(); });

        document.addEventListener("keydown", (e) => {
            if (e.key !== "Escape") return;
            if (!guidesModal.hidden) closeModal(guidesModal, exploreBtn);
            if (!helpModal.hidden) closeModal(helpModal, helpBtn);
            if (!easyReadModal.hidden) closeModal(easyReadModal, easyReadBtn);
            if (!jobsModal.hidden) closeModal(jobsModal, jobsViewAllBtn);
            if (!jobDetailModal.hidden) { jobDetailModal.hidden = true; jobsModal.hidden = false; jobsList.querySelector("[data-apply-focus]")?.focus(); }
            if (!refs.notifPanel.hidden) closeNotifPanel();
        });

        setTimeout(() => {
            if (state.locale === "es") setLocale("es");
        }, 0);

        window.showJobDetail = showJobDetail;
        renderJobsList();
    }

    function setupChallengesPage() {
        function setLocale(locale) {
            state.locale = i18n[locale] ? locale : "es";
            document.documentElement.lang = state.locale;
            const dictionary = i18n[state.locale];
            document.querySelectorAll("[data-i18n]").forEach((el) => {
                const key = el.getAttribute("data-i18n");
                if (dictionary[key]) el.textContent = dictionary[key];
            });
            renderQuestion();
            updateWeeklyCtaState();
        }

        const xpCurrentEl = document.getElementById("xp-current");
        const xpTotalEl = document.getElementById("xp-total");
        const progressFill = document.getElementById("progress-fill");
        const progressTrack = document.querySelector(".progress-track");
        const answers = document.querySelectorAll(".answer");
        const hint = document.getElementById("answer-hint");
        const toast = refs.toast;
        const playButton = document.getElementById("play-now");
        const bonusButton = document.getElementById("bonus-xp");
        const xpButtons = document.querySelectorAll(".quickwin-xp[data-xp]");
        const questionTitle = document.getElementById("question-title");
        const quizCounter = document.getElementById("quiz-counter");
        const prevQuestionBtn = document.getElementById("prev-question-btn");
        const nextQuestionBtn = document.getElementById("next-question-btn");
        const submitAnswerBtn = document.getElementById("submit-answer");
        const triviaFeedback = document.getElementById("trivia-feedback");
        const triviaFeedbackText = document.getElementById("trivia-feedback-text");
        const retryAnswerBtn = document.getElementById("retry-answer");
        const continueAnswerBtn = document.getElementById("continue-answer");
        const quizCard = document.querySelector(".quiz");
        const weeklyModal = document.getElementById("weekly-modal");
        const modalCloseButtons = document.querySelectorAll("[data-close='true']");
        const meterPlanet = document.getElementById("meter-planet");
        const meterPeople = document.getElementById("meter-people");
        const meterProfit = document.getElementById("meter-profit");
        const meterPlanetValue = document.getElementById("meter-planet-value");
        const meterPeopleValue = document.getElementById("meter-people-value");
        const meterProfitValue = document.getElementById("meter-profit-value");
        const simStep = document.getElementById("sim-step");
        const simCounter = document.getElementById("sim-counter");
        const simQuestion = document.getElementById("sim-question");
        const simActions = document.getElementById("sim-actions");
        const simResult = document.getElementById("sim-result");
        const simSummary = document.getElementById("sim-summary");
        const simClaim = document.getElementById("sim-claim");
        const simReset = document.getElementById("sim-reset");
        const bellButton = document.querySelector('.icon-button[aria-label="Notificaciones"]');
        const notifPanel = document.getElementById("notif-panel");
        const notifClose = document.getElementById("notif-close");
        const notifBackdrop = document.getElementById("notif-backdrop");
        const lawsModal = document.getElementById("laws-modal");
        const lawsClose = document.getElementById("laws-close");
        const lawsBackdrop = document.getElementById("laws-backdrop");
        const viewAllButton = document.querySelector('.link[data-i18n="trivia.viewAll"]');
        const levelupOverlay = document.getElementById("levelup-overlay");

        function updateProgress() {
            xpCurrentEl.textContent = state.xpCurrent;
            xpTotalEl.textContent = state.xpTotal;
            const percentage = Math.min((state.xpCurrent / state.xpTotal) * 100, 100);
            progressFill.style.width = `${percentage}%`;
            progressTrack.setAttribute("aria-valuenow", `${state.xpCurrent}`);

            xpCurrentEl.classList.remove("xp-bump");
            void xpCurrentEl.offsetWidth;
            xpCurrentEl.classList.add("xp-bump");

            if (state.xpCurrent >= state.xpTotal && !state.maxXpShown) showLevelUp();
        }

        function formatSigned(value) { return value > 0 ? `+${value}` : `${value}`; }
        function getImpactMessage(impact) {
            return state.locale === "en"
                ? `Impact: Planet ${formatSigned(impact.planet)}, People ${formatSigned(impact.people)}, Profit ${formatSigned(impact.profit)}`
                : `Impacto: Planeta ${formatSigned(impact.planet)}, Personas ${formatSigned(impact.people)}, Beneficio ${formatSigned(impact.profit)}`;
        }

        function clamp(value) { return Math.max(0, Math.min(100, value)); }
        function updateMeters() {
            meterPlanet.style.width = `${weeklyState.planet}%`;
            meterPeople.style.width = `${weeklyState.people}%`;
            meterProfit.style.width = `${weeklyState.profit}%`;
            meterPlanetValue.textContent = `${weeklyState.planet}%`;
            meterPeopleValue.textContent = `${weeklyState.people}%`;
            meterProfitValue.textContent = `${weeklyState.profit}%`;
        }

        function setWeeklyCompletion() { state.weeklyCompletedAt = new Date().toISOString(); setStorage("weeklyChallengeCompletedAt", state.weeklyCompletedAt); }
        function resetWeeklyCompletion() { state.weeklyCompletedAt = null; localStorage.removeItem("weeklyChallengeCompletedAt"); updateWeeklyCtaState(); }
        function isWeeklyLocked() { if (!state.weeklyCompletedAt) return false; return ((Date.now() - new Date(state.weeklyCompletedAt).getTime()) / (1000 * 60 * 60 * 24)) < 7; }

        const weeklyState = { stepIndex: 0, planet: 50, people: 50, profit: 50, completed: false };

        function renderWeeklyStep() {
            updateMeters();
            if (weeklyState.completed || isWeeklyLocked()) {
                simStep.hidden = true;
                simResult.hidden = false;
                simSummary.textContent = state.locale === "en" ? "You have completed the weekly challenge. Come back next week for a new one." : "Has completado el reto semanal. Vuelve la próxima semana para un nuevo desafío.";
                simClaim.hidden = true;
                updateWeeklyCtaState();
                return;
            }
            const current = weeklySteps[weeklyState.stepIndex];
            if (!current) {
                simStep.hidden = true;
                simResult.hidden = false;
                simSummary.textContent = state.locale === "en" ? "You have balanced the three pillars with responsible choices." : "Has equilibrado los tres pilares con decisiones responsables.";
                simClaim.hidden = true;
                updateWeeklyCtaState();
                return;
            }
            simCounter.textContent = `${state.locale === "en" ? "Decision" : "Decision"} ${weeklyState.stepIndex + 1} ${state.locale === "en" ? "of" : "de"} ${weeklySteps.length}`;
            simQuestion.textContent = current.question;
            simActions.innerHTML = "";

            const simSubmitContainer = document.getElementById("sim-submit-container");
            const simSubmitBtn = document.getElementById("sim-submit");
            if (simSubmitContainer) simSubmitContainer.style.display = "none";

            let selectedOption = null;

            if (simSubmitBtn) {
                simSubmitBtn.onclick = () => {
                    if (!selectedOption) return;
                    weeklyState.planet = clamp(weeklyState.planet + selectedOption.impact.planet);
                    weeklyState.people = clamp(weeklyState.people + selectedOption.impact.people);
                    weeklyState.profit = clamp(weeklyState.profit + selectedOption.impact.profit);
                    showToast(getImpactMessage(selectedOption.impact));
                    weeklyState.stepIndex += 1;
                    if (weeklyState.stepIndex >= weeklySteps.length) {
                        simStep.hidden = true;
                        simResult.hidden = false;
                        simSummary.textContent = state.locale === "en" ? "You have balanced the three pillars with responsible choices." : "Has equilibrado los tres pilares con decisiones responsables.";
                    } else {
                        renderWeeklyStep();
                    }
                };
            }

            current.options.forEach((option) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "step-choice";
                button.textContent = option.label;
                button.addEventListener("click", () => {
                    const allButtons = simActions.querySelectorAll(".step-choice");
                    allButtons.forEach(btn => {
                        btn.style.borderColor = "";
                        btn.style.backgroundColor = "";
                        btn.style.color = "";
                    });
                    button.style.borderColor = "var(--accent)";
                    button.style.backgroundColor = "var(--accent-soft)";
                    button.style.color = "var(--accent-dark)";
                    selectedOption = option;
                    if (simSubmitContainer) simSubmitContainer.style.display = "block";
                });
                simActions.appendChild(button);
            });
        }

        function updateWeeklyCtaState() {
            if (!playButton) return;
            playButton.querySelector("span:last-child").textContent = isWeeklyLocked() ? (state.locale === "en" ? "Challenge completed" : "Reto completado") : i18n[state.locale]["hero.cta"];
        }

        function openWeeklyModal() {
            weeklyModal.hidden = false;
            weeklyState.stepIndex = 0;
            weeklyState.planet = 50;
            weeklyState.people = 50;
            weeklyState.profit = 50;
            simStep.hidden = false;
            simResult.hidden = true;
            simClaim.hidden = false;
            if (isWeeklyLocked()) {
                simStep.hidden = true;
                simResult.hidden = false;
                simSummary.textContent = state.locale === "en" ? "You have already completed the weekly challenge. You can restart it to keep testing." : "Has completado el reto semanal. Puedes reiniciarlo para seguir testeando.";
                simClaim.hidden = true;
                updateWeeklyCtaState();
                return;
            }
            renderWeeklyStep();
        }

        function closeWeeklyModal() { weeklyModal.hidden = true; }

        function getCurrentQuizSet() { return quizData[state.locale] || quizData.es; }
        function getAnsweredMap() { if (!state.answeredByLocale[state.locale]) state.answeredByLocale[state.locale] = {}; return state.answeredByLocale[state.locale]; }

        function renderQuestion() {
            const quizSet = getCurrentQuizSet();
            const question = quizSet[state.quizIndex];
            if (!question) return;
            const answeredMap = getAnsweredMap();
            const answerState = answeredMap[state.quizIndex];
            const isLocked = Boolean(answerState);

            state.answer = null;
            if (submitAnswerBtn) {
                submitAnswerBtn.disabled = true;
                submitAnswerBtn.hidden = isLocked;
            }
            if (triviaFeedback) triviaFeedback.hidden = true;
            if (retryAnswerBtn) retryAnswerBtn.hidden = true;
            if (continueAnswerBtn) continueAnswerBtn.hidden = true;

            questionTitle.textContent = question.question;
            quizCounter.textContent = `${state.locale === "en" ? "Question" : "Pregunta"} ${state.quizIndex + 1}/${quizSet.length}`;
            answers.forEach((answerEl, index) => {
                const spans = answerEl.querySelectorAll("span");
                if (spans[0]) spans[0].textContent = question.options[index] || "";
                if (spans[1]) { spans[1].textContent = question.suffix || ""; spans[1].style.visibility = question.suffix ? "visible" : "hidden"; }
                answerEl.setAttribute("aria-checked", "false");
                answerEl.dataset.answer = `${index}`;
                answerEl.disabled = isLocked;
                answerEl.classList.remove("is-correct", "is-incorrect", "is-revealed");
            });

            if (!isLocked) {
                if (hint) { hint.classList.remove("hint-success", "hint-error"); hint.textContent = ""; }
                return;
            }

            const selectedIndex = answerState.selectedIndex;
            answers.forEach((answerEl, index) => {
                if (index === selectedIndex) {
                    answerEl.setAttribute("aria-checked", "true");
                    answerEl.classList.add(answerState.correct ? "is-correct" : "is-incorrect");
                }
            });

            if (hint) { hint.classList.remove("hint-success", "hint-error"); hint.textContent = ""; }

            if (triviaFeedback) {
                triviaFeedback.hidden = false;
                if (answerState.correct) {
                    triviaFeedback.className = "trivia-feedback feedback-success";
                    triviaFeedbackText.textContent = state.locale === "en" ? "Already correct. Move to the next one." : "Ya la acertaste. Puedes pasar a la siguiente.";
                    if (continueAnswerBtn) continueAnswerBtn.hidden = false;
                } else {
                    triviaFeedback.className = "trivia-feedback feedback-error";
                    triviaFeedbackText.textContent = state.locale === "en" ? "Already answered incorrectly." : "Ya respondiste incorrectamente.";
                    if (retryAnswerBtn) retryAnswerBtn.hidden = false;
                }
            }
        }

        function changeQuestion(direction) { const quizSet = getCurrentQuizSet(); state.quizIndex = (state.quizIndex + direction + quizSet.length) % quizSet.length; setStorage("quizIndex", state.quizIndex); renderQuestion(); }

        function handleAnswerClick(event) {
            const button = event.currentTarget;
            const value = Number.parseInt(button.dataset.answer, 10);
            const answeredMap = getAnsweredMap();
            if (answeredMap[state.quizIndex]) {
                if (hint) {
                    hint.textContent = state.locale === "en" ? "You already answered this question." : "Ya respondiste esta pregunta.";
                    showToast(hint.textContent);
                }
                return;
            }
            answers.forEach((item) => item.setAttribute("aria-checked", "false"));
            button.setAttribute("aria-checked", "true");
            state.answer = value;
            if (submitAnswerBtn) submitAnswerBtn.disabled = false;
        }

        if (submitAnswerBtn) {
            submitAnswerBtn.addEventListener("click", () => {
                if (state.answer === null) return;
                const quizSet = getCurrentQuizSet();
                const question = quizSet[state.quizIndex];
                const answeredMap = getAnsweredMap();

                submitAnswerBtn.hidden = true;
                if (triviaFeedback) triviaFeedback.hidden = false;

                if (state.answer === question.correctIndex) {
                    const xpGain = question.xp || 0;
                    state.xpCurrent = Math.min(state.xpCurrent + xpGain, state.xpTotal);
                    const message = `${state.locale === "en" ? "Correct" : "Correcto"}. +${xpGain} XP`;
                    if (triviaFeedback) triviaFeedback.className = "trivia-feedback feedback-success";
                    if (triviaFeedbackText) triviaFeedbackText.textContent = message;
                    if (continueAnswerBtn) continueAnswerBtn.hidden = false;
                    if (retryAnswerBtn) retryAnswerBtn.hidden = true;
                    showToast(message);
                    updateProgress();
                    answeredMap[state.quizIndex] = { correct: true, selectedIndex: state.answer };
                    setStorage("answeredByLocale", JSON.stringify(state.answeredByLocale));

                    answers.forEach((answerEl, index) => {
                        if (index === state.answer) answerEl.classList.add("is-correct");
                        answerEl.disabled = true;
                    });
                } else {
                    const incorrectMessage = state.locale === "en" ? "Incorrect answer. Try again." : "Respuesta incorrecta. Inténtalo de nuevo.";
                    if (triviaFeedback) triviaFeedback.className = "trivia-feedback feedback-error";
                    if (triviaFeedbackText) triviaFeedbackText.textContent = incorrectMessage;
                    if (retryAnswerBtn) retryAnswerBtn.hidden = false;
                    if (continueAnswerBtn) continueAnswerBtn.hidden = true;

                    answers.forEach((answerEl, index) => {
                        if (index === state.answer) answerEl.classList.add("is-incorrect");
                        answerEl.disabled = true;
                    });
                }
            });
        }

        if (retryAnswerBtn) {
            retryAnswerBtn.addEventListener("click", () => {
                if (triviaFeedback) triviaFeedback.hidden = true;
                if (submitAnswerBtn) {
                    submitAnswerBtn.hidden = false;
                    submitAnswerBtn.disabled = true;
                }
                state.answer = null;
                answers.forEach((answerEl) => {
                    answerEl.setAttribute("aria-checked", "false");
                    answerEl.classList.remove("is-incorrect");
                    answerEl.disabled = false;
                });
            });
        }

        if (continueAnswerBtn) {
            continueAnswerBtn.addEventListener("click", () => changeQuestion(1));
        }

        function showLevelUp() {
            state.level += 1;
            const levelNumberEl = document.querySelector(".level-number");
            if (levelNumberEl) levelNumberEl.textContent = `Nivel ${state.level}`;
            const badgeTitle = levelupOverlay?.querySelector("h3");
            const badgeDesc = levelupOverlay?.querySelector("p");
            if (badgeTitle) badgeTitle.textContent = `¡Subiste al Nivel ${state.level}!`;
            if (badgeDesc) badgeDesc.textContent = `La barra se reinicia. ¡Sigue ganando XP!`;
            showToast(`🏆 ¡Nivel ${state.level} alcanzado!`);
            if (!levelupOverlay) return;
            state.maxXpShown = true;
            levelupOverlay.hidden = false;
            levelupOverlay.style.pointerEvents = "auto";
            window.setTimeout(() => {
                levelupOverlay.style.opacity = "0";
                levelupOverlay.style.transition = "opacity 0.5s ease";
                window.setTimeout(() => {
                    levelupOverlay.hidden = true;
                    levelupOverlay.style.opacity = "";
                    levelupOverlay.style.transition = "";
                    levelupOverlay.style.pointerEvents = "none";
                    state.xpCurrent = 0;
                    state.maxXpShown = false;
                    updateProgress();
                }, 500);
            }, 2800);
        }

        function openNotifPanel() { notifPanel.hidden = false; notifClose.focus(); }
        function closeNotifPanel() { notifPanel.hidden = true; bellButton.focus(); }

        function openLawsModal() { lawsModal.hidden = false; lawsClose.focus(); }
        function closeLawsModal() { lawsModal.hidden = true; viewAllButton?.focus(); }

        setLocale(state.locale);
        updateProgress();
        renderQuestion();
        updateWeeklyCtaState();

        answers.forEach((answer) => answer.addEventListener("click", handleAnswerClick));
        playButton?.addEventListener("click", openWeeklyModal);
        modalCloseButtons.forEach((button) => button.addEventListener("click", closeWeeklyModal));
        weeklyModal?.addEventListener("click", (event) => { if (event.target.dataset.close === "true") closeWeeklyModal(); });
        document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !weeklyModal.hidden) closeWeeklyModal(); });
        simClaim?.addEventListener("click", () => { if (weeklyState.completed || isWeeklyLocked()) { closeWeeklyModal(); return; } weeklyState.completed = true; state.xpCurrent = Math.min(state.xpCurrent + 100, state.xpTotal); updateProgress(); setWeeklyCompletion(); simClaim.hidden = true; updateWeeklyCtaState(); showToast(state.locale === "en" ? "Weekly challenge completed. +100 XP" : "Reto semanal completado. +100 XP"); });
        simReset?.addEventListener("click", () => { resetWeeklyCompletion(); openWeeklyModal(); });
        prevQuestionBtn?.addEventListener("click", () => changeQuestion(-1));
        nextQuestionBtn?.addEventListener("click", () => changeQuestion(1));
        if (quizCard) {
            let swipeStartX = null;
            quizCard.addEventListener("pointerdown", (event) => { swipeStartX = event.clientX; });
            quizCard.addEventListener("pointerup", (event) => { if (swipeStartX === null) return; const deltaX = event.clientX - swipeStartX; swipeStartX = null; if (Math.abs(deltaX) < 40) return; changeQuestion(deltaX < 0 ? 1 : -1); });
        }
        bonusButton?.addEventListener("click", () => {
            if (state.bonusClaimed) return;
            state.bonusClaimed = true;
            state.xpCurrent = Math.min(state.xpCurrent + 250, state.xpTotal);
            bonusButton.setAttribute("aria-pressed", "true");
            const span = bonusButton.querySelector("span"); if (span) span.textContent = state.locale === "en" ? "XP added" : "XP añadida";
            updateProgress();
            showToast(state.locale === "en" ? "XP added" : "XP añadida");
        });
        xpButtons.forEach((button) => button.addEventListener("click", () => {
            if (button.getAttribute("aria-disabled") === "true") return;
            const xpValue = Number.parseInt(button.dataset.xp, 10) || 0;
            if (xpValue > 0) { state.xpCurrent = Math.min(state.xpCurrent + xpValue, state.xpTotal); updateProgress(); showToast(state.locale === "en" ? "XP added" : "XP añadida"); }
            const item = button.closest(".quickwin-item");
            if (item) {
                item.classList.remove("featured");
                item.classList.add("subdued");
                const icon = item.querySelector(".quickwin-icon");
                if (icon) { icon.classList.add("muted"); const iconSpan = icon.querySelector("span"); if (iconSpan) iconSpan.textContent = "✓"; }
            }
            const claimedSpan = document.createElement("span");
            claimedSpan.className = "quickwin-claimed";
            claimedSpan.textContent = state.locale === "en" ? "Claimed" : "Reclamado";
            button.replaceWith(claimedSpan);
        }));

        viewAllButton?.addEventListener("click", openLawsModal);
        lawsClose?.addEventListener("click", closeLawsModal);
        lawsBackdrop?.addEventListener("click", closeLawsModal);
        lawsModal?.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLawsModal(); });

        bellButton?.addEventListener("click", () => { if (notifPanel.hidden) openNotifPanel(); else closeNotifPanel(); });
        notifClose?.addEventListener("click", closeNotifPanel);
        notifBackdrop?.addEventListener("click", closeNotifPanel);
        notifPanel?.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNotifPanel(); });

        setLocale(state.locale);
    }

    function setupProfilePage() {
        const themeDesc = document.getElementById("theme-mode-desc");
        const achievementsModal = document.getElementById("achievements-modal");
        const accountModal = document.getElementById("account-modal");
        const viewAllBtn = document.getElementById("view-all-btn");
        const accountDetailsBtn = document.getElementById("account-details-btn");
        const closeButtons = document.querySelectorAll("[data-close]");
        const saveAccountBtn = document.getElementById("save-account-btn");
        const editBtn = document.querySelector(".edit-btn");
        const signOutBtn = document.getElementById("sign-out-btn");
        const highContrastToggle = document.getElementById("high-contrast");
        const largeTextToggle = document.getElementById("large-text");
        const subtitlesToggle = document.getElementById("subtitles");
        const hapticToggle = document.getElementById("haptic");

        function updateThemeDescription(isDark) { if (themeDesc) themeDesc.textContent = isDark ? "Tema oscuro activado" : "Tema claro activado"; }

        function applySettings() {
            const hcEnabled = getStorage("high-contrast") === "true";
            const largeTextEnabled = getStorage("large-text") === "true";
            const subtitlesEnabled = getStorage("subtitles") === "true";
            const hapticEnabled = getStorage("haptic") === "true";
            body.classList.toggle("high-contrast", hcEnabled);
            body.classList.toggle("high-contrast-mode", hcEnabled);
            body.classList.toggle("large-text", largeTextEnabled);
            body.classList.toggle("large-text-mode", largeTextEnabled);
            body.classList.toggle("subtitles-on", subtitlesEnabled);
            if (highContrastToggle) highContrastToggle.checked = hcEnabled;
            if (largeTextToggle) largeTextToggle.checked = largeTextEnabled;
            if (subtitlesToggle) subtitlesToggle.checked = subtitlesEnabled;
            if (hapticToggle) hapticToggle.checked = hapticEnabled;
            updateThemeDescription(hcEnabled);
            const banner = document.querySelector(".subtitles-banner");
            if (banner) banner.style.display = subtitlesEnabled ? "block" : "none";
        }

        function openProfileModal(modal) { if (!modal) return; modal.hidden = false; modal.classList.add("is-open"); document.body.style.overflow = "hidden"; modal.querySelector("[data-close], .icon-button")?.focus?.(); }
        function closeProfileModal(modal) { if (!modal) return; modal.hidden = true; modal.classList.remove("is-open"); document.body.style.overflow = ""; }

        function triggerHaptic(pattern = 50) { if (getStorage("haptic") === "true" && navigator.vibrate) navigator.vibrate(pattern); }

        applySettings();

        highContrastToggle?.addEventListener("change", (e) => { triggerHaptic(); setStorage("high-contrast", e.target.checked ? "true" : "false"); applySettings(); });
        largeTextToggle?.addEventListener("change", (e) => { triggerHaptic(); setStorage("large-text", e.target.checked ? "true" : "false"); applySettings(); });
        subtitlesToggle?.addEventListener("change", (e) => { triggerHaptic(); setStorage("subtitles", e.target.checked ? "true" : "false"); applySettings(); });
        hapticToggle?.addEventListener("change", (e) => { setStorage("haptic", e.target.checked ? "true" : "false"); if (e.target.checked && navigator.vibrate) navigator.vibrate([50, 50, 50]); });

        viewAllBtn?.addEventListener("click", () => openProfileModal(achievementsModal));
        accountDetailsBtn?.addEventListener("click", () => openProfileModal(accountModal));
        editBtn?.addEventListener("click", () => openProfileModal(accountModal));

        closeButtons.forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const targetId = btn.getAttribute("data-close");
                const targetModal = document.getElementById(`${targetId}-modal`) || document.getElementById(`${targetId}Modal`) || document.getElementById(`${targetId}`);
                if (targetModal) closeProfileModal(targetModal);
            });
        });

        document.querySelectorAll(".modal-backdrop").forEach((backdrop) => backdrop.addEventListener("click", () => closeProfileModal(backdrop.closest(".modal"))));

        saveAccountBtn?.addEventListener("click", () => {
            const nameInput = document.getElementById("account-name");
            const emailInput = document.getElementById("account-email");
            const nameError = document.getElementById("name-error");
            const emailError = document.getElementById("email-error");

            const name = nameInput ? nameInput.value.trim() : "";
            const email = emailInput ? emailInput.value.trim() : "";

            let hasError = false;

            if (nameError) nameError.style.display = "none";
            if (emailError) emailError.style.display = "none";
            if (nameInput) nameInput.style.borderColor = "var(--border-color)";
            if (emailInput) emailInput.style.borderColor = "var(--border-color)";

            if (!name) {
                if (nameError) { nameError.textContent = "El nombre no puede estar vacío."; nameError.style.display = "block"; }
                if (nameInput) nameInput.style.borderColor = "var(--danger, #d32f2f)";
                hasError = true;
            }

            if (!email) {
                if (emailError) { emailError.textContent = "El correo electrónico no puede estar vacío."; emailError.style.display = "block"; }
                if (emailInput) emailInput.style.borderColor = "var(--danger, #d32f2f)";
                hasError = true;
            }
            if (!email.includes("@") || !email.includes(".")) {
                if (emailError) { emailError.textContent = "Introduce un correo electrónico válido. Debe contener @ y ."; emailError.style.display = "block"; }
                if (emailInput) emailInput.style.borderColor = "var(--danger, #d32f2f)";
                hasError = true;
            }

            if (hasError) return;

            triggerHaptic([30, 50, 30]);

            const profileNameDisplay = document.getElementById("profile-name-display");
            if (profileNameDisplay) {
                profileNameDisplay.textContent = name;
            }

            if (saveAccountBtn) {
                saveAccountBtn.textContent = "Guardado";
                setTimeout(() => { saveAccountBtn.textContent = "Guardar cambios"; }, 1200);
            }
            closeProfileModal(accountModal);
        });

        signOutBtn?.addEventListener("click", () => {
            triggerHaptic([30, 50, 30]);
            const confirmed = window.confirm("¿Seguro que quieres cerrar sesión?");
            if (!confirmed) return;
            signOutBtn.disabled = true;
            const span = signOutBtn.querySelector("span");
            if (span) span.textContent = "Cerrando sesión...";
            setTimeout(() => { signOutBtn.disabled = false; if (span) span.textContent = "Cerrar sesión"; }, 1200);
        });
    }

    function bindGlobalAccessibility() {
        const hcToggle = document.getElementById("high-contrast");
        const largeToggle = document.getElementById("large-text");
        const subtitlesToggle = document.getElementById("subtitles");
        const hapticToggle = document.getElementById("haptic");

        hcToggle?.addEventListener("change", (e) => { setStorage("high-contrast", e.target.checked ? "true" : "false"); applyA11y(); });
        largeToggle?.addEventListener("change", (e) => { setStorage("large-text", e.target.checked ? "true" : "false"); applyA11y(); });
        subtitlesToggle?.addEventListener("change", (e) => { setStorage("subtitles", e.target.checked ? "true" : "false"); applyA11y(); });
        hapticToggle?.addEventListener("change", (e) => { setStorage("haptic", e.target.checked ? "true" : "false"); });

        window.addEventListener("storage", (event) => {
            if (["high-contrast", "large-text", "subtitles", "haptic"].includes(event.key)) applyA11y();
        });
        window.addEventListener("pageshow", applyA11y);
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") applyA11y(); });
    }

    function bindNavTransitions() {
        document.querySelectorAll(".bottom-nav .nav-item, .nav .nav-item").forEach((navItem) => {
            navItem.addEventListener("click", (event) => {
                const href = navItem.getAttribute("href");
                if (!href) return;
                const target = new URL(href, window.location.href);
                if (target.pathname === window.location.pathname) return;
                event.preventDefault();
                withSpinner(() => { window.location.href = target.href; });
            });
        });
    }

    function init() {
        applyA11y();
        setNavActive();
        bindNavTransitions();
        bindGlobalAccessibility();
        if (page === "feed") setupFeedPage();
        if (page === "actions") setupActionsPage();
        if (page === "challenges") setupChallengesPage();
        if (page === "profile") setupProfilePage();
    }

    init();
});
