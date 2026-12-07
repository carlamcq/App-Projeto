// ========================================
// NUA — CARROSSEL DE CINCO PRODUTOS
// ========================================

const products = Array.from(document.querySelectorAll(".product"));

const leftArrow = document.querySelector(".arrow-left");
const rightArrow = document.querySelector(".arrow-right");

const positionClasses = [
    "product-far-left",
    "product-left",
    "product-center",
    "product-right",
    "product-far-right"
];


// ========================================
// SALVA A POSIÇÃO AO ABRIR UM PRODUTO
// ========================================

const nativeBackStorageKey = "nua-native-back";

let leavingForProductDetail = false;
let hiddenZoomProduct = null;


function saveNativeBackPosition(productIndex, scrollY) {

    const position = {
        product: productIndex,
        scrollY
    };

    if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
    }

    try {
        window.sessionStorage.setItem(
            nativeBackStorageKey,
            JSON.stringify(position)
        );
    } catch (_) {
        // Continua funcionando sem armazenamento.
    }

    try {

        const oldState = window.history.state;

        const state =
            oldState && typeof oldState === "object"
                ? { ...oldState }
                : {};

        state.nuaReturn = position;

        window.history.replaceState(
            state,
            "",
            window.location.href
        );

    } catch (_) {
        // Alguns arquivos locais têm restrições.
    }

}


function readNativeBackPosition() {

    const savedInHistory = window.history.state?.nuaReturn;

    if (
        savedInHistory &&
        typeof savedInHistory === "object"
    ) {
        return savedInHistory;
    }

    try {

        return JSON.parse(
            window.sessionStorage.getItem(nativeBackStorageKey)
        );

    } catch (_) {

        return null;

    }

}


function isBackForwardNavigation() {

    const entry =
        window.performance.getEntriesByType("navigation")[0];

    return Boolean(
        entry && entry.type === "back_forward"
    );

}


// ========================================
// TRANSIÇÃO NATIVA DE RETORNO
// ========================================

if (document.body.classList.contains("atma-page")) {

    window.addEventListener("pageswap", (event) => {

        const destination = event.activation?.entry?.url;

        if (
            !event.viewTransition ||
            !destination ||
            event.activation?.navigationType !== "traverse"
        ) {
            return;
        }

        const targetPath = new URL(destination).pathname;

        if (/\/index\.html$/i.test(targetPath)) {
            event.viewTransition.types.add("nua-return");
        }

    });

}


if (products.length) {

    window.addEventListener("pageswap", (event) => {

        const destination = event.activation?.entry?.url;

        if (!event.viewTransition || !destination) {
            return;
        }

        if (
            /\/(atma|holos|philia|solara|syna|sporos)\.html$/i.test(
                new URL(destination).pathname
            )
        ) {
            event.viewTransition.skipTransition();
        }

    });

}


// ========================================
// LIMPA O ZOOM AO SAIR DA HOME
// ========================================

if (products.length) {

    window.addEventListener("pagehide", () => {

        if (!leavingForProductDetail) {
            return;
        }

        if (hiddenZoomProduct) {

            hiddenZoomProduct.style.visibility = "";

            hiddenZoomProduct = null;

        }

        document.documentElement.classList.add("wipe-arrival");

        document.querySelectorAll(
            ".atma-transition-curtain"
        ).forEach((curtain) => {
            curtain.remove();
        });

    });

}


// ========================================
// INÍCIO DAS PÁGINAS DE PRODUTO
// ========================================

if (
    document.body.classList.contains("atma-page") &&
    new URLSearchParams(window.location.search).has("returnProduct")
) {

    if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
    }

    const root = document.documentElement;

    const originalScrollBehavior =
        root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";

    window.scrollTo(0, 0);

    window.addEventListener(
        "pageshow",
        () => {

            window.scrollTo(0, 0);

            root.style.scrollBehavior =
                originalScrollBehavior;

        },
        { once: true }
    );

}


// ========================================
// PRODUTO INICIAL
// ========================================

const initialParams =
    new URLSearchParams(window.location.search);

const nativeBackOnLoad =
    isBackForwardNavigation()
        ? readNativeBackPosition()
        : null;

const initialProduct = Number(
    initialParams.has("restoreProduct")
        ? initialParams.get("restoreProduct")
        : nativeBackOnLoad?.product
);


