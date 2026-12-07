document.addEventListener("DOMContentLoaded", () => {
    const welcomeView = document.getElementById("ceWelcomeView");
    const workspace = document.getElementById("ceWorkspace");
    const toast = document.getElementById("ceToast");
    let toastTimer = null;

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
    }

    // Datos de ejemplo para Segmento 1 (Estudiantes y recién egresados)
    const seg1Jobs = [
        {
            id: "j1",
            title: "Practicante Preprofesional de Ingeniería de Sistemas",
            company: "InnovaPeru Digital",
            deadline: "Cierra en 2 días (Miércoles 18:00)",
            urgent: true,
            match: true,
            modality: "Híbrido · Lima",
            reqs: [
                { text: "Estudiante de 7.º ciclo en adelante (Cumples ✓)", ok: true },
                { text: "Conocimientos básicos de SQL y lógica (Cumples ✓)", ok: true },
                { text: "Disponibilidad 30 h/semana (Cumples ✓)", ok: true }
            ]
        },
        {
            id: "j2",
            title: "Asistente Junior de Experiencia de Usuario (UX)",
            company: "AyniLab Studio",
            deadline: "Cierra en 5 días (Sábado)",
            urgent: false,
            match: true,
            modality: "100% Remoto",
            reqs: [
                { text: "Egresado o último año de Sistemas / Diseño (Cumples ✓)", ok: true },
                { text: "Manejo básico de Figma o prototipado (Cumples ✓)", ok: true }
            ]
        },
        {
            id: "j3",
            title: "Analista Senior de Arquitectura Cloud",
            company: "Banco MacroSur",
            deadline: "Cierra en 4 días",
            urgent: false,
            match: false,
            modality: "Presencial · San Isidro",
            reqs: [
                { text: "Título universitario registrado (No cumples aún ✕)", ok: false },
                { text: "3 años de experiencia en AWS (No cumples aún ✕)", ok: false }
            ]
        }
    ];

    // Datos de reconversión para Segmento 2
    const transferMap = {
        admin: [
            { role: "Analista de Procesos y Mejora Continua", affinity: "91% afinidad", reason: "Aprovecha tu control operativo, KPIs y coordinación de equipos." },
            { role: "Product Owner Junior / Gestión Ágil", affinity: "84% afinidad", reason: "Tu priorización de tareas y trato con áreas internas se transfiere directo." }
        ],
        edu: [
            { role: "Especialista en Capacitación Corporativa y Onboarding", affinity: "94% afinidad", reason: "Tu diseño de sesiones y comunicación clara encajan sin barreras." },
            { role: "Investigador UX (UX Researcher) Junior", affinity: "82% afinidad", reason: "Tu habilidad para entrevistar, observar y sintetizar hallazgos es clave." }
        ],
        dev: [
            { role: "Analista Funcional / Ingeniería de Requisitos", affinity: "93% afinidad", reason: "Tu base técnica facilita traducir necesidades del usuario a soluciones." },
            { role: "Especialista de Calidad y Usabilidad (QA / UX)", affinity: "88% afinidad", reason: "Detectas fallos de flujo y mejoras de experiencia con rapidez." }
        ]
    };

    const segMeta = {
        seg1: {
            roleTag: "Segmento 1 · Estudiantes y egresados",
            kicker: "INTERFAZ 1 · ARQUITECTURA DE INFORMACIÓN Y PREVENCIÓN DE ERRORES",
            title: "Estudiantes universitarios y recién egresados"
        },
        seg2: {
            roleTag: "Segmento 2 · Profesionales y reconversión",
            kicker: "INTERFAZ 2 · COMPARACIÓN MULTI-CRITERIO Y TRAZABILIDAD",
            title: "Profesionales con experiencia y reconversión laboral"
        },
        seg3: {
            roleTag: "Segmento 3 · Accesibilidad y privacidad",
            kicker: "INTERFAZ 3 · DISEÑO INCLUSIVO, VOZ Y CONTROL DE DATOS",
            title: "Modo guiado, accesibilidad y control de privacidad"
        }
    };

    function openSegment(segKey) {
        if (!segMeta[segKey]) return;
        welcomeView.hidden = true;
        workspace.hidden = false;

        document.querySelectorAll(".ce-seg-view").forEach(el => {
            el.hidden = el.id !== "view-" + segKey;
        });

        document.querySelectorAll("[data-nav-segment]").forEach(btn => {
            const active = btn.getAttribute("data-nav-segment") === segKey;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-current", active ? "page" : "false");
        });

        document.getElementById("ceCurrentRoleTag").textContent = segMeta[segKey].roleTag;
        document.getElementById("ceTopKicker").textContent = segMeta[segKey].kicker;
        document.getElementById("ceTopTitle").textContent = segMeta[segKey].title;
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document.querySelectorAll("[data-select-segment], [data-nav-segment]").forEach(btn => {
        btn.addEventListener("click", () => {
            const seg = btn.getAttribute("data-select-segment") || btn.getAttribute("data-nav-segment");
            openSegment(seg);
        });
    });

    document.getElementById("btnBackWelcome")?.addEventListener("click", () => {
        workspace.hidden = true;
        welcomeView.hidden = false;
    });

    // Renderizar vacantes Segmento 1
    function renderSeg1Jobs() {
        const container = document.getElementById("seg1JobsContainer");
        if (!container) return;
        const onlyMatch = document.getElementById("chkOnlyMatchSeg1")?.checked ?? true;
        const deadlineFilter = document.getElementById("filterDeadlineSeg1")?.value || "all";
        const query = (document.getElementById("ceGlobalSearch")?.value || "").toLowerCase().trim();

        const filtered = seg1Jobs.filter(job => {
            if (onlyMatch && !job.match) return false;
            if (deadlineFilter === "urgent" && !job.urgent) return false;
            if (query && !job.title.toLowerCase().includes(query) && !job.company.toLowerCase().includes(query)) return false;
            return true;
        });

        if (filtered.length === 0) {
            container.innerHTML = `<div class="ce-info-note"><span>No hay vacantes con ese filtro. Puedes desactivar el filtro de compatibilidad o limpiar la búsqueda para ver todo el catálogo.</span></div>`;
            return;
        }

        container.innerHTML = filtered.map(job => `
            <article class="ce-job-card">
                <div class="ce-card-head">
                    <span class="ce-badge ${job.urgent ? "ce-badge-amber" : "ce-badge-navy"}">⏰ ${job.deadline}</span>
                    <span class="ce-badge ${job.match ? "ce-badge-green" : "ce-badge-red"}">${job.match ? "Requisitos cumplidos" : "Falta requisito clave"}</span>
                </div>
                <h4>${job.title}</h4>
                <p style="font-size:0.88rem;color:var(--ce-muted);">${job.company} · ${job.modality}</p>
                <ul class="ce-req-list">
                    ${job.reqs.map(r => `<li><span style="color:${r.ok ? "var(--ce-green)" : "var(--ce-red)"};font-weight:700;">${r.ok ? "✓" : "✕"}</span><span>${r.text}</span></li>`).join("")}
                </ul>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px;">
                    <button type="button" class="ce-btn ce-btn-soft ce-btn-sm ce-btn-pill" data-remind-job="${job.title}">
                        🔔 Recordar cierre
                    </button>
                    <button type="button" class="ce-btn ${job.match ? "ce-btn-amber" : "ce-btn-outline"} ce-btn-sm ce-btn-pill" data-verify-apply="${job.id}">
                        ${job.match ? "Postular con perfil guardado" : "Ver por qué no cumple"}
                    </button>
                </div>
            </article>
        `).join("");

        container.querySelectorAll("[data-remind-job]").forEach(b => {
            b.addEventListener("click", () => {
                showToast("Recordatorio de fecha límite activado para: " + b.getAttribute("data-remind-job"));
            });
        });

        container.querySelectorAll("[data-verify-apply]").forEach(b => {
            b.addEventListener("click", () => {
                const job = seg1Jobs.find(j => j.id === b.getAttribute("data-verify-apply"));
                if (!job) return;
                if (!job.match) {
                    openModal(
                        "Prevención de error antes de postular",
                        `<p>Detectamos que aún no cumples los requisitos indispensables para <strong>${job.title}</strong>. Te evitamos completar un formulario en vano.</p>
                         <p style="margin-top:8px;">Puedes revisar la <strong>Ruta de competencias</strong> abajo para prepararte.</p>`,
                        `<button type="button" class="ce-btn ce-btn-navy ce-btn-sm ce-btn-pill" id="modalOkBtn">Entendido</button>`
                    );
                    document.getElementById("modalOkBtn")?.addEventListener("click", closeModal);
                } else {
                    localStorage.setItem("ce_last_job", job.title + " — " + job.company);
                    window.location.href = "confirmacion.html?puesto=" + encodeURIComponent(job.title + " — " + job.company);
                }
            });
        });
    }

    renderSeg1Jobs();

    document.getElementById("btnToggleAiSeg1")?.addEventListener("click", () => {
        const box = document.getElementById("seg1AiControls");
        if (box) box.hidden = !box.hidden;
    });

    document.getElementById("btnApplySeg1Filter")?.addEventListener("click", () => {
        renderSeg1Jobs();
        showToast("Criterios de recomendación actualizados por ti.");
    });

    document.getElementById("filterDeadlineSeg1")?.addEventListener("change", renderSeg1Jobs);
    document.getElementById("ceGlobalSearch")?.addEventListener("input", renderSeg1Jobs);

    // Reconversión Segmento 2
    function renderSeg2Transfer() {
        const sel = document.getElementById("sectorOriginSelect");
        const box = document.getElementById("seg2TransferResult");
        if (!sel || !box) return;
        const items = transferMap[sel.value] || transferMap.admin;
        box.innerHTML = items.map(it => `
            <div class="ce-job-card">
                <div class="ce-card-head">
                    <span class="ce-badge ce-badge-green">${it.affinity}</span>
                    <span class="ce-badge ce-badge-navy">Sector afín</span>
                </div>
                <h4>${it.role}</h4>
                <p style="font-size:0.88rem;color:var(--ce-muted);">${it.reason}</p>
            </div>
        `).join("");
    }

    renderSeg2Transfer();
    document.getElementById("sectorOriginSelect")?.addEventListener("change", renderSeg2Transfer);

    document.querySelectorAll("[data-apply-job]").forEach(btn => {
        btn.addEventListener("click", () => {
            const role = btn.getAttribute("data-apply-job");
            openModal(
                "Confirmar postulación sin repetir datos",
                `<p>Vas a postular a <strong>${role}</strong> usando tu CV y perfil ya verificados en Conecta Empleo.</p>
                 <p style="margin-top:8px;color:var(--ce-muted);">No se enviarán postulaciones duplicadas.</p>`,
                `<button type="button" class="ce-btn ce-btn-outline ce-btn-sm ce-btn-pill" id="cancelApplyModal">Revisar antes</button>
                 <button type="button" class="ce-btn ce-btn-amber ce-btn-sm ce-btn-pill" id="confirmApplyModal">Confirmar envío</button>`
            );
            document.getElementById("cancelApplyModal")?.addEventListener("click", closeModal);
            document.getElementById("confirmApplyModal")?.addEventListener("click", () => {
                localStorage.setItem("ce_last_job", role);
                window.location.href = "confirmacion.html?puesto=" + encodeURIComponent(role);
            });
        });
    });

    // Segmento 3: Tamaño de texto, lectura y confirmación de privacidad
    document.getElementById("btnSeg3LargeText")?.addEventListener("click", () => {
        document.body.classList.toggle("is-large-text");
        showToast(document.body.classList.contains("is-large-text") ? "Tamaño de texto ampliado activado." : "Tamaño de texto estándar restaurado.");
    });

    document.getElementById("btnSeg3ReadAloud")?.addEventListener("click", () => {
        const text = document.getElementById("seg3SummaryText")?.innerText || "";
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = "es-PE";
            window.speechSynthesis.speak(utter);
            showToast("Leyendo resumen en voz alta…");
        } else {
            showToast("Tu navegador no soporta lectura por voz.");
        }
    });

    document.getElementById("btnConfirmSeg3")?.addEventListener("click", () => {
        const docs = document.getElementById("privDocs")?.checked ? "Compartidos bajo autorización" : "Privados (no compartidos)";
        const contact = document.getElementById("privContact")?.checked ? "Ocultos hasta entrevista" : "Visibles al postular";
        openModal(
            "Revisión antes de guardar privacidad",
            `<ul class="ce-req-list">
                <li><strong>Documentos académicos:</strong> ${docs}</li>
                <li><strong>Teléfono y correo:</strong> ${contact}</li>
             </ul>`,
            `<button type="button" class="ce-btn ce-btn-outline ce-btn-sm ce-btn-pill" id="cancelPriv">Volver a editar</button>
             <button type="button" class="ce-btn ce-btn-amber ce-btn-sm ce-btn-pill" id="savePriv">Guardar y generar constancia</button>`
        );
        document.getElementById("cancelPriv")?.addEventListener("click", closeModal);
        document.getElementById("savePriv")?.addEventListener("click", () => {
            window.location.href = "confirmacion.html?tipo=privacidad";
        });
    });

    // Glosario rápido y botones toast
    document.getElementById("btnOpenGlossary")?.addEventListener("click", () => {
        openModal(
            "Glosario rápido de expresiones laborales",
            `<ul class="ce-req-list">
                <li><strong>Stack tecnológico:</strong> conjunto de herramientas o lenguajes que usa el equipo.</li>
                <li><strong>KPI:</strong> indicador numérico para medir resultados de un área.</li>
                <li><strong>Modalidad híbrida:</strong> combinación de días presenciales y días remotos.</li>
             </ul>`,
            `<a href="recursos.html" class="ce-btn ce-btn-navy ce-btn-sm ce-btn-pill">Ver guía completa</a>`
        );
    });

    document.querySelectorAll("[data-toast-msg]").forEach(btn => {
        btn.addEventListener("click", () => showToast(btn.getAttribute("data-toast-msg")));
    });

    // Modal helpers
    const modal = document.getElementById("ceModal");
    function openModal(title, bodyHtml, actionsHtml) {
        if (!modal) return;
        document.getElementById("ceModalTitle").textContent = title;
        document.getElementById("ceModalBody").innerHTML = bodyHtml;
        document.getElementById("ceModalActions").innerHTML = actionsHtml || "";
        modal.hidden = false;
    }
    function closeModal() {
        if (modal) modal.hidden = true;
    }
    document.getElementById("ceModalClose")?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
});
