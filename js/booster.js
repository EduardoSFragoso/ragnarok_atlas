/* ===== Ragnarök Atlas — js/booster.js =====
   Página Encantamentos do Booster (Booster Costume Enchant do Evento de
   Evolução): pedras visuais de classe, genéricas e premium, com o card como
   item principal e a pedra física anotada. Dados em
   data/encantos_booster.json (db.booster). */

function boosterSecao(secao) {
    /* Cada pedra é identificada pelo card que o Enchanter exibe (quando existe);
       a pedra física correspondente entra anotada na 2ª coluna (link por ID). */
    const linhas = (secao.pedras || []).map((p) => [
        itemLink(p.nome),
        p.pedra ? itemLinkById(p.pedraId, p.pedra) : "—",
        richText(p.efeito),
    ]);
    return (
        secH(esc(secao.titulo), esc(secao.subtitulo || "")) +
        tbl(
            ths([t("booster.colPedra"), t("booster.colPedraFisica"), t("booster.colEfeito")]),
            trs(linhas),
            "grouped-table align-top"
        )
    );
}

function boosterView() {
    const dados = db.booster || {};
    const secoes = dados.secoes || [];
    const totalPedras = secoes.reduce((n, s) => n + (s.pedras || []).length, 0);
    const notas = (dados.notas || []).map((n) => `<p>${richText(n)}</p>`).join("");
    const fontes = (dados.fontes || []).map((f) => `<li>${esc(f)}</li>`).join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("booster.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("booster.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("booster.subtitulo"))}</p>` +
        `</div><span class="count-pill">${tf("booster.countPill", { n: totalPedras })}</span></div>` +
        `<div class="panel-note lg">${notas}</div>` +
        `${avisoSeFalha("booster")}` +
        secoes.map(boosterSecao).join("") +
        `${secH(esc(t("booster.secaoFontesH")))}` +
        `<div class="panel-note lg"><ul class="obs-list">${fontes}</ul></div>`
    );
}