let currentProduct =
    Number.isInteger(initialProduct) &&
    initialProduct >= 0 &&
    initialProduct < products.length
        ? initialProduct
        : 0;


// RESTAURA A ROLAGEM AO VOLTAR

if (products.length && nativeBackOnLoad) {

    const y = Number(nativeBackOnLoad.scrollY);

    if (Number.isFinite(y) && y >= 0) {

        const root = document.documentElement;

        const oldBehavior = root.style.scrollBehavior;

        root.style.scrollBehavior = "auto";

        window.scrollTo(0, y);

        root.style.scrollBehavior = oldBehavior;

    }

}


// ========================================
// ORGANIZA AS POSIÇÕES DOS PRODUTOS
// ========================================

function updateProducts() {

    const total = products.length;


    products.forEach((product, index) => {

        product.classList.remove(...positionClasses);


        let distance =
            (index - currentProduct + total) % total;


        if (distance > Math.floor(total / 2)) {

            distance -= total;

        }


        const positionByDistance = {

            "-2": "product-far-left",

            "-1": "product-left",

            "0": "product-center",

            "1": "product-right",

            "2": "product-far-right"

        };


        const position = positionByDistance[distance];


        if (position) {

            product.classList.add(position);

        }

    });


    // REINICIA A POSIÇÃO DO HOVER

    document.querySelectorAll(
        ".product-media-link"
    ).forEach((link) => {

        link.tabIndex = 0;

        link.classList.remove("is-hovering");

        link.style.setProperty("--hover-x", "0px");

        link.style.setProperty("--hover-y", "0px");

    });


    // ESCONDE AS ETIQUETAS

    document.querySelectorAll(
        ".product-hover-label"
    ).forEach((label) => {

        label.classList.remove("is-visible");

    });

}


// ========================================
// HOVER — MOVIMENTO COM O CURSOR
// ========================================

const hoverLinks =
    document.querySelectorAll(".product-media-link");

const precisePointer =
    window.matchMedia("(hover: hover) and (pointer: fine)");


hoverLinks.forEach((link) => {

    const label =
        link.querySelector(".product-hover-label");

    if (!label) {
        return;
    }


    // COLOCA A ETIQUETA FORA DA EMBALAGEM

    document.body.appendChild(label);


    // POSICIONA A ETIQUETA AO LADO DO CURSOR

    function positionLabel(clientX, clientY) {

        const gap = 22;

        const edge = 12;

        const width = label.offsetWidth;

        const height = label.offsetHeight;


        let x = clientX + gap;


        if (
            x + width + edge >
            window.innerWidth
        ) {

            x = clientX - width - gap;

        }


        const maxX = Math.max(
            edge,
            window.innerWidth - width - edge
        );


        const maxY = Math.max(
            edge,
            window.innerHeight - height - edge
        );


        x = Math.max(
            edge,
            Math.min(maxX, x)
        );


        const y = Math.max(
            edge,
            Math.min(
                maxY,
                clientY - height / 2
            )
        );


        label.style.left =
            `${x.toFixed(1)}px`;


        label.style.top =
            `${y.toFixed(1)}px`;

    }


    // MOUSE SOBRE O PRODUTO

    if (precisePointer.matches) {

        link.addEventListener("pointerenter", (event) => {

            positionLabel(
                event.clientX,
                event.clientY
            );

            link.classList.add("is-hovering");

            label.classList.add("is-visible");

        });


        // ACOMPANHA O MOVIMENTO DO MOUSE

        link.addEventListener("pointermove", (event) => {

            if (!link.classList.contains("is-hovering")) {
                return;
            }


            const productRect =
                link.closest(".product").getBoundingClientRect();


            const normalizedX = Math.max(
                -1,
                Math.min(
                    1,
                    (event.clientX - productRect.left) /
                    productRect.width * 2 - 1
                )
            );


            const normalizedY = Math.max(
                -1,
                Math.min(
                    1,
                    (event.clientY - productRect.top) /
                    productRect.height * 2 - 1
                )
            );


            link.style.setProperty(
                "--hover-x",
                `${(normalizedX * 14).toFixed(1)}px`
            );


            link.style.setProperty(
                "--hover-y",
                `${(normalizedY * 11).toFixed(1)}px`
            );


            positionLabel(
                event.clientX,
                event.clientY
            );

        });


        // MOUSE SAI DA EMBALAGEM

        link.addEventListener("pointerleave", () => {

            link.classList.remove("is-hovering");

            label.classList.remove("is-visible");

            link.style.setProperty(
                "--hover-x",
                "0px"
            );

            link.style.setProperty(
                "--hover-y",
                "0px"
            );

        });

    }


    // ACESSIBILIDADE PELO TECLADO

    link.addEventListener("focus", () => {

        const rect = link.getBoundingClientRect();

        positionLabel(
            rect.right - 25,
            rect.top + rect.height / 2
        );

        label.classList.add("is-visible");

    });


    link.addEventListener("blur", () => {

        label.classList.remove("is-visible");

    });

});


