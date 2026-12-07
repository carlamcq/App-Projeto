
// ================================================
// NUA CARE — EXPERIÊNCIA 3D PHILIA
// ================================================
//
// Este arquivo adiciona o modelo 3D à Philia.
//
// Mantém a imagem original como alternativa caso
// o arquivo GLB não carregue.
//
// Os demais produtos e o script.js original
// permanecem inalterados.
// ================================================

import * as THREE from "three";

import { GLTFLoader } from
    "three/addons/loaders/GLTFLoader.js";


// ================================================
// CONFIGURAÇÕES
// ================================================

const MODEL_PATH = "imagens/philiaproduto.glb";

const REDUCED_MOTION = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const productWrapper = document.querySelector(
    ".product-philia .philia-package"
);

const detailWrapper = document.querySelector(
    ".atma-page .philia-package-detail"
);

const wrapper = productWrapper || detailWrapper;

const isDetailPage = Boolean(detailWrapper);


// ================================================
// ESTILOS NECESSÁRIOS AO 3D
// ================================================

function installStyles() {

    const style = document.createElement("style");

    style.id = "nua-philia-3d-styles";

    style.textContent = `

        .philia-3d-stage {
            position: absolute;
            inset: 0;

            width: 100%;
            height: 100%;

            z-index: 2;

            pointer-events: none;

            opacity: 0;

            transition: opacity .45s ease;
        }

        .philia-3d-stage canvas {
            display: block;

            width: 100%;
            height: 100%;
        }

        .philia-3d-ready .philia-3d-stage {
            opacity: 1;
        }

        .philia-package > img {
            transition: opacity .35s ease;
        }

        .philia-3d-ready > img {
            opacity: 0;
            visibility: hidden;
        }

        .philia-3d-ready.philia-shine::after {
            display: none;
        }

        .nua-philia-curtain {
            position: fixed;
            inset: 0;

            z-index: 9990;

            background: #faf8f5;

            opacity: 0;
            pointer-events: none;

            transition: opacity .6s ease;
        }

        .nua-philia-curtain.is-active {
            opacity: 1;
        }

        .philia-3d-stage.nua-philia-flight {
            position: fixed !important;
            inset: auto;

            z-index: 9999;

            opacity: 1;

            pointer-events: none;

            transition:
                left 1.25s cubic-bezier(.22, 1, .36, 1),
                top 1.25s cubic-bezier(.22, 1, .36, 1),
                width 1.25s cubic-bezier(.22, 1, .36, 1),
                height 1.25s cubic-bezier(.22, 1, .36, 1);
        }

        @media (prefers-reduced-motion: reduce) {

            .philia-3d-stage,
            .nua-philia-curtain,
            .philia-3d-stage.nua-philia-flight {
                transition: none !important;
            }
        }
    `;

    document.head.appendChild(style);

}


// ================================================
// FUNÇÕES AUXILIARES
// ================================================

function clamp(value, min, max) {

    return Math.max(
        min,
        Math.min(max, value)
    );

}

function easeOutCubic(value) {

    return 1 - Math.pow(1 - value, 3);

}


// ================================================
// IDENTIFICA AS PEÇAS EXPORTADAS DO BLENDER
// ================================================
//
// Reconhece nomes como:
//
// Caixa_Philia
// Rotulo_Caixa_Philia
// Frasco_Philia
// Tampa_Philia
//
// Também reconhece nomes genéricos do Blender,
// como Cube, Plane e Cylinder.
//
// ================================================

const BOX_NAMES =
    /caixa|embalagem|box|rotulo|rótulo|label|cube|plane/i;

const BOTTLE_NAMES =
    /frasco|bottle|tampa|cap|cylinder/i;


function identifyPart(mesh, root) {

    let current = mesh;

    let foundBox = false;

    while (current) {

        const name = current.name || "";

        if (BOTTLE_NAMES.test(name)) {
            return "bottle";
        }

        if (BOX_NAMES.test(name)) {
            foundBox = true;
        }

        if (current === root) {
            break;
        }

        current = current.parent;

    }

    return foundBox ? "box" : "unknown";

}


// ================================================
// MONTA A EXPERIÊNCIA
// ================================================

