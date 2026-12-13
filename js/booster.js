/* ===== Ragnarök Atlas — js/booster.js =====
   Página Evento Booster (Booster Costume Enchant do Evento de
   Evolução): pedras visuais de classe, genéricas e premium, com o card como
   item principal e a pedra física anotada. Dados em
   data/encantos_booster.json (db.booster). */

/* Frases de efeito viram bullets. "Conjunto…"/"Set with…" iniciam item
   próprio; frase que não inicia um conjunto e vem depois de um entra como
   continuação dele (ex.: "Ao usar …" que descreve o conjunto). Abreviações
   (máx., nv., Lv.) não fecham frase. */
const RE_BOOSTER_ABREV = /(?:máx|nv|Lv)\.$/i;
const RE_BOOSTER_CONJUNTO = /^(?:Conjunto|Set with)\b/;

/* Grupo de slot de cada seção (filtro selecionável por slot). */
const RE_BOOSTER_GRUPO_SLOT = {
    capa: "capa",
    topo1: "topo",
    topo2: "topo",
    meio1: "meio",
    meio2: "meio",
    baixo1: "baixo",
    baixo2: "baixo",
    premium: "premium",
    armas2: "armas",
    armas3: "armas",
};

/* Família da pedra para o filtro por classe: tira o slot entre parênteses
   (pt e EN) e a versão ("II", número) — "Paladino II (Meio)" e
   "Paladino (Meio)" filtram juntas como "Paladino". */
function boosterFamilia(nome) {
    return String(nome || "")
        .replace(/\s*\((?:Capa|Topo|Meio|Baixo|Dual|Upper|Middle|Lower|Garment)\)$/i, "")
        .replace(/\s+(?:II|\d+)$/, "")
        .trim();
}

function boosterEfeitoBullets(efeito) {
    const frases = [];
    for (const f of efeito.split(/(?<=[.!?])\s+/)) {
        const anterior = frases[frases.length - 1];
        if (anterior !== undefined && RE_BOOSTER_ABREV.test(anterior)) {
            frases[frases.length - 1] = `${anterior} ${f}`;
        } else {
            frases.push(f);
        }
    }
    const itens = [];
    for (const f of frases) {
        const anterior = itens[itens.length - 1];
        if (anterior !== undefined && RE_BOOSTER_CONJUNTO.test(anterior) && !RE_BOOSTER_CONJUNTO.test(f)) {
            itens[itens.length - 1] = `${anterior} ${f}`;
        } else {
            itens.push(f);
        }
    }
    return itens;
}

function boosterLinha(p) {
    const busca = `${p.nome} ${p.pedra || ""} ${p.efeito}`.replace(/[{}\[\]]/g, "").toLocaleLowerCase();
    return (
        `<tr data-booster-row data-classe="${esc(boosterFamilia(p.nome))}" data-search="${esc(busca)}">` +
        `<td>${itemLink(p.nome)}</td>` +
        `<td>${p.pedra ? itemLinkById(p.pedraId, p.pedra) : "—"}</td>` +
        `<td><ul class="obs-list">${boosterEfeitoBullets(p.efeito)
            .map((b) => `<li>${richText(b)}</li>`)
            .join("")}</ul></td></tr>`
    );
}

function boosterSecao(secao) {
    return (
        `<section data-booster-secao data-slot-grupo="${RE_BOOSTER_GRUPO_SLOT[secao.id] || ""}">` +
        secH(esc(secao.titulo), esc(secao.subtitulo || "")) +
        tbl(
            ths([t("booster.colPedra"), t("booster.colPedraFisica"), t("booster.colEfeito")]),
            (secao.pedras || []).map(boosterLinha).join(""),
            "grouped-table align-top"
        ) +
        `</section>`
    );
}

/* Opções dos selects de filtro: classes derivadas APENAS das pedras de
   classe (capa/topo/meio/baixo — uma opção por classe, juntando as versões
   I/II); slots presentes nas seções. */