// ========================================
// TRANSIÇÃO DE ZOOM AO CLICAR NO PRODUTO
// ========================================

hoverLinks.forEach((productLink) => {

    productLink.addEventListener("click", (event) => {

        // PRESERVA ABERTURA EM NOVA ABA

        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }


        event.preventDefault();


        const destination = new URL(productLink.href);

        const product =
            productLink.closest(".product");

        const image =
            productLink.querySelector("img");


        const reducedMotion =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;


        // SALVA O PRODUTO CLICADO

        const productIndex =
            products.indexOf(product);

        const currentScrollY =
            Math.round(window.scrollY);


        destination.searchParams.set(
            "returnY",
            String(currentScrollY)
        );

        destination.searchParams.set(
            "returnProduct",
            String(productIndex)
        );


        saveNativeBackPosition(
            productIndex,
            currentScrollY
        );


        leavingForProductDetail = true;


        if (reducedMotion) {

            window.location.assign(destination.href);

            return;

        }


        // CAPTURA A POSIÇÃO EXATA DA EMBALAGEM

        const productStyle =
            getComputedStyle(product);

        const linkStyle =
            getComputedStyle(productLink);

        const imageStyle =
            getComputedStyle(image);


        const stageRect =
            product.offsetParent.getBoundingClientRect();


        const layoutLeft =
            stageRect.left +
            parseFloat(productStyle.left);


        const layoutTop =
            stageRect.top +
            parseFloat(productStyle.top);


        // CRIA A CAMADA DE TRANSIÇÃO

        const curtain =
            document.createElement("div");

        curtain.className =
            "atma-transition-curtain";

        curtain.setAttribute(
            "aria-hidden",
            "true"
        );


        // CLONA A EMBALAGEM NA POSIÇÃO ATUAL

        const flyingProduct =
            product.cloneNode(true);

        flyingProduct.classList.add(
            "atma-transition-product"
        );


        flyingProduct.querySelector(
            ".product-name"
        )?.remove();


        const flyingLink =
            flyingProduct.querySelector(
                ".product-media-link"
            );


        const flyingImage =
            flyingLink.querySelector("img");


        flyingImage.alt = "";


        // PRESERVA EVENTUAIS CAMADAS DE CANVAS

        const originalCanvas =
            productLink.querySelector(
                ".philia-label-canvas"
            );

        const flyingCanvas =
            flyingLink.querySelector(
                ".philia-label-canvas"
            );


        if (
            originalCanvas &&
            flyingCanvas &&
            originalCanvas.width
        ) {

            flyingCanvas.width =
                originalCanvas.width;

            flyingCanvas.height =
                originalCanvas.height;

            flyingCanvas.getContext("2d").drawImage(
                originalCanvas,
                0,
                0
            );

        }


        // CONGELA A FLUTUAÇÃO NO FRAME DO CLIQUE

        const originalPackage =
            productLink.querySelector(
                ".philia-package"
            );


        const flyingPackage =
            flyingLink.querySelector(
                ".philia-package"
            );


        if (originalPackage && flyingPackage) {

            const packageTransform =
                getComputedStyle(originalPackage).transform;


            flyingPackage.style.animation = "none";

            flyingPackage.style.transform =
                packageTransform;

        }


        // REPRODUZ EXATAMENTE A POSIÇÃO ORIGINAL

        Object.assign(flyingProduct.style, {

            left: `${layoutLeft}px`,

            top: `${layoutTop}px`,

            width: productStyle.width,

            height: productStyle.height,

            transform: productStyle.transform,

            transformOrigin: productStyle.transformOrigin,

            opacity: productStyle.opacity,

            filter: productStyle.filter,

            transition: "none"

        });


        Object.assign(flyingLink.style, {

            transform: linkStyle.transform,

            transition: "none"

        });


        Object.assign(flyingImage.style, {

            animation: "none",

            transform: imageStyle.transform,

            filter: imageStyle.filter,

            transition: "none"

        });


        curtain.appendChild(flyingProduct);

        document.body.appendChild(curtain);


        // ESCONDE O PRODUTO ORIGINAL

        product.style.visibility = "hidden";

        hiddenZoomProduct = product;

        productLink.tabIndex = -1;


        // ENCONTRA A POSIÇÃO FINAL DO ZOOM

        const targetProbe =
            document.createElement("div");


        targetProbe.className =
            "detail-transition-target";


        targetProbe.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.appendChild(targetProbe);


        const target =
            targetProbe.getBoundingClientRect();


        targetProbe.remove();


        // ANIMA O PRODUTO PARA A FRENTE

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                curtain.classList.add("is-active");


                const ease =
                    "cubic-bezier(.22, 1, .36, 1)";


                const duration = "1.3s";


                flyingProduct.style.transition = [

                    `left ${duration} ${ease}`,

                    `top ${duration} ${ease}`,

                    `width ${duration} ${ease}`,

                    `height ${duration} ${ease}`,

                    `transform ${duration} ${ease}`,

                    `opacity ${duration} ${ease}`,

                    `filter ${duration} ${ease}`

                ].join(", ");


                flyingLink.style.transition =
                    `transform ${duration} ${ease}`;


                flyingImage.style.transition =
                    `transform ${duration} ${ease}`;


                Object.assign(flyingProduct.style, {

                    left: `${target.left}px`,

                    top: `${target.top}px`,

                    width: `${target.width}px`,

                    height: `${target.height}px`,

                    transform: "none",

                    opacity: "1",

                    filter: "none"

                });


                flyingLink.style.transform = "none";

                flyingImage.style.transform = "none";


                if (flyingPackage) {

                    flyingPackage.style.transition =
                        `transform ${duration} ${ease}`;

                    flyingPackage.style.transform = "none";

                }

            });

        });


        // ABRE A NOVA PÁGINA DEPOIS DO ZOOM

        let isNavigating = false;


        const openDetailPage = () => {

            if (isNavigating) {
                return;
            }

            isNavigating = true;

            window.location.assign(destination.href);

        };


        flyingProduct.addEventListener(
            "transitionend",
            (transitionEvent) => {

                if (
                    transitionEvent.target === flyingProduct &&
                    transitionEvent.propertyName === "top"
                ) {

                    window.setTimeout(
                        openDetailPage,
                        70
                    );

                }

            }
        );


        // PROTEÇÃO PARA TRANSIÇÕES INTERROMPIDAS

        window.setTimeout(
            openDetailPage,
            1750
        );

    });

});


