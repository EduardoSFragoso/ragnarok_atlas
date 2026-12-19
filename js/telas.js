/* ===== Ragnarök Atlas — js/telas.js =====
   Navegação e telas: início, fontes, render() e eventos do conteúdo. */

function setView(view) {
    /* Guia do Booster encerrada (escondida por aplicarVisibilidadeBooster):
       a página continua no código, mas não abre. */
    if (view === "booster" && $(".nav-link[data-view='booster']")?.hidden) view = "inicio";
    currentView = view;
    $$(".nav-link").forEach((b) => {
        const on = b.dataset.view === view;
        b.classList.toggle("active", on);
        if (on) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
    });
    const crumb = t(`crumb.${view}`);
    $("#crumb").textContent = crumb || t("crumb.inicio");
    render();
    /* A URL reflete a guia atual (#guia, #livros…) para copiar/colar e para os
       botões voltar/avançar. pushState não dispara hashchange nem rola a página. */
    if (window.location.hash !== `#${view}`) window.history.pushState(null, "", `#${view}`);
}

/* Guia correspondente ao hash da URL, validado contra o menu; "" se o hash
   estiver ausente ou não for uma guia conhecida (hash estranho é ignorado).
   Guias escondidas (ex.: Booster após o evento) não counts como conhecidas. */
function viewDoHash() {
    const hash = window.location.hash.slice(1);
    return $$(".nav-link").some((b) => b.dataset.view === hash && !b.hidden) ? hash : "";
}

/* Evento Booster termina em 04/01/2027 (horário de Brasília): depois disso a
   guia some do menu e dos cards da início, sem apagar a página. Para
   reativar, adianta a data abaixo. */
const EVENTO_BOOSTER_FIM = "2027-01-05T03:00:00Z"; // 05/01/2027 00:00 -03:00

/** true enquanto o evento está ativo (`agora` é injetável para os testes). */
function boosterAtivo(agora = Date.now()) {
    return agora < new Date(EVENTO_BOOSTER_FIM).getTime();
}

/* Esconde a guia do Booster (menu + card da início) quando o evento acabar;
   a guarda em setView/viewDoHash impede abrir pela URL. */
function aplicarVisibilidadeBooster(agora = Date.now()) {
    if (boosterAtivo(agora)) return;
    $$('[data-view="booster"], [data-go="booster"]').forEach((el) => (el.hidden = true));
}

/* Voltar/avançar do navegador navegam entre as guias. Hash desconhecido: fica
   na guia atual (o hash só é autoritativo na carga inicial). */
window.addEventListener("popstate", () => {
    const view = viewDoHash();
    if (view && view !== currentView) setView(view);
});
function landing() {
    return (
        `<div class="eyebrow">${esc(t("inicio.eyebrow"))}</div>
<div class="section-heading">` +
        `<div><h2>${esc(t("inicio.titulo"))}</h2><p>${esc(t("inicio.subtitulo"))}</p>` +
        `</div></div><div class="quick-grid">${[
            ["guia", "❖", "inicio.card.guia.t", "inicio.card.guia.d"],
            ["diarias", "⟳", "inicio.card.diarias.t", "inicio.card.diarias.d"],
            ["equipamentos", "◈", "inicio.card.equipamentos.t", "inicio.card.equipamentos.d"],
            ["encantamentos", "✳", "inicio.card.encantamentos.t", "inicio.card.encantamentos.d"],
            ["booster", "✦", "inicio.card.booster.t", "inicio.card.booster.d"],
            ["custos", "◇", "inicio.card.custos.t", "inicio.card.custos.d"],
            ["reformas", "↗", "inicio.card.reformas.t", "inicio.card.reformas.d"],
            ["livros", "❂", "inicio.card.livros.t", "inicio.card.livros.d"],
            ["grau", "⬆", "inicio.card.grau.t", "inicio.card.grau.d"],
            ["reciclagem", "♻", "inicio.card.reciclagem.t", "inicio.card.reciclagem.d"],
            ["calculadoras", "∑", "inicio.card.calculadoras.t", "inicio.card.calculadoras.d"],
            ["fontes", "↗", "inicio.card.fontes.t", "inicio.card.fontes.d"],
        ]
            .map(
                ([vista, icone, chaveTitulo, chaveTexto]) =>
                    `<button class="quick-card card" data-go="${vista}"><span class="quick-icon">${icone}` +
                    `</span><h3>${esc(t(chaveTitulo))}</h3><p>${esc(t(chaveTexto))}</p></button>`
            )
            .join("")}` +
        `</div>`
    );
}

