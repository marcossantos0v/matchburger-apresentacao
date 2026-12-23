/* ============================================================================
   BURGER-HERO.JS — MOTOR DO HAMBÚRGUER GIGANTE 2.5D INTERATIVO + BRASAS CANVAS
   Técnicas aplicadas (para você aprender e replicar nos seus projetos):
     1. Empilhamento 3D real com CSS perspective + translateZ por camada
     2. Mouse-tracking suave (interpolação linear / lerp) para parallax 3D
     3. Modo "Explodir / Montar" estilo teardown da Apple com etiquetas flutuantes
     4. Sistema de partículas em Canvas 2D (brasas/fumaça quente de chapa)
   ============================================================================ */

(function () {
    // 7 CAMADAS VOLUMÉTRICAS EM SVG DE ALTA DEFINIÇÃO (ESTILO ESTÚDIO GOURMET)
    const HERO_LAYERS = [
        {
            id: 'top-bun',
            name: 'Pão Brioche Dourado',
            tag: 'Base Artesanal',
            detail: 'Selado na manteiga com gergelim torrado',
            side: 'right',
            yAssembled: 14,
            yExploded: -34,
            zDepth: 70,
            zExp: 110,
            zIndex: 70,
            svg: `
            <svg viewBox="0 0 380 155" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <radialGradient id="gBunTop" cx="42%" cy="28%" r="65%">
                        <stop offset="0%" stop-color="#FCD37A"/>
                        <stop offset="38%" stop-color="#E58E26"/>
                        <stop offset="80%" stop-color="#B85B10"/>
                        <stop offset="100%" stop-color="#7C3406"/>
                    </radialGradient>
                    <linearGradient id="gBunRim" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#A64B0B"/>
                        <stop offset="100%" stop-color="#6B2B05"/>
                    </linearGradient>
                    <linearGradient id="gGlaze" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.72"/>
                        <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
                    </linearGradient>
                </defs>
                <!-- Sombra inferior do pão -->
                <ellipse cx="190" cy="116" rx="158" ry="28" fill="url(#gBunRim)"/>
                <!-- Cúpula principal do Brioche -->
                <path d="M30,112 C30,36 96,12 190,12 C284,12 350,36 350,112 C350,130 282,140 190,140 C98,140 30,130 30,112 Z" fill="url(#gBunTop)"/>
                <!-- Brilho especular de manteiga -->
                <path d="M78,52 C112,24 205,18 268,38 C222,34 134,38 78,52 Z" fill="url(#gGlaze)"/>
                <ellipse cx="128" cy="46" rx="34" ry="11" fill="#FFFBEB" opacity="0.28" transform="rotate(-14 128 46)"/>
                <!-- Gergelins torrados com micro-sombra -->
                <g>
                    <ellipse cx="115" cy="54" rx="7" ry="3.2" fill="#78350F" opacity="0.45" transform="rotate(-18 115 56)"/>
                    <ellipse cx="115" cy="52" rx="7" ry="3.2" fill="#FEF3C7" transform="rotate(-18 115 52)"/>

                    <ellipse cx="156" cy="36" rx="7.5" ry="3.2" fill="#78350F" opacity="0.45" transform="rotate(-6 156 38)"/>
                    <ellipse cx="156" cy="34" rx="7.5" ry="3.2" fill="#FEF9C3" transform="rotate(-6 156 34)"/>

                    <ellipse cx="204" cy="32" rx="7.5" ry="3.2" fill="#78350F" opacity="0.45" transform="rotate(8 204 34)"/>
                    <ellipse cx="204" cy="30" rx="7.5" ry="3.2" fill="#FEF3C7" transform="rotate(8 204 30)"/>

                    <ellipse cx="252" cy="44" rx="7" ry="3.2" fill="#78350F" opacity="0.45" transform="rotate(20 252 46)"/>
                    <ellipse cx="252" cy="42" rx="7" ry="3.2" fill="#FEF9C3" transform="rotate(20 252 42)"/>

                    <ellipse cx="138" cy="72" rx="6.8" ry="3" fill="#78350F" opacity="0.45" transform="rotate(-10 138 74)"/>
                    <ellipse cx="138" cy="70" rx="6.8" ry="3" fill="#FDE68A" transform="rotate(-10 138 70)"/>

                    <ellipse cx="192" cy="60" rx="7.2" ry="3.2" fill="#78350F" opacity="0.45"/>
                    <ellipse cx="192" cy="58" rx="7.2" ry="3.2" fill="#FEF9C3"/>

                    <ellipse cx="238" cy="70" rx="7" ry="3.1" fill="#78350F" opacity="0.45" transform="rotate(14 238 72)"/>
                    <ellipse cx="238" cy="68" rx="7" ry="3.1" fill="#FEF3C7" transform="rotate(14 238 68)"/>

                    <ellipse cx="282" cy="66" rx="6.5" ry="3" fill="#78350F" opacity="0.45" transform="rotate(26 282 68)"/>
                    <ellipse cx="282" cy="64" rx="6.5" ry="3" fill="#FDE68A" transform="rotate(26 282 64)"/>

                    <ellipse cx="94" cy="76" rx="6.5" ry="3" fill="#78350F" opacity="0.45" transform="rotate(-24 94 78)"/>
                    <ellipse cx="94" cy="74" rx="6.5" ry="3" fill="#FDE68A" transform="rotate(-24 94 74)"/>
                </g>
            </svg>`
        },
        {
            id: 'sauce',
            name: 'Geleia de Pimenta',
            tag: 'Molho Assinatura',
            detail: 'Brilho agridoce com sementes de pimenta regional',
            side: 'left',
            yAssembled: 100,
            yExploded: 46,
            zDepth: 55,
            zExp: 90,
            zIndex: 60,
            svg: `
            <svg viewBox="0 0 380 110" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="gJelly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#FB7185"/>
                        <stop offset="45%" stop-color="#DC2626"/>
                        <stop offset="100%" stop-color="#7F1D1D"/>
                    </linearGradient>
                </defs>
                <path d="M46,56 C52,28 118,22 190,22 C262,22 328,28 334,56 C338,74 308,82 284,74 C264,68 258,92 238,88 C218,84 214,68 190,74 C166,80 158,96 138,88 C118,80 114,68 90,74 C64,80 42,72 46,56 Z" fill="url(#gJelly)"/>
                <path d="M88,42 C136,30 238,30 288,42" fill="none" stroke="#FFF1F2" stroke-width="5" stroke-linecap="round" opacity="0.52"/>
                <circle cx="132" cy="54" r="3" fill="#FEF08A"/>
                <circle cx="176" cy="48" r="2.6" fill="#FEF08A"/>
                <circle cx="222" cy="58" r="3.2" fill="#FEF08A"/>
                <circle cx="264" cy="48" r="2.5" fill="#FEF08A"/>
                <circle cx="152" cy="68" r="2.4" fill="#FDE047"/>
            </svg>`
        },
        {
            id: 'salad',
            name: 'Jambú, Alface & Tomate',
            tag: 'Toque Paraense',
            detail: 'Frescor crocante com folhas de jambú e tomate italiano',
            side: 'right',
            yAssembled: 124,
            yExploded: 102,
            zDepth: 42,
            zExp: 72,
            zIndex: 50,
            svg: `
            <svg viewBox="0 0 380 120" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="gLeaf" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#86EFAC"/>
                        <stop offset="50%" stop-color="#22C55E"/>
                        <stop offset="100%" stop-color="#14532D"/>
                    </linearGradient>
                    <linearGradient id="gTom" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#F87171"/>
                        <stop offset="60%" stop-color="#DC2626"/>
                        <stop offset="100%" stop-color="#991B1B"/>
                    </linearGradient>
                </defs>
                <!-- Tomates suculentos -->
                <ellipse cx="130" cy="48" rx="82" ry="24" fill="#991B1B"/>
                <ellipse cx="130" cy="42" rx="80" ry="22" fill="url(#gTom)"/>
                <ellipse cx="130" cy="42" rx="64" ry="15" fill="#EF4444"/>
                <ellipse cx="250" cy="52" rx="82" ry="24" fill="#7F1D1D"/>
                <ellipse cx="250" cy="46" rx="80" ry="22" fill="url(#gTom)"/>
                <ellipse cx="250" cy="46" rx="64" ry="15" fill="#EF4444"/>
                <!-- Folhas crespas de alface e jambú -->
                <path d="M22,74 C12,50 48,36 86,52 C112,34 152,38 176,56 C206,36 254,36 284,54 C324,40 366,52 358,78 C350,102 308,108 274,94 C242,110 198,108 168,94 C132,112 82,106 62,92 C32,96 26,84 22,74 Z" fill="url(#gLeaf)"/>
                <path d="M44,72 C76,58 118,74 154,64 C194,54 236,74 282,62 C310,56 334,66 344,74" fill="none" stroke="#DCFCE7" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
                <!-- Florzinhas douradas sutis de jambú -->
                <circle cx="110" cy="78" r="6" fill="#EAB308"/>
                <circle cx="110" cy="78" r="2.5" fill="#B91C1C"/>
                <circle cx="272" cy="80" r="6" fill="#EAB308"/>
                <circle cx="272" cy="80" r="2.5" fill="#B91C1C"/>
            </svg>`
        },
        {
            id: 'cheese',
            name: 'Queijo do Marajó & Cheddar',
            tag: 'Derretimento Duplo',
            detail: 'Cremosidade intensa escorrendo pelas bordas',
            side: 'left',
            yAssembled: 158,
            yExploded: 162,
            zDepth: 32,
            zExp: 56,
            zIndex: 40,
            svg: `
            <svg viewBox="0 0 380 125" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="gCheese" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#FDE047"/>
                        <stop offset="45%" stop-color="#F59E0B"/>
                        <stop offset="100%" stop-color="#B45309"/>
                    </linearGradient>
                </defs>
                <!-- Sombra profunda da fatia -->
                <path d="M22,52 L190,18 L358,52 L322,94 C308,108 292,86 270,92 L212,114 C192,122 180,96 154,100 L82,92 C58,90 20,74 22,52 Z" fill="#92400E"/>
                <!-- Fatia derretendo -->
                <path d="M24,46 L190,12 L356,46 L318,86 C306,98 290,78 268,84 L210,106 C192,113 180,88 156,92 L84,84 C58,82 22,66 24,46 Z" fill="url(#gCheese)"/>
                <!-- Brilho cremoso -->
                <path d="M84,42 L190,22 L292,42" fill="none" stroke="#FEF9C3" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
                <path d="M192,86 Q200,98 208,94" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
            </svg>`
        },
        {
            id: 'bacon',
            name: 'Bacon Crocante & Cebola',
            tag: 'Crocância Defumada',
            detail: 'Tiras caramelizadas na chapa quente',
            side: 'right',
            yAssembled: 186,
            yExploded: 222,
            zDepth: 22,
            zExp: 40,
            zIndex: 30,
            svg: `
            <svg viewBox="0 0 380 110" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="gBacon" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#B91C1C"/>
                        <stop offset="50%" stop-color="#7F1D1D"/>
                        <stop offset="100%" stop-color="#450A0A"/>
                    </linearGradient>
                </defs>
                <!-- Anéis de cebola caramelizada ao fundo -->
                <ellipse cx="145" cy="54" rx="76" ry="20" fill="none" stroke="#92400E" stroke-width="9"/>
                <ellipse cx="235" cy="56" rx="74" ry="19" fill="none" stroke="#B45309" stroke-width="8"/>
                <!-- Tira de bacon 1 -->
                <path d="M36,44 Q110,18 190,42 T344,38 L336,64 Q260,86 184,64 T28,68 Z" fill="url(#gBacon)"/>
                <path d="M40,51 Q112,26 190,49 T340,45" stroke="#FECACA" stroke-width="6" fill="none" opacity="0.72"/>
                <!-- Tira de bacon 2 -->
                <path d="M48,68 Q126,46 206,68 T338,62 L330,86 Q254,104 178,86 T42,90 Z" fill="#6B1414"/>
                <path d="M52,75 Q128,53 206,75 T334,69" stroke="#FCA5A5" stroke-width="5" fill="none" opacity="0.65"/>
            </svg>`
        },
        {
            id: 'patty',
            name: 'Blend Angus 150g + Charque',
            tag: 'Coração da Chapa',
            detail: 'Suculento com crosta Maillard e marcas de grelha',
            side: 'left',
            yAssembled: 214,
            yExploded: 280,
            zDepth: 12,
            zExp: 24,
            zIndex: 20,
            svg: `
            <svg viewBox="0 0 380 130" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <radialGradient id="gPattyTop" cx="45%" cy="35%" r="60%">
                        <stop offset="0%" stop-color="#854223"/>
                        <stop offset="60%" stop-color="#562511"/>
                        <stop offset="100%" stop-color="#2E1106"/>
                    </radialGradient>
                    <linearGradient id="gPattySide" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#4A1F0E"/>
                        <stop offset="100%" stop-color="#240D04"/>
                    </linearGradient>
                </defs>
                <!-- Lateral grossa do burger 150g -->
                <path d="M26,56 L26,90 C26,114 98,126 190,126 C282,126 354,114 354,90 L354,56 Z" fill="url(#gPattySide)"/>
                <!-- Topo do burger -->
                <ellipse cx="190" cy="56" rx="164" ry="38" fill="url(#gPattyTop)"/>
                <!-- Marcas reais de grelha -->
                <g stroke="#1C0903" stroke-width="9" stroke-linecap="round" opacity="0.65">
                    <path d="M90,42 L138,76"/>
                    <path d="M150,32 L206,80"/>
                    <path d="M218,34 L270,78"/>
                    <path d="M280,44 L314,68"/>
                </g>
                <!-- Brilho de suculência -->
                <ellipse cx="145" cy="46" rx="32" ry="7" fill="#FDBA74" opacity="0.22"/>
                <circle cx="242" cy="54" r="4" fill="#FDBA74" opacity="0.35"/>
                <circle cx="176" cy="64" r="3" fill="#FDBA74" opacity="0.3"/>
            </svg>`
        },
        {
            id: 'bottom-bun',
            name: 'Base Brioche Selada',
            tag: 'Sustentação',
            detail: 'Tostada na chapa para segurar cada gota de molho',
            side: 'right',
            yAssembled: 274,
            yExploded: 350,
            zDepth: 0,
            zExp: 6,
            zIndex: 10,
            svg: `
            <svg viewBox="0 0 380 120" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="gBaseCrust" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#D97B22"/>
                        <stop offset="60%" stop-color="#A8520E"/>
                        <stop offset="100%" stop-color="#6B2F05"/>
                    </linearGradient>
                    <radialGradient id="gCrumb" cx="50%" cy="45%" r="55%">
                        <stop offset="0%" stop-color="#FEF3C7"/>
                        <stop offset="100%" stop-color="#E5B974"/>
                    </radialGradient>
                </defs>
                <path d="M36,48 L36,74 C36,100 104,114 190,114 C276,114 344,100 344,74 L344,48 Z" fill="url(#gBaseCrust)"/>
                <ellipse cx="190" cy="48" rx="154" ry="34" fill="url(#gCrumb)" stroke="#B85B10" stroke-width="6"/>
            </svg>`
        }
    ];

    function initBurgerHero() {
        const stage = document.getElementById('burger-stage');
        const rig = document.getElementById('burger-3d-rig');
        const btnExplode = document.getElementById('btn-explode-burger');
        const infoPill = document.getElementById('hero-layer-info');
        if (!stage || !rig) return;

        // Renderiza as 7 camadas com variáveis CSS individuais de altura e profundidade 3D
        HERO_LAYERS.forEach(layer => {
            const el = document.createElement('div');
            el.className = 'hero-layer';
            el.dataset.id = layer.id;
            el.style.zIndex = layer.zIndex;
            el.style.setProperty('--y-assembled', `${layer.yAssembled}px`);
            el.style.setProperty('--y-exploded', `${layer.yExploded}px`);
            el.style.setProperty('--z-depth', `${layer.zDepth}px`);
            el.style.setProperty('--z-depth-exp', `${layer.zExp}px`);

            el.innerHTML = `
                ${layer.svg}
                <div class="layer-callout ${layer.side}">
                    <div class="callout-line"></div>
                    <div class="callout-tag"><span>•</span>${layer.name}</div>
                </div>
            `;

            el.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.hero-layer').forEach(l => l.classList.remove('spotlight'));
                el.classList.add('spotlight');
                if (infoPill) {
                    infoPill.innerHTML = `✨ <strong>${layer.name}</strong> — ${layer.detail}`;
                }
            });

            rig.appendChild(el);
        });

        // Toggle Explodir / Montar
        let isExploded = false;
        function setExploded(state) {
            isExploded = state;
            stage.classList.toggle('exploded', isExploded);
            if (btnExplode) {
                btnExplode.innerHTML = isExploded
                    ? '<i class="fa-solid fa-compress"></i> Montar Burger'
                    : '<i class="fa-solid fa-layer-group"></i> Explodir Camadas';
            }
            if (infoPill && !isExploded) {
                document.querySelectorAll('.hero-layer').forEach(l => l.classList.remove('spotlight'));
                infoPill.innerHTML = '🍔 Passe o mouse ou clique para explorar as 7 camadas';
            } else if (infoPill && isExploded) {
                infoPill.innerHTML = '🔥 Modo Raio-X ativo — clique em qualquer camada!';
            }
        }

        if (btnExplode) {
            btnExplode.addEventListener('click', () => setExploded(!isExploded));
        }

        // Clique no fundo do palco alterna explodir/montar
        stage.addEventListener('click', (e) => {
            if (e.target === stage || e.target === rig) {
                setExploded(!isExploded);
            }
        });

        // Rastreamento suave do cursor (Parallax 3D em tempo real)
        let targetRx = 0, targetRy = 0, currentRx = 0, currentRy = 0;
        const heroSection = document.getElementById('scene-1');

        if (heroSection) {
            heroSection.addEventListener('mousemove', (e) => {
                const rect = heroSection.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                targetRy = nx * 24;
                targetRx = -ny * 16;
            });
            heroSection.addEventListener('mouseleave', () => {
                targetRx = 0;
                targetRy = 0;
            });
        }

        function animateTilt() {
            currentRx += (targetRx - currentRx) * 0.08;
            currentRy += (targetRy - currentRy) * 0.08;
            rig.style.setProperty('--rx', `${currentRx.toFixed(2)}deg`);
            rig.style.setProperty('--ry', `${currentRy.toFixed(2)}deg`);
            if (isExploded) {
                rig.style.transform = `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
            } else {
                rig.style.transform = '';
            }
            requestAnimationFrame(animateTilt);
        }
        requestAnimationFrame(animateTilt);
    }

    // MOTOR DE BRASAS E PARTÍCULAS QUENTES EM CANVAS 2D
    function initEmberCanvas() {
        const canvas = document.getElementById('ember-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0;

        function resize() {
            w = canvas.width = canvas.offsetWidth || window.innerWidth;
            h = canvas.height = canvas.offsetHeight || window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        const sparks = Array.from({ length: 42 }, () => createSpark(true));
        function createSpark(randomY = false) {
            return {
                x: Math.random() * (w || 1200),
                y: randomY ? Math.random() * (h || 800) : (h || 800) + 20,
                r: 1.2 + Math.random() * 2.6,
                vy: -(0.35 + Math.random() * 0.85),
                vx: (Math.random() - 0.5) * 0.45,
                alpha: 0.25 + Math.random() * 0.65,
                hue: Math.random() < 0.7 ? '245, 158, 11' : '239, 68, 68'
            };
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);
            sparks.forEach((s, i) => {
                s.y += s.vy;
                s.x += s.vx + Math.sin(s.y * 0.015) * 0.22;
                const fade = Math.max(0, Math.min(1, s.y / (h * 0.75)));
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${s.hue}, ${(s.alpha * fade).toFixed(2)})`;
                ctx.shadowBlur = 10;
                ctx.shadowColor = `rgba(${s.hue}, 0.7)`;
                ctx.fill();
                if (s.y < -20) sparks[i] = createSpark(false);
            });
            requestAnimationFrame(draw);
        }
        requestAnimationFrame(draw);
    }

    document.addEventListener('DOMContentLoaded', () => {
        initBurgerHero();
        initEmberCanvas();
    });
})();