// ========================================
// VOLTAR DAS PÁGINAS DE PRODUTO
// ========================================

const detailBackLinks =
    document.querySelectorAll(
        '.atma-back, .atma-ending a[href*="index.html"]'
    );


detailBackLinks.forEach((backLink) => {

    backLink.addEventListener("click", (event) => {

        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }


        event.preventDefault();


        const params =
            new URLSearchParams(window.location.search);


        const destination =
            new URL("index.html", window.location.href);


        destination.hash = "produtos";


        // POSIÇÃO ORIGINAL

        const returnY =
            Number(params.get("returnY"));


        if (
            params.has("returnY") &&
            Number.isFinite(returnY) &&
            returnY >= 0
        ) {

            destination.searchParams.set(
                "restoreY",
                String(Math.round(returnY))
            );

        }


        // PRODUTO ORIGINAL

        const returnProduct =
            Number(params.get("returnProduct"));


        if (
            params.has("returnProduct") &&
            Number.isInteger(returnProduct) &&
            returnProduct >= 0
        ) {

            destination.searchParams.set(
                "restoreProduct",
                String(returnProduct)
            );

        }


        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            window.location.assign(destination.href);

            return;

        }


        destination.searchParams.set(
            "wipeIn",
            "1"
        );


        // FAIXA DE TRANSIÇÃO

        const wipe =
            document.createElement("div");


        wipe.className = "return-wipe";


        wipe.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.appendChild(wipe);


        let navigated = false;


        const goHome = () => {

            if (navigated) {
                return;
            }

            navigated = true;

            window.location.assign(destination.href);

        };


        wipe.addEventListener(
            "transitionend",
            (transitionEvent) => {

                if (
                    transitionEvent.target === wipe &&
                    transitionEvent.propertyName === "transform"
                ) {

                    goHome();

                }

            }
        );


        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                wipe.classList.add("is-covering");

            });

        });


        window.setTimeout(
            goHome,
            1200
        );

    });

});