function sourceView() {
    const categories = [...new Set(BROWIKI.map(([categoria]) => categoria))].sort(
        (a, b) => episodeRank(b) - episodeRank(a) || a.localeCompare(b, localeAtual())
    );
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("fontes.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("fontes.titulo"))}</h1><p class="page-subtitle">${esc(t("fontes.subtitulo"))}` +
        `</p>` +
        `</div><span class="count-pill">${BROWIKI.length + HAZY_EP.length + IROWIKI.length + EVENTOS.filter(([url]) => url).length + 4}` +
        ` ${esc(t("fontes.links"))}</span>` +
        `</div>${avisoSeFalha("referencias")}<div class="panel-note">${t("fontes.nota")} <br>` +
        `${t("fontes.aviso")}<br>` +
        `${t("fontes.fan")}` +
        `</div><div class="section-heading"><div><h2>${esc(t("fontes.bases.h"))}</h2></div>` +
        `</div><div class="source-grid"><article class="card source-card"><h3>${esc(t("fontes.divine.h"))}</h3>` +
        `<a href="https://www.divine-pride.net/tools/api-doc" target="_blank" rel="noopener noreferrer">${esc(t("fontes.divine.doc"))}</a>` +
        `<p>${esc(t("fontes.divine.d"))}</p>` +
        `</article><article class="card source-card"><h3>${esc(t("fontes.termos.h"))}</h3>` +
        `<a href="https://divine.inc/terms" ` +
        `target="_blank" rel="noopener noreferrer">${esc(t("fontes.termos.ler"))}</a>` +
        `<p>${esc(t("fontes.termos.d"))}</p>` +
        `</article></div><div class="section-heading"><div><h2>${esc(t("fontes.automatron.h"))}</h2>` +
        `<p>${esc(t("fontes.automatron.p"))}</p></div></div>` +
        `<div class="source-grid"><article class="card source-card"><h3>${esc(t("fontes.autoRef.h"))}</h3>` +
        `<a href="https://ragnaplace.com/pt/laro-pt/item/100252/refinador-de-automatron" target="_blank" rel="noopener ` +
        `noreferrer">${esc(t("fontes.autoRef.l"))}</a>` +
        `<p>${esc(t("fontes.autoRef.d"))}</p></article><article class="card source-card">` +
        `<h3>${esc(t("fontes.hazyGlacier.h"))}</h3><a href="https://hazyforest.com/enchants:glacier_weapons" ` +
        `target="_blank" rel="noopener noreferrer">${esc(t("fontes.hazyGlacier.l"))}</a>` +
        `<p>${esc(t("fontes.hazyGlacier.d"))}</p>` +
        `</article></div>${categories
            .map(
                (cat) =>
                    `<div class="section-heading"><div><h2>${esc(cat)}</h2></div></div><div class="source-grid">` +
                    `${BROWIKI.filter(([categoria]) => categoria === cat)
                        .map(
                            ([, nome, url]) =>
                                `<article class="card source-card"><h3>${esc(nome)}</h3><a href="${esc(url)}` +
                                `" target="_blank" rel="noopener ` +
                                `noreferrer">${esc(t("fontes.browiki.l"))}</a>` +
                                `</article>`
                        )
                        .join("")}` +
                    `</div>`
            )
            .join("")}` +
        `<div class="section-heading"><div><h2>${esc(t("fontes.hazy.h"))}</h2>` +
        `<p>${esc(t("fontes.hazy.p"))}` +
        `</div></div><div class="source-grid">${HAZY_EP.map(
            ([, nome, url]) =>
                `<article class="card source-card"><h3>${esc(nome)}</h3><a href="${esc(url)}` +
                `" target="_blank" rel="noopener ` +
                `noreferrer">${esc(t("fontes.hazy.l"))}</a>` +
                `</article>`
        ).join("")}` +
        `</div><div class="section-heading"><div><h2>${esc(t("fontes.irowiki.h"))}</h2>` +
        `<p>${esc(t("fontes.irowiki.p"))}` +
        `</div></div><div class="source-grid">${IROWIKI.map(
            ([, nome, url]) =>
                `<article class="card source-card"><h3>${esc(nome)}</h3><a href="${esc(url)}` +
                `" target="_blank" rel="noopener ` +
                `noreferrer">${esc(t("fontes.irowiki.l"))}</a>` +
                `</article>`
        ).join("")}` +
        `</div><div class="section-heading"><div><h2>${esc(t("fontes.eventos.h"))}</h2>` +
        `<p>${esc(t("fontes.eventos.p"))}</p></div></div><div class="source-grid">${EVENTOS.map(
            ([nome, url]) =>
                `<article class="card source-card"><h3>${esc(nome)}</h3>` +
                (url
                    ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(
                          t("fontes.eventos.ragna.l")
                      )}</a>`
                    : "") +
                `<p>${esc(t(url ? "fontes.eventos.ragna.d" : "fontes.eventos.ingame.d"))}</p>` +
                `</article>`
        ).join("")}</div>` +
        `<div class="section-heading"><div><h2>${esc(t("fontes.notas.h"))}</h2><p>${esc(t("fontes.notas.p"))}</p>` +
        `</div></div><div class="card source-card"><p>${t("fontes.notas.estruturados")}</p>` +
        `<p>${t("fontes.notas.receitas")}</p>` +
        `<p>${t("fontes.notas.mapas")}</p>` +
        `<p>${t("fontes.notas.licencas")}</p>` +
        `</div>`
    );
}

