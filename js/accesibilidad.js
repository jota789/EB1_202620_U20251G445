document.addEventListener("DOMContentLoaded", () => {
    const toggleContrast = () => {
        document.body.classList.toggle("is-high-contrast");
        localStorage.setItem("ce_hc", document.body.classList.contains("is-high-contrast") ? "1" : "0");
    };

    if (localStorage.getItem("ce_hc") === "1") {
        document.body.classList.add("is-high-contrast");
    }

    document.getElementById("btnDockContrast")?.addEventListener("click", toggleContrast);
    document.getElementById("btnToggleContrastTop")?.addEventListener("click", toggleContrast);

    // Lectura en voz alta (Web Speech API - SpeechSynthesis)
    document.getElementById("btnDockRead")?.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) return;
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            return;
        }
        const mainText = document.querySelector("main")?.innerText || document.body.innerText;
        const utter = new SpeechSynthesisUtterance(mainText.slice(0, 900));
        utter.lang = "es-PE";
        window.speechSynthesis.speak(utter);
    });

    // Reconocimiento de voz básico (Web Speech API - SpeechRecognition)
    const voiceBtn = document.getElementById("btnDockVoice");
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (voiceBtn && SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = "es-PE";
        rec.interimResults = false;
        voiceBtn.addEventListener("click", () => {
            try {
                rec.start();
                voiceBtn.textContent = "🎙️ Escuchando…";
            } catch (_) {}
        });
        rec.onresult = (event) => {
            const cmd = (event.results[0][0].transcript || "").toLowerCase();
            if (cmd.includes("estudiante") || cmd.includes("uno")) {
                document.querySelector('[data-nav-segment="seg1"], [data-select-segment="seg1"]')?.click();
            } else if (cmd.includes("profesional") || cmd.includes("dos") || cmd.includes("comparar")) {
                document.querySelector('[data-nav-segment="seg2"], [data-select-segment="seg2"]')?.click();
            } else if (cmd.includes("privacidad") || cmd.includes("tres") || cmd.includes("accesibilidad")) {
                document.querySelector('[data-nav-segment="seg3"], [data-select-segment="seg3"]')?.click();
            } else if (cmd.includes("contraste")) {
                toggleContrast();
            }
        };
        rec.onend = () => {
            voiceBtn.textContent = "🎙️ Voz";
        };
    } else if (voiceBtn) {
        voiceBtn.addEventListener("click", () => {
            alert("Comandos de voz disponibles en navegadores compatibles: di 'Segmento uno', 'Comparar' o 'Privacidad'.");
        });
    }
});