// ========================================
// RETORNO PELO HISTÓRICO DO NAVEGADOR
// ========================================

if (document.querySelector(".product-stage")) {

    window.addEventListener("pageshow", (event) => {

        const params =
            new URLSearchParams(window.location.search);


        const returningByLink =
            params.get("wipeIn") === "1";


        const returningByBrowser =
            event.persisted ||
            isBackForwardNavigation();


        if (!returningByLink && !returningByBrowser) {
            return;
        }


        const saved = readNativeBackPosition();


        // RESTAURA O PRODUTO VISITADO

        const desiredProduct = Number(
            params.has("restoreProduct")
                ? params.get("restoreProduct")
                : saved?.product
        );


        if (
            Number.isInteger(desiredProduct) &&
            desiredProduct >= 0 &&
            desiredProduct < products.length
        ) {

            currentProduct = desiredProduct;

            updateProducts();

        }


        // RESTAURA A POSIÇÃO DA PÁGINA

        const desiredScrollY = Number(
            params.has("restoreY")
                ? params.get("restoreY")
                : saved?.scrollY
        );


        if (
            Number.isFinite(desiredScrollY) &&
            desiredScrollY >= 0
        ) {

            const root = document.documentElement;

            const previousBehavior =
                root.style.scrollBehavior;


            root.style.scrollBehavior = "auto";

            window.scrollTo(0, desiredScrollY);

            root.style.scrollBehavior =
                previousBehavior;

        }


        if (window.nuaCrossReturnActive) {
            return;
        }


        const root = document.documentElement;


        root.classList.add("wipe-arrival");

        root.classList.remove("wipe-reveal");


        let finished = false;


        const finishWipe = () => {

            if (finished) {
                return;
            }

            finished = true;

            root.classList.remove(
                "wipe-arrival",
                "wipe-reveal"
            );

        };


        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            finishWipe();

        } else {

            const onEnd = (transitionEvent) => {

                if (
                    transitionEvent.pseudoElement === "::after" &&
                    transitionEvent.propertyName === "transform"
                ) {

                    root.removeEventListener(
                        "transitionend",
                        onEnd
                    );

                    finishWipe();

                }

            };


            root.addEventListener(
                "transitionend",
                onEnd
            );


            requestAnimationFrame(() => {

                requestAnimationFrame(() => {

                    root.classList.add("wipe-reveal");

                });

            });


            window.setTimeout(() => {

                root.removeEventListener(
                    "transitionend",
                    onEnd
                );

                finishWipe();

            }, 1350);

        }


        if (returningByLink) {

            try {

                const cleanURL =
                    new URL(window.location.href);


                cleanURL.searchParams.delete("restoreY");

                cleanURL.searchParams.delete("restoreProduct");

                cleanURL.searchParams.delete("wipeIn");


                window.history.replaceState(
                    window.history.state,
                    "",
                    cleanURL.href
                );

            } catch (_) {
                // Ignora restrições de arquivos locais.
            }

        }

    });

}


// ========================================
// SETAS DO CARROSSEL
// ========================================

if (products.length && leftArrow && rightArrow) {

    updateProducts();


    // SETA DIREITA

    rightArrow.addEventListener("click", () => {

        currentProduct =
            (currentProduct + 1) % products.length;

        updateProducts();

    });


    // SETA ESQUERDA

    leftArrow.addEventListener("click", () => {

        currentProduct =
            (currentProduct - 1 + products.length) %
            products.length;

        updateProducts();

    });

}


// ========================================
// MENU DO CELULAR
// ========================================

const menuButton =
    document.querySelector(".hamburger");

const menu =
    document.querySelector(".menu");


if (menuButton && menu) {

    menuButton.addEventListener("click", () => {

        const isOpen =
            menu.classList.toggle("menu-open");


        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );


        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu" : "Abrir menu"
        );

    });


    menu.querySelectorAll("a").forEach((link) => {

        link.addEventListener("click", () => {

            menu.classList.remove("menu-open");

            menuButton.setAttribute(
                "aria-expanded",
                "false"
            );

            menuButton.setAttribute(
                "aria-label",
                "Abrir menu"
            );

        });

    });

}


