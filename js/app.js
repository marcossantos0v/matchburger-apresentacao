/* ============================================================================
   APP.JS — CONTROLADOR DA APRESENTAÇÃO INTERATIVA MATCHBURGER (12 CENAS)
   Recursos:
     - Navegação híbrida (Setas ← →, Espaço, F Tela Cheia, Menu das 12 cenas, Scroll)
     - Galeria Cinema + Lightbox (Cena 02)
     - Contador animado 51 -> 907.200 -> 211.106.232.532.992 + Mini-Chapa (Cena 03)
     - Painel KDS Widescreen ao vivo (ignora linhas [VOTO] + filtro Só Hoje + Modo Simulado) (Cena 05)
     - Liberação do Arcade MatchBurger (Cena 10)
     - Votação do Conselho AO VIVO (Celular -> Google Sheets -> Telão!) + backup manual (Cena 11)
     - Fechamento em 3 Abas + Modais de Objetivos Educacionais e Referências ABNT (Cena 12)
   ============================================================================ */

(function () {
    const API_URL = "https://script.google.com/macros/s/AKfycbx0sctMGtaxL4ASiQvLXB4XICXFKPocrksE9j5BVTt9H_X9warfts12vEf8DEtPPzWiaw/exec";
    const APP_PUBLIC_URL = "https://marcossantos0v.github.io/matchburger-app/";

    const SCENE_NAMES = [
        "01. Capa Interativa",
        "02. O Mundo MatchBurger",
        "03. Ecossistema & Monte o Seu",
        "04. QR Code — Pedidos ao Vivo",
        "05. Colapso da Chapa (KDS)",
        "06. Personagens & Conflito",
        "07. O Dilema Gerencial",
        "08. Alternativas A e B",
        "09. Alternativas C e D",
        "10. Teste do Arcade MatchBurger",
        "11. Decisão & Votação ao Vivo",
        "12. Fechamento Teórico"
    ];

    const deck = document.getElementById('deck-container');
    const scenes = Array.from(document.querySelectorAll('.scene'));
    let currentSceneIdx = 0;

    // =========================================================================
    // 1. NAVEGAÇÃO HÍBRIDA
    // =========================================================================
    function goToScene(index) {
        const clamped = Math.max(0, Math.min(scenes.length - 1, index));
        currentSceneIdx = clamped;
        scenes[clamped].scrollIntoView({ behavior: 'smooth', block: 'start' });
        updateDockUI(clamped);
    }

    function updateDockUI(idx) {
        currentSceneIdx = idx;
        const numEl = document.getElementById('dock-current-num');
        const labelEl = document.getElementById('dock-scene-label');
        if (numEl) numEl.innerText = String(idx + 1).padStart(2, '0');
        if (labelEl) labelEl.innerText = SCENE_NAMES[idx].replace(/^\d+\.\s*/, '');

        document.querySelectorAll('.dock-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === idx);
        });
    }

    function buildDockDotsAndMenu() {
        const dotsWrap = document.getElementById('dock-dots');
        const jumpGrid = document.getElementById('scene-jump-grid');
        if (dotsWrap) {
            dotsWrap.innerHTML = '';
            SCENE_NAMES.forEach((name, i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'dock-dot' + (i === 0 ? ' active' : '');
                b.title = name;
                b.onclick = () => goToScene(i);
                dotsWrap.appendChild(b);
            });
        }
        if (jumpGrid) {
            jumpGrid.innerHTML = '';
            SCENE_NAMES.forEach((name, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'scene-jump-item';
                btn.innerHTML = `<div class="s-idx">CENA ${String(i + 1).padStart(2, '0')}</div><div class="s-name">${name.replace(/^\d+\.\s*/, '')}</div>`;
                btn.onclick = () => {
                    closeModal('scene-menu-modal');
                    goToScene(i);
                };
                jumpGrid.appendChild(btn);
            });
        }
    }

    let mathAnimated = false;
    let kdsInitialLoaded = false;
    let votesInitialLoaded = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
                entry.target.classList.add('in-view');
                const idx = scenes.indexOf(entry.target);
                if (idx !== -1) {
                    updateDockUI(idx);
                    if (idx === 2 && !mathAnimated) {
                        mathAnimated = true;
                        animateMathStats();
                    }
                    if (idx === 4 && !kdsInitialLoaded) {
                        kdsInitialLoaded = true;
                        fetchLiveKDS();
                    }
                    if (idx === 10 && !votesInitialLoaded) {
                        votesInitialLoaded = true;
                        fetchLiveVotes();
                    }
                }
            }
        });
    }, { root: deck, threshold: [0.45, 0.7] });

    scenes.forEach(s => observer.observe(s));
    if (scenes[0]) scenes[0].classList.add('in-view');

    document.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea') return;

        if (e.key === 'Escape') {
            closeAllModals();
            return;
        }
        if (document.querySelector('.modal-backdrop.open')) return;

        if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
            e.preventDefault();
            goToScene(currentSceneIdx + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
            e.preventDefault();
            goToScene(currentSceneIdx - 1);
        } else if (e.key === 'Home') {
            e.preventDefault();
            goToScene(0);
        } else if (e.key === 'End') {
            e.preventDefault();
            goToScene(scenes.length - 1);
        } else if (e.key.toLowerCase() === 'f') {
            toggleFullscreen();
        }
    });

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
            document.exitFullscreen?.().catch(() => {});
        }
    }

    window.navPrev = () => goToScene(currentSceneIdx - 1);
    window.navNext = () => goToScene(currentSceneIdx + 1);
    window.goToScene = goToScene;
    window.toggleFullscreen = toggleFullscreen;

    // =========================================================================
    // 2. MODAIS & LIGHTBOX
    // =========================================================================
    window.openModal = function (id) {
        const m = document.getElementById(id);
        if (m) m.classList.add('open');
    };
    window.closeModal = function (id) {
        const m = document.getElementById(id);
        if (m) m.classList.remove('open');
    };
    function closeAllModals() {
        document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    }
    document.querySelectorAll('.modal-backdrop').forEach(m => {
        m.addEventListener('click', (e) => {
            if (e.target === m) m.classList.remove('open');
        });
    });

    window.openLightbox = function (src, caption) {
        const img = document.getElementById('lightbox-img');
        const cap = document.getElementById('lightbox-cap');
        if (img) img.src = src;
        if (cap) cap.innerText = caption || '';
        openModal('lightbox-modal');
    };

    // =========================================================================
    // 3. CENA 02 — GALERIA CINEMA
    // =========================================================================
    const GALLERY_ITEMS = [
        {
            src: './assets/frente.jpg',
            title: 'Fachada — Centro de Capanema/PA',
            desc: 'Estética artesanal acolhedora + totem com QR Code já na entrada'
        },
        {
            src: './assets/interna.jpg',
            title: 'Salão & Autoatendimento Digital',
            desc: 'QR Code nas mesas, totem interativo e telas KDS visíveis na cozinha aberta'
        },
        {
            src: './assets/cozinha.jpg',
            title: 'Chapa Quente & Linha de Montagem',
            desc: 'Onde a criatividade do cliente encontra a realidade do tempo de preparo'
        }
    ];
    let currentGalleryIdx = 0;

    window.selectGallery = function (idx) {
        currentGalleryIdx = idx;
        const item = GALLERY_ITEMS[idx];
        const mainImg = document.getElementById('cinema-main-img');
        const mainTitle = document.getElementById('cinema-main-title');
        const mainDesc = document.getElementById('cinema-main-desc');
        if (mainImg) {
            mainImg.style.opacity = '0.3';
            setTimeout(() => {
                mainImg.src = item.src;
                mainImg.style.opacity = '1';
            }, 140);
        }
        if (mainTitle) mainTitle.innerText = item.title;
        if (mainDesc) mainDesc.innerText = item.desc;
        document.querySelectorAll('.cinema-thumb').forEach((t, i) => t.classList.toggle('active', i === idx));
    };

    window.expandCurrentPhoto = function () {
        const item = GALLERY_ITEMS[currentGalleryIdx];
        openLightbox(item.src, `${item.title} — ${item.desc}`);
    };

    // =========================================================================
    // 4. CENA 03 — CONTADOR ANIMADO + MINI-CHAPA AO VIVO
    // =========================================================================
    function animateMathStats() {
        animateCounter('stat-51', 0, 51, 900, v => `${Math.round(v)}`);
        animateCounter('stat-907k', 0, 907200, 1250, v => Math.round(v).toLocaleString('pt-BR'));
    }

    function animateCounter(id, start, end, duration, formatter) {
        const el = document.getElementById(id);
        if (!el) return;
        const t0 = performance.now();
        function step(now) {
            const p = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.innerText = formatter(start + (end - start) * eased);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const MINI_LAYERS_SVG = {
        pao: `<svg viewBox="0 0 200 72"><path d="M26,34 L26,48 C26,62 56,70 100,70 C144,70 174,62 174,48 L174,34 Z" fill="#A8520E"/><ellipse cx="100" cy="34" rx="74" ry="18" fill="#F8DFA8" stroke="#D97B22" stroke-width="4"/></svg>`,
        carne: `<svg viewBox="0 0 200 72"><path d="M22,34 L22,50 C22,64 56,70 100,70 C144,70 178,64 178,50 L178,34 Z" fill="#3D1C0C"/><ellipse cx="100" cy="34" rx="78" ry="19" fill="#6B341A"/><path d="M60,26 L84,42 M92,24 L118,44 M124,26 L146,40" stroke="#241208" stroke-width="5" stroke-linecap="round" opacity="0.6"/></svg>`,
        queijo: `<svg viewBox="0 0 200 72"><path d="M18,36 L100,14 L182,36 L160,60 L102,70 L40,58 Z" fill="#B45309"/><path d="M20,32 L100,10 L180,32 L158,54 L100,64 L42,52 Z" fill="#FBBF24"/></svg>`,
        bacon: `<svg viewBox="0 0 200 64"><path d="M24,30 Q62,16 100,30 T176,28 L170,46 Q134,58 96,46 T20,48 Z" fill="#991B1B"/><path d="M26,35 Q62,22 100,35 T174,33" stroke="#FECACA" stroke-width="4" fill="none"/></svg>`,
        jambu: `<svg viewBox="0 0 200 68"><path d="M20,40 C16,24 48,18 78,24 C102,14 134,16 154,26 C178,22 188,36 180,48 C170,60 138,64 108,58 C78,66 44,62 20,40 Z" fill="#16A34A"/><circle cx="72" cy="38" r="4.5" fill="#FACC15"/><circle cx="128" cy="40" r="4.5" fill="#FACC15"/></svg>`,
        molho: `<svg viewBox="0 0 200 60"><path d="M30,36 C34,20 66,16 100,16 C134,16 166,20 170,36 C164,48 134,52 100,50 C66,52 36,48 30,36 Z" fill="#DC2626"/><circle cx="76" cy="32" r="2.2" fill="#FEF08A"/><circle cx="122" cy="34" r="2.2" fill="#FEF08A"/></svg>`,
        topo: `<svg viewBox="0 0 200 84"><ellipse cx="100" cy="62" rx="78" ry="16" fill="#A8520E"/><path d="M22,60 C22,20 56,8 100,8 C144,8 178,20 178,60 C178,70 144,76 100,76 C56,76 22,70 22,60 Z" fill="#E58E26"/><ellipse cx="74" cy="32" rx="4.5" ry="2" fill="#FEF3C7"/><ellipse cx="104" cy="24" rx="4.5" ry="2" fill="#FEF3C7"/><ellipse cx="132" cy="34" rx="4.5" ry="2" fill="#FEF3C7"/></svg>`
    };
    let miniStackList = ['pao', 'carne', 'queijo'];

    function renderMiniStack() {
        const wrap = document.getElementById('mini-stack');
        const countEl = document.getElementById('mini-count-label');
        const timeEl = document.getElementById('mini-time-badge');
        if (!wrap) return;

        wrap.innerHTML = '';
        const stepY = 16;
        const neededH = 72 + (miniStackList.length - 1) * stepY;
        const scale = Math.max(0.45, Math.min(1, 185 / neededH));
        wrap.style.transform = `scale(${scale.toFixed(2)})`;

        miniStackList.forEach((key, idx) => {
            const div = document.createElement('div');
            div.className = 'mini-layer';
            div.style.bottom = `${10 + idx * stepY}px`;
            div.style.zIndex = String(10 + idx);
            div.innerHTML = MINI_LAYERS_SVG[key] || '';
            wrap.appendChild(div);
        });

        if (countEl) countEl.innerText = `${miniStackList.length} camadas`;
        if (timeEl) {
            if (miniStackList.length >= 6) {
                timeEl.innerText = '🔴 Gargalo: 45–55 min';
                timeEl.style.color = '#FCA5A5';
            } else {
                timeEl.innerText = '🟡 Customizando...';
                timeEl.style.color = '#FBBF24';
            }
        }
    }

    window.addMiniLayer = function (key) {
        if (miniStackList.length >= 12) return;
        miniStackList.push(key);
        renderMiniStack();
    };
    window.resetMiniStack = function () {
        miniStackList = ['pao'];
        renderMiniStack();
    };

    // =========================================================================
    // 5. CENA 04 — COPIAR LINK
    // =========================================================================
    window.copyAppUrl = function () {
        navigator.clipboard?.writeText(APP_PUBLIC_URL).then(() => {
            const btn = document.getElementById('btn-copy-url');
            if (btn) {
                const orig = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Link copiado!';
                setTimeout(() => { btn.innerHTML = orig; }, 1800);
            }
        }).catch(() => {});
    };

    // =========================================================================
    // 6. CENA 05 — PAINEL KDS AO VIVO (FILTRANDO LINHAS [VOTO]!)
    // =========================================================================
    const SIMULATED_ORDERS = [
        { num: '#742', nome: 'Ana Clara', total: 68.50, itens: '1x Meu Burger Custom (Brioche, 2x Angus 150g, Charque 120g, 2x Q. Marajó, Bacon, Jambú, Onion Rings, Geleia Pimenta)', alerta: '🔴 GARGALO: 55 MINUTOS', hora: 'Agora', isToday: true },
        { num: '#319', nome: 'Lucas Silva', total: 74.00, itens: '1x Meu Burger Custom (Australiano, Angus 150g, Camarão 100g, Gorgonzola, Cheddar, Bacon, Cebola Caram., Ovo, Barbecue)', alerta: '🔴 GARGALO: 55 MINUTOS', hora: 'há 1 min', isToday: true },
        { num: '#508', nome: 'Beatriz M.', total: 32.90, itens: '1x Combo Universitário', alerta: '🟢 PADRÃO: 10 MINUTOS', hora: 'há 2 min', isToday: true },
        { num: '#884', nome: 'Gabriel P.', total: 63.00, itens: '1x Meu Burger Custom (Abóbora, 2x Smash 90g, Coalho Grelhado, Calabresa, Jalapeño, Cebola Crispy, Frita no Lanche, Mai. Alho)', alerta: '🔴 GARGALO: 55 MINUTOS', hora: 'há 2 min', isToday: true },
        { num: '#215', nome: 'Camila R.', total: 82.50, itens: '1x Meu Burger Custom (Brioche, Cordeiro, 2x Cheddar, Catupiry, 2x Bacon, Jambú, Batata Palha, Mostarda e Mel) | 1x Cupuaçu', alerta: '🔴 GARGALO: 55 MINUTOS', hora: 'há 3 min', isToday: true },
        { num: '#601', nome: 'Pedro H.', total: 42.00, itens: '1x O Paraense | 1x Bacuri', alerta: '🟢 PADRÃO: 10 MINUTOS', hora: 'há 4 min', isToday: true }
    ];

    let kdsMode = 'live';
    let kdsFilter = 'all';
    let kdsOnlyToday = false;
    let cachedLiveOrders = [];
    let lastRawSheetLength = 0;
    let autoRefreshTimer = null;

    // Forma 1 (Marco Zero à prova de fuso horário): salva índice da última linha da planilha
    let kdsBaselineRow = 0;
    let votesBaselineRow = 0;
    try {
        kdsBaselineRow = parseInt(localStorage.getItem('mb_kds_baseline_row') || '0', 10) || 0;
        votesBaselineRow = parseInt(localStorage.getItem('mb_votes_baseline_row') || '0', 10) || 0;
    } catch (e) {}

    function saveBaseline(key, val) {
        try { localStorage.setItem(key, String(val)); } catch (e) {}
    }

    function updateResetButtonsUI() {
        const kdsRest = document.getElementById('btn-kds-restore');
        const votesRest = document.getElementById('btn-votes-restore');
        if (kdsRest) kdsRest.style.display = kdsBaselineRow > 0 ? 'inline-flex' : 'none';
        if (votesRest) votesRest.style.display = votesBaselineRow > 0 ? 'inline-flex' : 'none';
    }

    function isSameLocalDay(dateObj) {
        if (!dateObj || isNaN(dateObj.getTime())) return true;
        const now = new Date();
        return dateObj.getFullYear() === now.getFullYear()
            && dateObj.getMonth() === now.getMonth()
            && dateObj.getDate() === now.getDate();
    }

    function parseBRL(val) {
        if (typeof val === 'number') return val;
        const cleaned = String(val || '0').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.');
        return parseFloat(cleaned) || 0;
    }

    function formatBRL(num) {
        return 'R$ ' + Number(num || 0).toFixed(2).replace('.', ',');
    }

    function normalizeSheetOrders(rows) {
        lastRawSheetLength = rows.length;
        // Se alguém limpou a planilha manualmente, zera baseline automaticamente
        if (kdsBaselineRow > rows.length) {
            kdsBaselineRow = 0;
            saveBaseline('mb_kds_baseline_row', 0);
        }
        updateResetButtonsUI();

        const sliced = kdsBaselineRow > 0 ? rows.slice(kdsBaselineRow) : rows;
        const list = [];
        sliced.slice().reverse().forEach(row => {
            if (!row[1] || row[1] === 'Nome do Cliente') return;
            const rawNome = String(row[1]);
            const alerta = String(row[4] || '');
            // Ignora votos do Conselho para manter o KDS 100% limpo
            if (alerta.includes('VOTO_DECISAO') || rawNome.startsWith('[VOTO]')) return;

            let num = '#---';
            let nome = rawNome;
            const m = rawNome.match(/^\[(#\d+)\]\s*(.*)$/);
            if (m) { num = m[1]; nome = m[2]; }
            else if (row[5] && String(row[5]).startsWith('#')) { num = String(row[5]); }

            const d = new Date(row[0]);
            const hora = !isNaN(d.getTime()) ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : String(row[0] || '');

            list.push({
                num,
                nome,
                total: parseBRL(row[2]),
                itens: String(row[3] || ''),
                alerta,
                hora,
                isToday: isSameLocalDay(d)
            });
        });
        return list;
    }

    function renderKDS(rawOrders) {
        const grid = document.getElementById('kds-cards-grid');
        const dot = document.getElementById('kds-live-dot');
        const statusTxt = document.getElementById('kds-status-text');
        if (!grid) return;

        const orders = (kdsMode === 'live' && kdsOnlyToday) ? rawOrders.filter(o => o.isToday) : rawOrders;

        const total = orders.length;
        const gargalos = orders.filter(o => o.alerta.includes('GARGALO')).length;
        const pctGargalo = total > 0 ? Math.round((gargalos / total) * 100) : 0;
        const ticketMedio = total > 0 ? orders.reduce((acc, o) => acc + o.total, 0) / total : 0;
        const leadTime = total === 0 ? '--' : (pctGargalo >= 40 ? '45–55 min' : (pctGargalo > 0 ? '28–40 min' : '10–15 min'));

        document.getElementById('kds-kpi-total').innerText = total;
        document.getElementById('kds-kpi-gargalo').innerText = `${gargalos} (${pctGargalo}%)`;
        document.getElementById('kds-kpi-ticket').innerText = formatBRL(ticketMedio);
        document.getElementById('kds-kpi-lead').innerText = leadTime;

        if (dot) dot.classList.toggle('alert', gargalos > 0);
        if (statusTxt) {
            statusTxt.innerText = kdsMode === 'sim'
                ? 'MODO SIMULAÇÃO (EXEMPLO DE SEXTA-FEIRA DE PICO)'
                : `AO VIVO NO GOOGLE SHEETS${kdsBaselineRow > 0 ? ' (ZERADO — SÓ NOVOS)' : ''}${kdsOnlyToday ? ' (APENAS HOJE)' : ''} • ${total} COMANDA(S)`;
        }

        const filtered = orders.filter(o => {
            if (kdsFilter === 'gargalo') return o.alerta.includes('GARGALO');
            if (kdsFilter === 'padrao') return !o.alerta.includes('GARGALO');
            return true;
        });

        if (filtered.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:32px 12px; color:#94A3B8; font-weight:700; font-size:0.9rem;">Nenhum pedido neste filtro ainda. Peça à turma para escanear o QR Code ou ative o <b>Modo Simulado</b>!</div>`;
            return;
        }

        grid.innerHTML = filtered.map(o => {
            const isG = o.alerta.includes('GARGALO');
            return `
                <div class="kds-ticket ${isG ? 'gargalo' : 'padrao'}">
                    <div class="ticket-head">
                        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                            <span class="ticket-num">${o.num}</span>
                            <strong style="font-size:0.9rem; color:#FFF; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${o.nome}</strong>
                        </div>
                        <span class="ticket-status">${isG ? '🔴 55 MIN' : '🟢 10 MIN'}</span>
                    </div>
                    <div class="ticket-items">${o.itens}</div>
                    <div class="ticket-foot">
                        <span>⏱ ${o.hora}</span>
                        <span style="color:#FBBF24;">${formatBRL(o.total)}</span>
                    </div>
                </div>`;
        }).join('');
    }

    window.fetchLiveKDS = function () {
        kdsMode = 'live';
        updateKdsModeButtons();
        const statusTxt = document.getElementById('kds-status-text');
        if (statusTxt) statusTxt.innerText = 'BUSCANDO PEDIDOS EM TEMPO REAL DA TURMA...';

        fetch(API_URL)
            .then(r => r.json())
            .then(data => {
                cachedLiveOrders = normalizeSheetOrders(data);
                renderKDS(cachedLiveOrders);
            })
            .catch(() => {
                if (statusTxt) statusTxt.innerText = 'SEM CONEXÃO — EXIBINDO MODO SIMULADO DE SEGURANÇA';
                kdsMode = 'sim';
                updateKdsModeButtons();
                renderKDS(SIMULATED_ORDERS);
            });
    };

    window.toggleKdsSimMode = function () {
        if (kdsMode === 'sim') {
            fetchLiveKDS();
        } else {
            kdsMode = 'sim';
            updateKdsModeButtons();
            renderKDS(SIMULATED_ORDERS);
        }
    };

    window.toggleKdsToday = function (btn) {
        kdsOnlyToday = !kdsOnlyToday;
        btn.classList.toggle('active', kdsOnlyToday);
        btn.innerHTML = kdsOnlyToday
            ? '<i class="fa-solid fa-calendar-day"></i> Só Hoje: ON'
            : '<i class="fa-solid fa-calendar-day"></i> Só Hoje: OFF';
        renderKDS(kdsMode === 'sim' ? SIMULATED_ORDERS : cachedLiveOrders);
    };

    window.zeroKdsNow = function () {
        kdsMode = 'live';
        updateKdsModeButtons();
        const statusTxt = document.getElementById('kds-status-text');
        if (statusTxt) statusTxt.innerText = 'ZERANDO KDS — AGUARDANDO NOVOS PEDIDOS...';

        fetch(API_URL)
            .then(r => r.json())
            .then(data => {
                kdsBaselineRow = data.length;
                saveBaseline('mb_kds_baseline_row', kdsBaselineRow);
                cachedLiveOrders = [];
                updateResetButtonsUI();
                renderKDS([]);
            })
            .catch(() => {
                kdsBaselineRow = Math.max(kdsBaselineRow, lastRawSheetLength);
                saveBaseline('mb_kds_baseline_row', kdsBaselineRow);
                cachedLiveOrders = [];
                updateResetButtonsUI();
                renderKDS([]);
            });
    };

    window.restoreKdsHistory = function () {
        kdsBaselineRow = 0;
        saveBaseline('mb_kds_baseline_row', 0);
        updateResetButtonsUI();
        fetchLiveKDS();
    };

    function updateKdsModeButtons() {
        const simBtn = document.getElementById('btn-kds-sim');
        if (simBtn) {
            simBtn.classList.toggle('active', kdsMode === 'sim');
            simBtn.innerHTML = kdsMode === 'sim'
                ? '<i class="fa-solid fa-satellite-dish"></i> Voltar ao Vivo'
                : '<i class="fa-solid fa-flask"></i> Modo Simulado';
        }
    }

    window.setKdsFilter = function (f, btn) {
        kdsFilter = f;
        document.querySelectorAll('.kds-filter-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderKDS(kdsMode === 'sim' ? SIMULATED_ORDERS : cachedLiveOrders);
    };

    window.toggleKdsAutoRefresh = function (btn) {
        if (autoRefreshTimer) {
            clearInterval(autoRefreshTimer);
            autoRefreshTimer = null;
            btn.classList.remove('active');
            btn.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> Auto 10s: OFF';
        } else {
            fetchLiveKDS();
            autoRefreshTimer = setInterval(() => {
                if (kdsMode === 'live') fetchLiveKDS();
            }, 10000);
            btn.classList.add('active');
            btn.innerHTML = '<i class="fa-solid fa-clock-rotate-left fa-spin"></i> Auto 10s: ON';
        }
    };

    // =========================================================================
    // 7. CENA 06 — PERSONAGENS
    // =========================================================================
    window.focusCharacter = function (card) {
        document.querySelectorAll('.char-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
    };

    // =========================================================================
    // 8. CENA 10 — LIBERAÇÃO DO ARCADE MATCHBURGER
    // =========================================================================
    let arcadeUnlocked = false;
    window.toggleArcadeUnlock = function () {
        arcadeUnlocked = !arcadeUnlocked;
        const panel = document.getElementById('arcade-panel');
        const statusText = document.getElementById('arcade-live-status');
        const btn = document.getElementById('btn-unlock-arcade');
        if (panel) panel.classList.toggle('unlocked', arcadeUnlocked);
        if (statusText) {
            statusText.innerHTML = arcadeUnlocked
                ? '<strong style="color:#6EE7B7;">🟢 ARCADE LIBERADO PARA A TURMA!</strong><span style="display:block;font-size:0.78rem;color:#D1FAE5;">Podem jogar o Bolão do Atraso e os 5 mini-games no celular agora!</span>'
                : '<strong style="color:#FCA5A5;">🔴 AGUARDANDO SINAL DA EQUIPE</strong><span style="display:block;font-size:0.78rem;color:#CBD5E1;">Clique ao lado para dar o sinal verde no telão</span>';
        }
        if (btn) {
            btn.innerHTML = arcadeUnlocked
                ? '<i class="fa-solid fa-lock-open"></i> Arcade Liberado!'
                : '<i class="fa-solid fa-gamepad"></i> Liberar Arcade Agora';
        }
    };

    // =========================================================================
    // 9. CENA 11 — VOTAÇÃO DO CONSELHO AO VIVO (CELULAR -> GOOGLE SHEETS -> TELÃO)
    // =========================================================================
    const manualVotes = { A: 0, B: 0, C: 0, D: 0 };
    let sheetVotes = { A: 0, B: 0, C: 0, D: 0 };
    let voterFeed = [];
    let voteOnlyToday = false;
    let voteAutoTimer = null;

    function parseSheetVotes(rows) {
        lastRawSheetLength = rows.length;
        if (votesBaselineRow > rows.length) {
            votesBaselineRow = 0;
            saveBaseline('mb_votes_baseline_row', 0);
        }
        updateResetButtonsUI();

        const sliced = votesBaselineRow > 0 ? rows.slice(votesBaselineRow) : rows;
        // Deduplica por nome do aluno (mantendo sempre o ÚLTIMO voto do aluno caso ele mude de ideia)
        const latestByVoter = new Map();

        sliced.forEach(row => {
            if (!row[1]) return;
            const rawNome = String(row[1]);
            const alerta = String(row[4] || '');
            const itens = String(row[3] || '');
            if (!alerta.includes('VOTO_DECISAO') && !rawNome.startsWith('[VOTO]')) return;

            const d = new Date(row[0]);
            if (voteOnlyToday && !isSameLocalDay(d)) return;

            const voterName = rawNome.replace(/^\[VOTO\]\s*/i, '').trim() || 'Anônimo';
            const matchAlt = itens.match(/ALT_([ABCD])/i);
            if (!matchAlt) return;
            const altKey = matchAlt[1].toUpperCase();
            const hora = !isNaN(d.getTime()) ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';

            latestByVoter.set(voterName.toLowerCase(), {
                name: voterName,
                alt: altKey,
                hora
            });
        });

        const counts = { A: 0, B: 0, C: 0, D: 0 };
        const feed = [];
        latestByVoter.forEach(v => {
            counts[v.alt] = (counts[v.alt] || 0) + 1;
            feed.push(v);
        });
        feed.reverse();
        return { counts, feed };
    }

    function renderLiveVotes() {
        const totals = {
            A: sheetVotes.A + manualVotes.A,
            B: sheetVotes.B + manualVotes.B,
            C: sheetVotes.C + manualVotes.C,
            D: sheetVotes.D + manualVotes.D
        };
        const grandTotal = totals.A + totals.B + totals.C + totals.D;

        const totalBadge = document.getElementById('live-votes-total');
        if (totalBadge) totalBadge.innerText = `${grandTotal} voto${grandTotal === 1 ? '' : 's'}`;

        ['A', 'B', 'C', 'D'].forEach(k => {
            const pct = grandTotal > 0 ? Math.round((totals[k] / grandTotal) * 100) : 0;
            const cEl = document.getElementById(`lv-count-${k}`);
            const pEl = document.getElementById(`lv-pct-${k}`);
            const bEl = document.getElementById(`lv-bar-${k}`);
            if (cEl) cEl.innerText = totals[k];
            if (pEl) pEl.innerText = `${pct}%`;
            if (bEl) bEl.style.width = `${pct}%`;
        });

        const feedEl = document.getElementById('voter-feed-list');
        if (feedEl) {
            if (voterFeed.length === 0) {
                feedEl.innerHTML = `<div style="text-align:center; padding:24px 10px; color:#94A3B8; font-size:0.8rem; font-weight:600;">Aguardando votos dos celulares da turma...<br><span style="font-size:0.72rem; color:#64748B;">(No app, role abaixo do Arcade MatchBurger!)</span></div>`;
            } else {
                // Cor neutra igual para todas as alternativas (100% imparcial!)
                feedEl.innerHTML = voterFeed.map(v => `
                    <div class="voter-chip">
                        <strong style="color:#F8FAFC; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${v.name}</strong>
                        <span style="display:flex; align-items:center; gap:6px; shrink:0;">
                            <span style="background:rgba(255,255,255,0.08); color:#FBBF24; font-weight:900; padding:2px 8px; border-radius:6px;">ALT ${v.alt}</span>
                            <small style="color:#64748B;">${v.hora}</small>
                        </span>
                    </div>`).join('');
            }
        }
    }

    window.fetchLiveVotes = function () {
        const st = document.getElementById('votes-sync-label');
        if (st) st.innerText = 'Atualizando votos da planilha...';

        fetch(API_URL)
            .then(r => r.json())
            .then(data => {
                const parsed = parseSheetVotes(data);
                sheetVotes = parsed.counts;
                voterFeed = parsed.feed;
                renderLiveVotes();
                if (st) st.innerText = `Conectado ao vivo (${voterFeed.length} via celular${votesBaselineRow > 0 ? ' • zerado' : ''}${voteOnlyToday ? ' • hoje' : ''})`;
            })
            .catch(() => {
                if (st) st.innerText = 'Sem conexão — use os botões + / − manuais ao lado';
                renderLiveVotes();
            });
    };

    window.toggleVotesAutoRefresh = function (btn) {
        if (voteAutoTimer) {
            clearInterval(voteAutoTimer);
            voteAutoTimer = null;
            btn.classList.remove('active');
            btn.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> Tempo Real 5s: OFF';
        } else {
            fetchLiveVotes();
            voteAutoTimer = setInterval(fetchLiveVotes, 5000);
            btn.classList.add('active');
            btn.innerHTML = '<i class="fa-solid fa-satellite-dish fa-beat"></i> Tempo Real 5s: ON';
        }
    };

    window.toggleVotesToday = function (btn) {
        voteOnlyToday = !voteOnlyToday;
        btn.classList.toggle('active', voteOnlyToday);
        btn.innerHTML = voteOnlyToday
            ? '<i class="fa-solid fa-calendar-day"></i> Só Hoje: ON'
            : '<i class="fa-solid fa-calendar-day"></i> Só Hoje: OFF';
        fetchLiveVotes();
    };

    window.adjustManualVote = function (key, delta) {
        const nextTotal = sheetVotes[key] + manualVotes[key] + delta;
        if (nextTotal < 0) return;
        manualVotes[key] += delta;
        renderLiveVotes();
    };

    window.zeroVotesNow = function () {
        ['A', 'B', 'C', 'D'].forEach(k => manualVotes[k] = 0);
        document.querySelectorAll('.live-alt-row').forEach(r => r.classList.remove('winner-alt'));
        const st = document.getElementById('votes-sync-label');
        if (st) st.innerText = 'Zerando placar — aguardando novos votos...';

        fetch(API_URL)
            .then(r => r.json())
            .then(data => {
                votesBaselineRow = data.length;
                saveBaseline('mb_votes_baseline_row', votesBaselineRow);
                sheetVotes = { A: 0, B: 0, C: 0, D: 0 };
                voterFeed = [];
                updateResetButtonsUI();
                renderLiveVotes();
                if (st) st.innerText = 'Placar zerado! Contabilizando apenas novos votos.';
            })
            .catch(() => {
                votesBaselineRow = Math.max(votesBaselineRow, lastRawSheetLength);
                saveBaseline('mb_votes_baseline_row', votesBaselineRow);
                sheetVotes = { A: 0, B: 0, C: 0, D: 0 };
                voterFeed = [];
                updateResetButtonsUI();
                renderLiveVotes();
            });
    };

    window.restoreVotesHistory = function () {
        votesBaselineRow = 0;
        saveBaseline('mb_votes_baseline_row', 0);
        updateResetButtonsUI();
        fetchLiveVotes();
    };

    window.crownLiveAlt = function (key) {
        const target = document.getElementById(`lv-row-${key}`);
        const already = target && target.classList.contains('winner-alt');
        document.querySelectorAll('.live-alt-row').forEach(r => r.classList.remove('winner-alt'));
        if (!already && target) target.classList.add('winner-alt');
    };

    // =========================================================================
    // 10. CENA 12 — ABAS DE FECHAMENTO & QUESTÕES CLICÁVEIS
    // =========================================================================
    window.switchClosingTab = function (tabId, btn) {
        document.querySelectorAll('.closing-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.closing-tab-pane').forEach(p => p.classList.remove('active'));
        if (btn) btn.classList.add('active');
        const pane = document.getElementById(tabId);
        if (pane) pane.classList.add('active');
    };

    window.focusQuestion = function (card) {
        const isFocused = card.classList.contains('focused');
        document.querySelectorAll('.q-card').forEach(q => q.classList.remove('focused'));
        if (!isFocused) card.classList.add('focused');
    };

    document.addEventListener('DOMContentLoaded', () => {
        buildDockDotsAndMenu();
        renderMiniStack();
        updateResetButtonsUI();
        renderLiveVotes();
    });
})();
