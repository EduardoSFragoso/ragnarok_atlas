/* ===== Ragnarök Atlas — js/livros.js =====
   Página Livros Fantásticos (VR-Books da biblioteca de Prontera): obras,
   moedas, buffs, cartões, loja de souvenirs e minimis. Dados em
   data/livros_fantasticos.json (db.livrosFantasticos). */

/** Itens com ID no whitelist viram link do Divine Pride; sem ID, texto puro
    (souvenirs sem ficha indexada não devem gerar busca vazia). */
const livroItem = (n) => (n ? (ICON_IDS[String(n).trim()] ? itemLink(n) : esc(n)) : "—");

/** Mapa catálogo → série (obras collab ficam sem série). */
function livroSerieDe() {
    const m = new Map();
    (db.livrosFantasticos?.obras || []).forEach((o) => m.set(o.catalogo, o.serie));
    return m;
}

/** Marcador de série com asterisco (legenda em livros.legendaSeries). */
function livroSerieMeta(serie) {
    const rotulo = serie ? tf("livros.serie", { n: serie }) : t("livros.collab");
    return `<br><span class="table-meta">${esc(rotulo)} *</span>`;
}

function livroQuest(id) {
    return id
        ? `<a href="https://www.divine-pride.net/database/quest/${id}" target="_blank" rel="noopener noreferrer">` +
              `${esc(tf("livros.quest", { id }))} ↗</a>`
        : "—";
}

function livroObras() {
    const obras = db.livrosFantasticos?.obras || [];
    const cols = [
        [0, t("livros.colCatalogo")],
        [1, t("livros.colObra")],
        [2, t("livros.colPersonagens")],
        [3, t("livros.colOnde")],
        [4, t("livros.colQuest")],
    ];
    const linhas = obras.map((o) => [
        `<b>${esc(o.catalogo)}</b>`,
        esc(o.titulo) +
            (o.serie
                ? `<br><span class="table-meta">${esc(tf("livros.serie", { n: o.serie }))}</span>`
                : `<br><span class="table-meta">${esc(t("livros.collab"))}</span>`),
        o.personagens.map(esc).join(", "),
        naviBtn(esc(o.onde)),
        livroQuest(o.quest),
    ]);
    const notas = obras
        .filter((o) => o.nota)
        .map((o) => `<p class="table-search-note"><b>${esc(o.catalogo)}</b> — ${esc(o.nota)}</p>`)
        .join("");
    const blocoNotas = notas
        ? `<div class="section-heading"><div><h2>${esc(t("livros.notasH"))}</h2></div></div>` +
          `<p class="table-search-note">${esc(t("livros.notasP"))}</p>` +
          notas
        : "";
    return tbl(ths(cols.map(([, r]) => esc(r))), trs(linhas), "grouped-table align-top") + blocoNotas;
}

function livroMoedasEBuffs() {
    const moedas = (db.livrosFantasticos?.moedas || []).map((m) => [itemLink(m.nome), richText(m.uso)]).map((r) => r);
    const buffs = (db.livrosFantasticos?.buffs || []).map((b) => [esc(b.efeito), esc(b.duracao)]);
    return (
        tbl(ths([t("comum.item"), t("livros.colUso")]), trs(moedas), "grouped-table align-top") +
        `<div class="section-heading"><div><h2>${esc(t("livros.buffsH"))}</h2></div></div>` +
        `<p class="table-search-note">${esc(t("livros.buffsP"))}</p>` +
        tbl(ths([t("livros.colEfeito"), t("livros.colDuracao")]), trs(buffs), "grouped-table")
    );
}

function livroCartoes() {
    const serieDe = livroSerieDe();
    const cartoes = (db.livrosFantasticos?.cartoes || []).map((c) => [
        itemLink(c.nome) + livroSerieMeta(c.serie ?? serieDe.get(c.catalogo)),
        esc(c.buff),
        `20 ×${livroItem(c.souvenir)}`,
    ]);
    return (
        tbl(
            ths([t("livros.colCartao"), t("livros.colBuff"), t("livros.colSouvenir")]),
            trs(cartoes),
            "grouped-table align-top"
        ) + `<p class="table-search-note">${esc(t("livros.legendaSeries"))}</p>`
    );
}

function livroLoja() {
    const loja = (db.livrosFantasticos?.loja || []).map((i) => [itemLink(i.nome), richText(i.efeito)]);
    return (
        `<p class="table-search-note">${esc(t("livros.lojaNota"))}</p>` +
        tbl(ths([t("comum.item"), t("livros.colEfeito")]), trs(loja), "grouped-table align-top")
    );
}

function livroMinimis() {
    const serieDe = livroSerieDe();
    const minimis = (db.livrosFantasticos?.minimis || []).map((m) => [
        itemLink(m.nome),
        `${esc(tf("livros.serieCurta", { n: m.obra }))} — ${esc(m.personagem)}` +
            livroSerieMeta(serieDe.get(String(m.obra).padStart(3, "0"))),
        esc(m.citacao),
        m.extra ? `50 ×${livroItem(m.extra)}` : `<span class="table-meta">${esc(t("livros.extraIndefinido"))}</span>`,
    ]);
    return (
        `<p class="table-search-note">${esc(t("livros.minimisNota"))}</p>` +
        tbl(
            ths([t("livros.colFantasia"), t("livros.colPersonagem"), t("livros.colCitacao"), t("livros.colExtra")]),
            trs(minimis),
            "grouped-table align-top"
        ) +
        `<p class="table-search-note">${esc(t("livros.legendaSeries"))}</p>`
    );
}

function booksView() {
    const dados = db.livrosFantasticos || {};
    const notas = (dados.notas || []).map((n) => `<p>${richText(n)}</p>`).join("");
    const fontes = (dados.fontes || []).map((f) => `<li>${esc(f)}</li>`).join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("livros.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("livros.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("livros.subtitulo"))}</p>` +
        `</div><span class="count-pill">${tf("livros.countPill", { n: (dados.obras || []).length })}</span></div>` +
        `<div class="panel-note lg">${notas}</div>` +
        `${avisoSeFalha("livrosFantasticos")}` +
        `${secH(esc(t("livros.secaoObrasH")), esc(t("livros.secaoObrasP")))}` +
        livroObras() +
        `${secH(esc(t("livros.secaoMoedasH")), esc(t("livros.secaoMoedasP")))}` +
        livroMoedasEBuffs() +
        `${secH(esc(t("livros.secaoCartoesH")), esc(t("livros.secaoCartoesP")))}` +
        livroCartoes() +
        `${secH(esc(t("livros.secaoLojaH")), richText(t("livros.secaoLojaP")))}` +
        livroLoja() +
        `${secH(esc(t("livros.secaoMinimisH")), esc(t("livros.secaoMinimisP")))}` +
        livroMinimis() +
        `${secH(esc(t("livros.secaoFontesH")))}` +
        `<div class="panel-note lg"><ul class="obs-list">${fontes}</ul></div>`
    );
}
