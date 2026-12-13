/* ===== Ragnarök Atlas — js/booster.js =====
   Página Encantamentos do Booster (Booster Costume Enchant do Evento de
   Evolução): pedras visuais de classe, genéricas e premium, com o card como
   item principal e a pedra física anotada. Dados em
   data/encantos_booster.json (db.booster). */

/* Frases de efeito viram bullets. "Conjunto…"/"Set with…" iniciam item
   próprio; frase que não inicia um conjunto e vem depois de um entra como
   continuação dele (ex.: "Ao usar …" que descreve o conjunto). Abreviações
   (máx., nv., Lv.) não fecham frase. */
const RE_BOOSTER_ABREV = /(?:máx|nv|Lv)\.$/i;
const RE_BOOSTER_CONJUNTO = /^(?:Conjunto|Set with)\b/;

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
        `<tr data-booster-row data-search="${esc(busca)}">` +
        `<td>${itemLink(p.nome)}</td>` +
        `<td>${p.pedra ? itemLinkById(p.pedraId, p.pedra) : "—"}</td>` +
        `<td><ul class="obs-list">${boosterEfeitoBullets(p.efeito)
            .map((b) => `<li>${richText(b)}</li>`)
            .join("")}</ul></td></tr>`
    );
}

function boosterSecao(secao) {
    return (
        `<section data-booster-secao>` +
        secH(esc(secao.titulo), esc(secao.subtitulo || "")) +
        tbl(
            ths([t("booster.colPedra"), t("booster.colPedraFisica"), t("booster.colEfeito")]),
            (secao.pedras || []).map(boosterLinha).join(""),
            "grouped-table align-top"
        ) +
        `</section>`
    );
}

function boosterView() {
    const dados = db.booster || {};
    const secoes = dados.secoes || [];
    const totalPedras = secoes.reduce((n, s) => n + (s.pedras || []).length, 0);
    const notas = (dados.notas || []).map((n) => `<p>${richText(n)}</p>`).join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("booster.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("booster.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("booster.subtitulo"))}</p>` +
        `</div><span class="count-pill">${tf("booster.countPill", { n: totalPedras })}</span></div>` +
        `<div class="panel-note lg">${notas}</div>` +
        `${avisoSeFalha("booster")}` +
        `<div class="toolbar"><input id="boosterFiltro" type="search" placeholder="${esc(t("booster.filtro"))}" aria-label="${esc(t("booster.filtroAria"))}"></div>` +
        secoes.map(boosterSecao).join("") +
        `<p id="boosterVazio" class="panel-note" hidden>${esc(t("tabelas.vazio"))}</p>`
    );
}