function render() {
    const host = $("#content");
    try {
        if (currentView === "inicio") defineHTML(host, seguro(landing, "visão geral"));
        else if (currentView === "guia") defineHTML(host, seguro(guideView, "guia de episódio"));
        else if (currentView === "diarias") defineHTML(host, seguro(diariasView, "missões diárias"));
        else if (TABLES[currentView])
            defineHTML(
                host,
                seguro(() => tableView(currentView), currentView)
            );
        else if (currentView === "reformas") defineHTML(host, seguro(reformView, "reforma"));
        else if (currentView === "livros") defineHTML(host, seguro(booksView, "livros fantásticos"));
        else if (currentView === "booster") defineHTML(host, seguro(boosterView, "encantamentos do booster"));
        else if (currentView === "grau") defineHTML(host, seguro(upgradesView, "grau & refinamento"));
        else if (currentView === "reciclagem") defineHTML(host, seguro(recycleView, "reciclagem"));
        else if (currentView === "calculadoras") defineHTML(host, seguro(calcView, "calculadoras"));
        else defineHTML(host, seguro(sourceView, "fontes"));
        if (TABLES[currentView]) seguro(() => renderDataTable(currentView), `tabela ${currentView}`);
        if (currentView === "reformas") seguro(renderReformTable, "tabela reforma");
    } catch (err) {
        console.error("Erro ao renderizar:", err);
        defineHTML(host, caixaErroHtml(t("erro.inesperado"), err && err.message));
    }
    try {
        bindContent();
        if (currentView === "diarias") bindDiariasEstoque();
        if (currentView === "grau") bindUpgrades();
    } catch (err) {
        console.error("Erro ao ligar os eventos da página:", err);
    }
}