// ========================================
// ENTRADA DAS LETRAS NAS PÁGINAS DAS LINHAS
// ========================================

if (
    !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches
) {

    document.querySelectorAll(
        ".atma-panel-intro h1"
    ).forEach((title) => {

        if (title.classList.contains("letter-reveal")) {
            return;
        }


        const name = title.textContent.trim();


        if (!name) {
            return;
        }


        title.setAttribute(
            "aria-label",
            name
        );


        title.textContent = "";


        Array.from(name).forEach((character, index) => {

            const mask =
                document.createElement("span");


            mask.className = "letter-mask";

            mask.setAttribute(
                "aria-hidden",
                "true"
            );


            const letter =
                document.createElement("span");


            letter.className = "letter";


            letter.style.animationDelay =
                `${(.18 + index * .12).toFixed(2)}s`;


            letter.textContent = character;


            mask.appendChild(letter);

            title.appendChild(mask);

        });


        title.classList.add("letter-reveal");

    });

}


// ========================================
// APARECIMENTO DOS TEXTOS AO ROLAR
// ========================================

const atmaCopies =
    document.querySelectorAll(".atma-copy");


if (
    atmaCopies.length &&
    "IntersectionObserver" in window &&
    !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches
) {

    const contentObserver =
        new IntersectionObserver(
            (entries, observer) => {

                entries.forEach((entry) => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-visible"
                        );

                        observer.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: .25
            }
        );


    atmaCopies.forEach((copy) => {

        copy.classList.add("before-reveal");

        contentObserver.observe(copy);

    });

}


// ========================================
// PHILIA — SUPORTE OPCIONAL A CANVAS
// ========================================

