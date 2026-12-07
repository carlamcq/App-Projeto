
/* ==========================================
   NUA — CONTROLE DO VÍDEO DA CAPA
   ========================================== */

(() => {

    const hero = document.querySelector(".nua-hero");

    const video = hero?.querySelector(".nua-hero__video");

    const control = hero?.querySelector(".nua-hero__video-control");

    if (!hero || !video || !control) return;


    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const params = new URLSearchParams(
        window.location.search
    );

    const navigation = performance
        .getEntriesByType("navigation")[0];


    // NÃO REPETE A ANIMAÇÃO AO VOLTAR DE UM PRODUTO

    const returning =
        navigation?.type === "back_forward" ||
        params.has("restoreProduct") ||
        params.has("wipeIn") ||
        location.hash === "#produtos";


    // ANIMAÇÃO DE ENTRADA

    if (!returning && !reducedMotion.matches) {

        requestAnimationFrame(() => {

            hero.classList.add("is-arriving");

        });

    }


    let pausedByVisitor = reducedMotion.matches;


    // ATUALIZA TEXTO DO BOTÃO

    function updateControl() {

        const isPlaying = !video.paused;

        control.textContent = isPlaying
            ? "PAUSAR FILME"
            : "REPRODUZIR FILME";

        control.setAttribute(
            "aria-label",
            isPlaying ? "Pausar filme" : "Reproduzir filme"
        );

    }


    // TENTA REPRODUZIR

    async function tryPlay() {

        try {

            await video.play();

        } catch (_) {

            updateControl();

        }

    }


    // EVENTOS DO VÍDEO

    video.addEventListener("play", updateControl);

    video.addEventListener("pause", updateControl);

    video.addEventListener("error", () => {

        control.textContent = "VÍDEO INDISPONÍVEL";

        control.disabled = true;

    });


    // BOTÃO PAUSAR / REPRODUZIR

    control.addEventListener("click", () => {

        if (video.paused) {

            pausedByVisitor = false;

            tryPlay();

        } else {

            pausedByVisitor = true;

            video.pause();

        }

    });


    // PAUSA AO DESCER ATÉ OS PRODUTOS

    if ("IntersectionObserver" in window) {

        new IntersectionObserver(([entry]) => {

            if (entry.isIntersecting) {

                if (!pausedByVisitor) {

                    tryPlay();

                }

            } else {

                video.pause();

            }

        }, {

            threshold: .12

        }).observe(hero);

    }


    // INICIALIZAÇÃO

    if (pausedByVisitor) {

        video.pause();

    } else {

        tryPlay();

    }

    updateControl();

})();