async function initializePhilia3D() {

    if (!wrapper) {
        return;
    }

    let renderer;

    const stageElement =
        document.createElement("div");

    stageElement.className =
        "philia-3d-stage";

    stageElement.setAttribute(
        "aria-hidden",
        "true"
    );

    wrapper.appendChild(stageElement);


    // CRIA O RENDERIZADOR

    try {

        renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

    } catch (error) {

        console.warn(
            "NUA: WebGL indisponível. Usando imagem original.",
            error
        );

        stageElement.remove();
        return;

    }


    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.75)
    );

    renderer.setClearColor(0x000000, 0);

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.15;

    stageElement.appendChild(renderer.domElement);


    // CENA

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        34,
        1,
        0.01,
        1000
    );


    // ILUMINAÇÃO SUAVE

    const ambientLight =
        new THREE.HemisphereLight(
            0xffffff,
            0xd8d1ca,
            2.2
        );

    scene.add(ambientLight);


    const mainLight =
        new THREE.DirectionalLight(
            0xffffff,
            2.4
        );

    mainLight.position.set(4, 7, 8);

    scene.add(mainLight);


    const fillLight =
        new THREE.DirectionalLight(
            0xe2d6e0,
            1.1
        );

    fillLight.position.set(-5, 2, -3);

    scene.add(fillLight);


    // CARREGA O ARQUIVO GLB

    let loadedModel;

    try {

        const loader = new GLTFLoader();

        loadedModel = await loader.loadAsync(
            MODEL_PATH
        );

    } catch (error) {

        console.warn(
            "NUA: não foi possível carregar philiaproduto.glb.",
            error
        );

        stageElement.remove();
        renderer.dispose();

        return;

    }


    // ============================================
    // ORGANIZA CAIXA E FRASCO SEPARADAMENTE
    // ============================================

    const assembly = new THREE.Group();

    scene.add(assembly);

    const root = loadedModel.scene;

    assembly.add(root);

    assembly.updateMatrixWorld(true);


    const boxMeshes = [];
    const bottleMeshes = [];

    root.traverse((object) => {

        if (!object.isMesh) {
            return;
        }

        const part = identifyPart(
            object,
            root
        );

        if (part === "box") {

            boxMeshes.push(object);

        } else if (part === "bottle") {

            bottleMeshes.push(object);

        }

    });


    // SE NÃO CONSEGUIR IDENTIFICAR AS PEÇAS,
    // PRESERVA A VERSÃO ORIGINAL DA EMBALAGEM.

    if (!boxMeshes.length || !bottleMeshes.length) {

        console.warn(
            "NUA: não foi possível identificar separadamente " +
            "a caixa e o frasco. Confira os nomes no Blender."
        );

        stageElement.remove();
        renderer.dispose();

        return;

    }


    function boundsOf(meshes) {

        const bounds = new THREE.Box3();

        meshes.forEach((mesh) => {

            bounds.union(
                new THREE.Box3().setFromObject(mesh)
            );

        });

        return bounds;

    }


    const boxBounds = boundsOf(boxMeshes);

    const bottleBounds = boundsOf(bottleMeshes);

    const boxCenter = new THREE.Vector3();

    const bottleCenter = new THREE.Vector3();

    boxBounds.getCenter(boxCenter);

    bottleBounds.getCenter(bottleCenter);


    // CRIA DOIS GRUPOS DE MOVIMENTO

    const boxPivot = new THREE.Group();
    const bottlePivot = new THREE.Group();

    assembly.add(boxPivot);
    assembly.add(bottlePivot);

    boxPivot.position.copy(boxCenter);
    bottlePivot.position.copy(bottleCenter);

    assembly.updateMatrixWorld(true);


    // PRESERVA A POSIÇÃO ORIGINAL DAS PEÇAS

    boxMeshes.forEach((mesh) => {
        boxPivot.attach(mesh);
    });

    bottleMeshes.forEach((mesh) => {
        bottlePivot.attach(mesh);
    });


    // CENTRALIZA O CONJUNTO

    const totalBounds =
        new THREE.Box3().setFromObject(assembly);

    const totalCenter =
        totalBounds.getCenter(new THREE.Vector3());

    const totalSize =
        totalBounds.getSize(new THREE.Vector3());

    assembly.position.sub(totalCenter);


    const productHeight =
        Math.max(totalSize.y, 0.1);

    const cameraDistance =
        (productHeight / 2) /
        Math.tan(
            THREE.MathUtils.degToRad(
                camera.fov / 2
            )
        ) * 1.35;

    camera.position.set(
        0,
        0.1 * productHeight,
        cameraDistance
    );

    camera.lookAt(0, 0, 0);


    // ============================================
    // POSIÇÕES ORIGINAIS
    // ============================================

    const originalBoxY =
        boxPivot.position.y;

    const originalBottleY =
        bottlePivot.position.y;


    let hoverTarget = 0;
    let hoverAmount = 0;

    let departureStart = null;

    const bottleLift =
        productHeight * 0.22;


    // ============================================
    // PÁGINA INTERNA DA PHILIA
    // ============================================

    if (isDetailPage) {

        // A CAIXA JÁ SAIU DA CENA.

        boxPivot.visible = false;

    }


    // ============================================
    // HOVER NA HOME
    // ============================================

    if (productWrapper) {

        const productLink =
            productWrapper.closest(
                ".product-media-link"
            );

        if (productLink) {

            productLink.addEventListener(
                "pointerenter",
                () => {
                    hoverTarget = 1;
                }
            );

            productLink.addEventListener(
                "pointerleave",
                () => {
                    hoverTarget = 0;
                }
            );

            productLink.addEventListener(
                "focus",
                () => {
                    hoverTarget = 1;
                }
            );

            productLink.addEventListener(
                "blur",
                () => {
                    hoverTarget = 0;
                }
            );

        }

    }


    // ============================================
    // DESENHA A ANIMAÇÃO
    // ============================================

    let oldWidth = 0;
    let oldHeight = 0;

    const clock = new THREE.Clock();


    function animate(timestamp) {

        requestAnimationFrame(animate);

        if (document.hidden) {
            return;
        }


        // ATUALIZA AS DIMENSÕES DO CANVAS

        const width = Math.max(
            1,
            Math.round(stageElement.clientWidth)
        );

        const height = Math.max(
            1,
            Math.round(stageElement.clientHeight)
        );

        if (
            width !== oldWidth ||
            height !== oldHeight
        ) {

            renderer.setSize(width, height, false);

            camera.aspect = width / height;

            camera.updateProjectionMatrix();

            oldWidth = width;
            oldHeight = height;

        }


        // MOVIMENTOS

        const time = clock.getElapsedTime();

        const reduced =
            REDUCED_MOTION.matches;

        hoverAmount += (
            hoverTarget - hoverAmount
        ) * 0.075;


        if (departureStart !== null) {

            const progress = clamp(
                (timestamp - departureStart) / 1250,
                0,
                1
            );

            const ease = easeOutCubic(progress);


            // CAIXA DESCE E GIRA

            boxPivot.position.y =
                originalBoxY -
                productHeight * 1.35 * ease;

            boxPivot.rotation.y =
                -1.65 * ease;

            boxPivot.rotation.z =
                0.4 * ease;


            // FRASCO SOBE E GIRA AO CONTRÁRIO

            bottlePivot.position.y =
                originalBottleY +
                productHeight * 0.22 * ease;

            bottlePivot.rotation.y =
                1.25 * ease;

            bottlePivot.scale.setScalar(
                1 + 0.2 * ease
            );

        } else if (isDetailPage) {

            // POSIÇÃO DO FRASCO NA PÁGINA PHILIA

            bottlePivot.position.y =
                originalBottleY +
                productHeight * 0.22;

            bottlePivot.rotation.y = 1.25;

            bottlePivot.scale.setScalar(1.2);

        } else {

            // FLUTUAÇÃO LEVE

            const floating = reduced
                ? 0
                : Math.sin(time * 1.35) *
                  productHeight * 0.012;


            const lift = reduced
                ? 0
                : hoverAmount * bottleLift;


            bottlePivot.position.y =
                originalBottleY +
                lift +
                floating;

            bottlePivot.rotation.y =
                hoverAmount * 0.2 +
                (reduced ? 0 : Math.sin(time * 0.45) * 0.035);


            boxPivot.position.y =
                originalBoxY +
                (reduced ? 0 : Math.sin(time * 1.2) * productHeight * 0.009);

            boxPivot.rotation.y =
                reduced
                    ? 0
                    : Math.sin(time * 0.4) * 0.045;

        }


        renderer.render(scene, camera);

    }


    // ============================================
    // EXIBE O 3D SOMENTE DEPOIS DE CARREGAR
    // ============================================

    wrapper.classList.add(
        "philia-3d-ready"
    );

    requestAnimationFrame(animate);


    // ============================================
    // TRANSIÇÃO DA HOME PARA A PHILIA
    // ============================================

    if (!productWrapper) {
        return;
    }

    const link = productWrapper.closest(
        ".product-media-link"
    );

    if (!link) {
        return;
    }


    // INTERCEPTA APENAS O CLIQUE NA PHILIA.
    // OS OUTROS PRODUTOS CONTINUAM NO script.js.

    window.addEventListener(
        "click",
        (event) => {

            const target =
                event.target instanceof Element
                    ? event.target.closest(
                        ".product-philia .product-media-link"
                    )
                    : null;

            if (target !== link) {
                return;
            }

            // PRESERVA ATALHOS DO NAVEGADOR
            // PARA ABRIR EM NOVA ABA.

            if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            event.preventDefault();

            // IMPEDE APENAS O ZOOM 2D DA PHILIA.

            event.stopImmediatePropagation();


            const destination = new URL(
                link.getAttribute("href"),
                window.location.href
            );

            const scrollY =
                Math.round(window.scrollY);

            const productIndex = 0;


            destination.searchParams.set(
                "returnProduct",
                String(productIndex)
            );

            destination.searchParams.set(
                "returnY",
                String(scrollY)
            );


            // MANTÉM A RESTAURAÇÃO DO CARROSSEL
            // QUANDO A PESSOA VOLTAR PELO CHROME.

            const returnPosition = {
                product: productIndex,
                scrollY
            };

            try {

                sessionStorage.setItem(
                    "nua-native-back",
                    JSON.stringify(returnPosition)
                );

                const previousState =
                    window.history.state &&
                    typeof window.history.state === "object"
                        ? { ...window.history.state }
                        : {};

                previousState.nuaReturn =
                    returnPosition;

                window.history.replaceState(
                    previousState,
                    "",
                    window.location.href
                );

            } catch (_) {
                // A NAVEGAÇÃO CONTINUA FUNCIONANDO.
            }


            if (REDUCED_MOTION.matches) {

                window.location.assign(
                    destination.href
                );

                return;

            }


            // POSIÇÃO ORIGINAL DO MODELO

            const originalRect =
                stageElement.getBoundingClientRect();


            // POSIÇÃO FINAL:
            // MESMA REGIÃO DA IMAGEM NA PÁGINA PHILIA.

            const probe =
                document.createElement("div");

            probe.className =
                "detail-transition-target";

            document.body.appendChild(probe);

            const finalRect =
                probe.getBoundingClientRect();

            probe.remove();


            // FAIXA DE FUNDO

            const curtain =
                document.createElement("div");

            curtain.className =
                "nua-philia-curtain";

            document.body.appendChild(curtain);


            // LEVA O CANVAS PARA A FRENTE DA TELA

            document.body.appendChild(stageElement);

            stageElement.classList.add(
                "nua-philia-flight"
            );

            Object.assign(stageElement.style, {

                left: `${originalRect.left}px`,
                top: `${originalRect.top}px`,

                width: `${originalRect.width}px`,
                height: `${originalRect.height}px`

            });


            // ESCONDE A IMAGEM SUBSTITUTA

            productWrapper.style.visibility =
                "hidden";


            // INICIA A TRANSIÇÃO

            departureStart = performance.now();


            requestAnimationFrame(() => {

                requestAnimationFrame(() => {

                    curtain.classList.add(
                        "is-active"
                    );

                    Object.assign(
                        stageElement.style,
                        {

                            left: `${finalRect.left}px`,
                            top: `${finalRect.top}px`,

                            width: `${finalRect.width}px`,
                            height: `${finalRect.height}px`

                        }
                    );

                });

            });


            // ABRE A PÁGINA QUANDO A ANIMAÇÃO TERMINAR

            window.setTimeout(() => {

                window.location.assign(
                    destination.href
                );

            }, 1400);

        },
        true
    );

}


// ================================================
// INICIALIZAÇÃO
// ================================================

if (wrapper) {

    installStyles();

    initializePhilia3D().catch((error) => {

        console.warn(
            "NUA: falha na experiência 3D.",
            error
        );

    });

}