function boosterOpcoesClasse(secoes) {
    const familias = new Set(
        secoes
            .filter((s) => ["capa", "topo", "meio", "baixo"].includes(RE_BOOSTER_GRUPO_SLOT[s.id]))
            .flatMap((s) => (s.pedras || []).map((p) => boosterFamilia(p.nome)))
    );
    return [...familias].sort((a, b) => a.localeCompare(b, localeAtual()));
}

function boosterOpcoesSlot(secoes) {
    return [...new Set(secoes.map((s) => RE_BOOSTER_GRUPO_SLOT[s.id]).filter(Boolean))];
}

function boosterSelect(id, rotulo, opcoes, rotuloTodas) {
    /* opcoes: pares [valor, rótulo] — o valor é a chave usada pelo filtro. */
    return (
        `<select id="${id}" aria-label="${esc(rotulo)}">` +
        `<option value="">${esc(rotuloTodas)}</option>` +
        opcoes.map(([v, rotuloOpcao]) => `<option value="${esc(v)}">${esc(rotuloOpcao)}</option>`).join("") +
        `</select>`
    );
}

/* Painéis lado a lado: lojas do evento (uma sub-tabela por loja) e
   equipamentos encantáveis (conteúdo que antes era nota corrida). */
function boosterPaineis(dados) {
    const lojas = dados.lojas || [];
    const equipamentos = (dados.equipamentos || []).map((e) => [
        richText(e.nome),
        richText(e.slots),
        richText(e.detalhe),
    ]);
    if (!lojas.length && !equipamentos.length) return "";
    const tabelasLojas = lojas
        .map(
            (loja) =>
                `<h3>${esc(loja.nome)}</h3>` +
                (loja.moeda ? `<p class="booster-loja-moeda">${richText(loja.moeda)}</p>` : "") +
                tbl(
                    ths([t("comum.item"), t("booster.colCusto"), t("booster.colDetalhe")]),
                    trs(
                        (loja.itens || []).map((i) => [richText(i.nome), richText(i.custo), richText(i.detalhe ?? "—")])
                    ),
                    "grouped-table align-top"
                )
        )
        .join("");
    return (
        `<div class="booster-paineis">` +
        (lojas.length
            ? `<section class="booster-painel"><h2>${esc(t("booster.lojasH"))}</h2>${tabelasLojas}</section>`
            : "") +
        (equipamentos.length
            ? `<section class="booster-painel"><h2>${esc(t("booster.equipH"))}</h2>` +
              tbl(
                  ths([t("booster.colEquip"), t("booster.colSlots"), t("booster.colDetalhe")]),
                  trs(equipamentos),
                  "grouped-table align-top"
              ) +
              `</section>`
            : "") +
        `</div>`
    );
}

function boosterView() {
    const dados = db.booster || {};
    const secoes = dados.secoes || [];
    const totalPedras = secoes.reduce((n, s) => n + (s.pedras || []).length, 0);
    const notas = (dados.notas || []).map((n) => `<p>${richText(n)}</p>`).join("");
    const rotuloClasse = t("booster.filtroClasse"),
        rotuloSlot = t("booster.filtroSlot");
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("booster.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("booster.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("booster.subtitulo"))}</p>` +
        `</div><span class="count-pill">${tf("booster.countPill", { n: totalPedras })}</span></div>` +
        `<div class="panel-note lg">${notas}</div>` +
        `${boosterPaineis(dados)}` +
        `${avisoSeFalha("booster")}` +
        `<div class="toolbar">` +
        boosterSelect(
            "boosterFiltroClasse",
            rotuloClasse,
            boosterOpcoesClasse(secoes).map((c) => [c, c]),
            t("booster.filtroTodasClasse")
        ) +
        boosterSelect(
            "boosterFiltroSlot",
            rotuloSlot,
            boosterOpcoesSlot(secoes).map((g) => [g, t(`booster.slot.${g}`)]),
            t("booster.filtroTodosSlot")
        ) +
        `</div>` +
        secoes.map(boosterSecao).join("") +
        `<p id="boosterVazio" class="panel-note" hidden>${esc(t("tabelas.vazio"))}</p>`
    );
}