function bindContent() {
    $$(".nav-link").forEach((b) => (b.onclick = () => setView(b.dataset.view)));
    $$("[data-go]").forEach((b) => (b.onclick = () => setView(b.dataset.go)));
    $("#epSelect")?.addEventListener("change", (e) => {
        activeEpid = e.target.value;
        render();
    });
    /* Busca com debounce: o termo vive em globalTerm (fonte única). */
    const refiltrarTabela = debounce(
        () => (currentView === "reformas" ? renderReformTable() : renderDataTable(currentView)),
        150
    );
    $("#tableSearch")?.addEventListener("input", (e) => {
        globalTerm = e.target.value;
        refiltrarTabela();
    });
    $("#episodeFilter")?.addEventListener("change", () => renderDataTable(currentView));
    /* Filtros de slot/classe das guias (Categoria em Equipamentos;
       Equipamento-alvo e Tipo de efeito em Encantamentos). */
    ["catFilter", "alvoFilter", "efeitoFilter"].forEach((id) =>
        $(`#${id}`)?.addEventListener("change", () => renderDataTable(currentView))
    );
    $("#clearFilters")?.addEventListener("click", () => {
        if ($("#tableSearch")) $("#tableSearch").value = "";
        if ($("#globalSearch")) $("#globalSearch").value = "";
        if ($("#episodeFilter")) $("#episodeFilter").value = "";
        ["catFilter", "alvoFilter", "efeitoFilter"].forEach((id) => {
            if ($(`#${id}`)) $(`#${id}`).value = "";
        });
        globalTerm = "";
        renderDataTable(currentView);
    });
    $("#diaSelect")?.addEventListener("change", (e) => {
        activeDiaEp = e.target.value;
        render();
    });
    $("#diaBonus")?.addEventListener("change", (e) => {
        diaBonus = e.target.checked;
        render();
    });
    $$("[data-calc]").forEach(
        (b) =>
            (b.onclick = () => {
                defineHTML($("#calcMount"), calcPanel(b.dataset.calc));
                $$("[data-calc]").forEach((x) => x.classList.toggle("active", x === b));
                bindCalc();
                $("#calcMount").scrollIntoView({ behavior: "smooth", block: "nearest" });
            })
    );
    const filtrarReceitas = debounce((valor) => {
        const termo = valor.toLocaleLowerCase(localeAtual());
        $$("#recipeRows [data-recipe-row]").forEach((r) => (r.hidden = !r.dataset.search.includes(termo)));
    }, 150);
    $("#recipeSearch")?.addEventListener("input", (e) => filtrarReceitas(e.target.value));
    /* Filtros da página Evento Booster:
       - Visuais (pedras): slot + classe escondem linhas fora do recorte e
         seções fora do slot ou que ficaram sem linhas visíveis.
       - Equipamentos: slot esconde colunas inteiras; classe esconde itens
         com classe conhecida fora do recorte (itens sem classe ficam). */
    const filtrarBooster = () => {
        const classe = $("#boosterFiltroClasse")?.value ?? "";
        const slot = $("#boosterFiltroSlot")?.value ?? "";
        let visiveis = 0;
        $$("#content [data-booster-secao]").forEach((sec) => {
            const slotFora = slot !== "" && sec.dataset.slotGrupo !== slot;
            sec.querySelectorAll("[data-booster-row]").forEach((r) => {
                const mostra = !slotFora && (!classe || r.dataset.classe === classe);
                r.hidden = !mostra;
                if (mostra) visiveis++;
            });
            sec.hidden = slotFora || (classe !== "" && !sec.querySelector("[data-booster-row]:not([hidden])"));
        });
        const vazio = $("#boosterVazio");
        if (vazio) vazio.hidden = visiveis > 0;
    };
    $("#boosterFiltroClasse")?.addEventListener("change", filtrarBooster);
    $("#boosterFiltroSlot")?.addEventListener("change", filtrarBooster);
    const filtrarEquip = () => {
        const slot = $("#boosterFiltroSlotEquip")?.value ?? "";
        const classe = $("#boosterFiltroClasseEquip")?.value ?? "";
        $$("#content [data-equip-slot]").forEach((col) => {
            col.querySelectorAll("li[data-classe]").forEach((li) => {
                li.hidden = classe !== "" && li.dataset.classe !== classe;
            });
            col.hidden =
                (slot !== "" && col.dataset.equipSlot !== slot) ||
                (classe !== "" && !col.querySelector("li:not([hidden])"));
        });
    };
    $("#boosterFiltroSlotEquip")?.addEventListener("change", filtrarEquip);
    $("#boosterFiltroClasseEquip")?.addEventListener("change", filtrarEquip);
    /* Abas da página Booster (encantamentos): cada grupo (data-aba-grupo) é
       independente — só o painel da aba ativa do grupo fica visível
       (data-aba-painel="<grupo>-<aba>"). */
    $$("#content .booster-aba").forEach((b) =>
        b.addEventListener("click", () => {
            const grupo = b.closest("[data-aba-grupo]")?.dataset.abaGrupo;
            if (!grupo) return;
            $$("#content [data-aba-grupo]").forEach((g) => {
                if (g.dataset.abaGrupo !== grupo) return;
                [...g.querySelectorAll(".booster-aba")].forEach((x) => {
                    const ativa = x === b;
                    x.classList.toggle("ativa", ativa);
                    x.setAttribute("aria-pressed", String(ativa));
                });
            });
            const chave = `${grupo}-${b.dataset.aba}`;
            $$("#content [data-aba-painel]").forEach((p) => {
                if (p.dataset.abaPainel.startsWith(`${grupo}-`)) p.hidden = p.dataset.abaPainel !== chave;
            });
        })
    );
    bindCalc();
}