(() => {

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

    const tau = Math.PI * 2;


    function percent(styles, property, fallback) {

        const value = parseFloat(
            styles.getPropertyValue(property)
        );

        return Number.isFinite(value)
            ? value / 100
            : fallback;

    }


    // MEDE O CORPO DO FRASCO

    function measureBottle(bottle, relativeY) {

        try {

            const scan =
                document.createElement("canvas");


            const scale = Math.min(
                1,
                512 / Math.max(
                    bottle.naturalWidth,
                    bottle.naturalHeight
                )
            );


            scan.width = Math.max(
                1,
                Math.round(bottle.naturalWidth * scale)
            );


            scan.height = Math.max(
                1,
                Math.round(bottle.naturalHeight * scale)
            );


            const ctx = scan.getContext(
                "2d",
                { willReadFrequently: true }
            );


            ctx.drawImage(
                bottle,
                0,
                0,
                scan.width,
                scan.height
            );


            const cornerA =
                ctx.getImageData(0, 0, 1, 1).data[3];


            const cornerB =
                ctx.getImageData(
                    scan.width - 1,
                    0,
                    1,
                    1
                ).data[3];


            if (cornerA > 200 && cornerB > 200) {
                return null;
            }


            const rowY = Math.min(
                scan.height - 1,
                Math.max(
                    0,
                    Math.round(
                        scan.height * relativeY
                    )
                )
            );


            const pixels =
                ctx.getImageData(
                    0,
                    rowY,
                    scan.width,
                    1
                ).data;


            let first = -1;
            let last = -1;


            for (let x = 0; x < scan.width; x += 1) {

                if (pixels[x * 4 + 3] > 110) {

                    if (first === -1) {
                        first = x;
                    }

                    last = x;

                }

            }


            if (
                first < 0 ||
                last - first < scan.width * .08
            ) {
                return null;
            }


            return {

                center:
                    (first + last + 1) /
                    (2 * scan.width),

                width:
                    (last - first + 1) /
                    scan.width

            };

        } catch (_) {

            return null;

        }

    }


    // ATIVA SOMENTE EM ELEMENTOS COM data-rotating-label

    document.querySelectorAll(
        "[data-rotating-label]"
    ).forEach((wrapper) => {

        const bottle =
            wrapper.querySelector("img");


        const windowElement =
            wrapper.querySelector(".philia-label-window");


        const canvas =
            wrapper.querySelector(".philia-label-canvas");


        const context =
            canvas?.getContext(
                "2d",
                { alpha: true }
            );


        if (
            !bottle ||
            !windowElement ||
            !canvas ||
            !context
        ) {
            return;
        }


        const labelImage = new Image();

        labelImage.src =
            "imagens/rotulophilia.png";


        let angle = 0;

        let target = 0;

        let raf = 0;

        let previousFrame = 0;


        // DESENHA O RÓTULO

        function draw() {

            if (
                !labelImage.complete ||
                !labelImage.naturalWidth
            ) {
                return;
            }


            const w = canvas.width;

            const h = canvas.height;


            if (!w || !h) {
                return;
            }


            context.clearRect(
                0,
                0,
                w,
                h
            );


            const radius = w / 2;


            const originalWidthOnBottle =
                h *
                labelImage.naturalWidth /
                labelImage.naturalHeight;


            const arc = Math.min(
                Math.PI - .1,
                originalWidthOnBottle / radius
            );


            for (
                let sourceX = 0;
                sourceX < labelImage.naturalWidth;
                sourceX += 1
            ) {

                const startAngle =
                    angle +
                    (
                        sourceX /
                        labelImage.naturalWidth -
                        .5
                    ) * arc;


                const endAngle =
                    angle +
                    (
                        (sourceX + 1) /
                        labelImage.naturalWidth -
                        .5
                    ) * arc;


                const middleAngle =
                    (startAngle + endAngle) / 2;


                if (Math.cos(middleAngle) <= 0) {
                    continue;
                }


                const startX =
                    radius * (1 + Math.sin(startAngle));


                const endX =
                    radius * (1 + Math.sin(endAngle));


                const projectedWidth =
                    endX - startX;


                if (projectedWidth <= 0) {
                    continue;
                }


                context.drawImage(
                    labelImage,
                    sourceX,
                    0,
                    1,
                    labelImage.naturalHeight,
                    startX,
                    0,
                    projectedWidth + .65,
                    h
                );

            }


            // SOMBRA SOBRE O RÓTULO

            context.globalCompositeOperation =
                "source-atop";


            const shade =
                context.createLinearGradient(
                    0,
                    0,
                    w,
                    0
                );


            shade.addColorStop(
                0,
                "rgba(0,0,0,.28)"
            );

            shade.addColorStop(
                .20,
                "rgba(0,0,0,.07)"
            );

            shade.addColorStop(
                .50,
                "rgba(0,0,0,0)"
            );

            shade.addColorStop(
                .80,
                "rgba(0,0,0,.07)"
            );

            shade.addColorStop(
                1,
                "rgba(0,0,0,.28)"
            );


            context.fillStyle = shade;

            context.fillRect(
                0,
                0,
                w,
                h
            );


            context.globalCompositeOperation =
                "source-over";

        }


        // DIMENSIONA O RÓTULO

        function layout() {

            if (
                !bottle.naturalWidth ||
                !bottle.naturalHeight ||
                !labelImage.naturalWidth ||
                !labelImage.naturalHeight
            ) {
                return;
            }


            const styles =
                getComputedStyle(wrapper);


            const frameW = wrapper.clientWidth;

            const frameH = wrapper.clientHeight;


            if (!frameW || !frameH) {
                return;
            }


            const ratio =
                bottle.naturalWidth /
                bottle.naturalHeight;


            const visibleW = Math.min(
                frameW,
                frameH * ratio
            );


            const visibleH = Math.min(
                frameH,
                frameW / ratio
            );


            const offsetX =
                (frameW - visibleW) / 2;


            const offsetY =
                (frameH - visibleH) / 2;


            const top =
                percent(styles, "--rotulo-topo", .21);


            const heightRatio =
                percent(styles, "--rotulo-altura", .68);


            const shiftX =
                percent(styles, "--rotulo-deslocamento-x", 0);


            const reserveWidth =
                percent(styles, "--rotulo-largura-reserva", 1);


            const bounds =
                measureBottle(
                    bottle,
                    Math.min(.95, top + .08)
                );


            const labelW =
                visibleW *
                (bounds ? bounds.width : reserveWidth);


            const centerX =
                offsetX +
                visibleW *
                (bounds ? bounds.center : .5);


            const labelH =
                visibleH *
                Math.min(
                    heightRatio,
                    .95 - top
                );


            Object.assign(windowElement.style, {

                left:
                    `${centerX - labelW / 2 + visibleW * shiftX}px`,

                top:
                    `${offsetY + visibleH * top}px`,

                width:
                    `${labelW}px`,

                height:
                    `${labelH}px`

            });


            const pixelRatio = Math.min(
                2,
                window.devicePixelRatio || 1
            );


            const targetW = Math.max(
                1,
                Math.round(labelW * pixelRatio)
            );


            const targetH = Math.max(
                1,
                Math.round(labelH * pixelRatio)
            );


            if (canvas.width !== targetW) {
                canvas.width = targetW;
            }


            if (canvas.height !== targetH) {
                canvas.height = targetH;
            }


            draw();

        }


        // ANIMA O RÓTULO

        function animate(now) {

            if (!previousFrame) {
                previousFrame = now;
            }


            const dt = Math.min(
                50,
                now - previousFrame
            );


            previousFrame = now;


            angle +=
                (target - angle) *
                (1 - Math.exp(-dt / 430));


            if (Math.abs(target - angle) < .001) {
                angle = target;
            }


            draw();


            if (angle !== target) {

                raf = requestAnimationFrame(animate);

            } else {

                raf = 0;

                previousFrame = 0;

            }

        }


        function rotateOnce() {

            if (
                reducedMotion.matches ||
                !labelImage.naturalWidth
            ) {
                return;
            }


            target += tau;


            if (!raf) {

                previousFrame = 0;

                raf = requestAnimationFrame(animate);

            }

        }


        // CARREGAMENTO DAS IMAGENS

        if (
            bottle.complete &&
            bottle.naturalWidth
        ) {

            layout();

        } else {

            bottle.addEventListener(
                "load",
                layout,
                { once: true }
            );

        }


        labelImage.addEventListener(
            "load",
            layout
        );


        labelImage.addEventListener(
            "error",
            () => {

                console.warn(
                    "NUA: não foi possível carregar imagens/rotulophilia.png"
                );

            }
        );


        // RESPONSIVIDADE

        if ("ResizeObserver" in window) {

            new ResizeObserver(layout).observe(wrapper);

        } else {

            window.addEventListener(
                "resize",
                layout
            );

        }


        const link =
            wrapper.closest(".product-media-link");


        if (link) {

            link.addEventListener(
                "pointerenter",
                rotateOnce
            );


            link.addEventListener(
                "focus",
                rotateOnce
            );


            link.addEventListener("click", () => {

                try {

                    sessionStorage.setItem(
                        "nua-philia-angle",
                        JSON.stringify({
                            angle,
                            time: Date.now()
                        })
                    );

                } catch (_) {
                    // Ignora falhas de armazenamento.
                }

            });

        } else {

            try {

                const saved = JSON.parse(
                    sessionStorage.getItem(
                        "nua-philia-angle"
                    ) || "null"
                );


                sessionStorage.removeItem(
                    "nua-philia-angle"
                );


                if (
                    saved &&
                    Date.now() - saved.time < 5000 &&
                    Number.isFinite(saved.angle) &&
                    !reducedMotion.matches
                ) {

                    angle = saved.angle;

                    target =
                        Math.ceil(angle / tau) * tau;


                    if (
                        Math.abs(target - angle) > .001
                    ) {

                        raf =
                            requestAnimationFrame(animate);

                    }

                }

            } catch (_) {
                // Ignora falhas de armazenamento.
            }

        }

    });


    // ========================================
    // VERIFICA IMAGENS AUSENTES
    // ========================================

    document.querySelectorAll(
        ".product-media-link > img"
    ).forEach((image) => {

        if (
            !image.nextElementSibling?.classList.contains(
                "product-image-fallback"
            )
        ) {
            return;
        }


        const missing = () => {

            image.closest(".product")?.classList.add(
                "image-missing"
            );

        };


        image.addEventListener(
            "error",
            missing
        );


        if (
            image.complete &&
            !image.naturalWidth
        ) {

            missing();

        }

    });


    document.querySelectorAll(
        ".line-detail-img"
    ).forEach((image) => {

        const missing = () => {

            image.closest(
                ".atma-sticky-product"
            )?.classList.add("image-missing");

        };


        image.addEventListener(
            "error",
            missing
        );


        if (
            image.complete &&
            !image.naturalWidth
        ) {

            missing();

        }

    });

})();