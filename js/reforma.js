/* ===== Ragnarök Atlas — js/reforma.js =====
   Página de Reforma (bROWiki) e seções recolhíveis. */

const FOLDS = new Map();

/** Dobra (details): o título é cru (confiável, não re-escapado) e o atributo data-fold fica escapado. */
const fold = (title, body, o = {}) => {
    const key = String(title)
            .replace(/<[^>]*>/g, "")
            .trim(),
        open = FOLDS.has(key) ? FOLDS.get(key) : !!o.open;
    return (
        `<details class="fold ${o.cls || ""}" data-fold="${esc(key)}"${open ? " open" : ""}>` +
        `<summary>${title}${o.count ? `<span class="fold-count">${o.count}</span>` : ""}</summary>` +
        `<div class="fold-body">${body}</div></details>`
    );
};

document.addEventListener(
    "toggle",
    (e) => {
        const d = e.target;
        if (d.tagName === "DETAILS" && d.dataset.fold) FOLDS.set(d.dataset.fold, d.open);
    },
    true
);

const refNota = (s) => esc(s).replace(/\{\{(.+?)\}\}/g, (_, n) => itemLink(n));

const refItem = (n) => `<span class="item-label">${itemLink(n)}</span>`;

const refArrow = '<span class="reform-arrow">→</span>';

const refMats = (l) =>
    `<div class="material-lines">${l.map(([q, n]) => `<div class="material-line"><b class="material-qty">${fmt(q)} ×</b>${itemLink(n)}</div>`).join("")}` +
    `</div>`;

const refMethods = (inf) => inf.metodos.map((m) => [`<b>${esc(m.nome)}</b>`, esc(m.nota || "—"), refMats(m.mats)]);

function refRuns(g) {
    const runs = [];
    g.itens.forEach((x) => {
        if (x.i !== null) runs.push({ inf: g.infos[x.i], items: [x] });
        else runs[runs.length - 1].items.push(x);
    });
    return runs;
}

function refMulti(g) {
    const par = (items) =>
        items.map((x) => `<div class="ref-par">${refItem(x.o)} ${refArrow} ${refItem(x.r)}</div>`).join("");
    const rows = [];
    refRuns(g).forEach(({ inf, items }) => {
        const p = par(items),
            req = inf.notas.length ? inf.notas.map(refNota).join("<br>") : "\u2014",
            ms = refMethods(inf);
        (ms.length ? ms : [["\u2014", "\u2014", "\u2014"]]).forEach(([metodo, refino, materiais]) =>
            rows.push([p, req, metodo, refino, materiais])
        );
    });
    // posição de cada coluna na linha: [item, requisitos, método, alteração no refino, materiais]
    const [ITEM, REQUISITOS, METODO, REFINO, MATERIAIS] = [0, 1, 2, 3, 4];
    const crua = (posicao) => (linha) => linha[posicao];
    const cols = [
        [ITEM, t("reforma.colOriginal"), crua(ITEM)],
        [REQUISITOS, t("reforma.colRequisitos"), crua(REQUISITOS)],
        [METODO, t("reforma.colMetodo"), crua(METODO)],
        [REFINO, t("reforma.colRefino"), crua(REFINO)],
        [MATERIAIS, t("reforma.colMateriais"), crua(MATERIAIS)],
    ];
    return tbl(ths(cols.map(([, rotulo]) => esc(rotulo))), rowspanBody(rows, cols, [0, 1]), "grouped-table align-top");
}

const refGrupo = (g) =>
    fold(g.titulo, refMulti(g), {
        count: `${g.itens.length} ${t(g.itens.length === 1 ? "comum.itemSingular" : "comum.itemPlural")}`,
    });

const refEquipe = (e) =>
    fold(
        `${esc(e.nome)} <small>(${esc(e.sufixo)})</small>`,
        `<p class="table-search-note">${tf("reforma.equipe", {
            nome: esc(e.nome),
            sufixo: esc(e.sufixo),
            navi: naviBtn(esc(e.navi)),
        })}</p>` + `${e.grupos.map(refGrupo).join("")}`,
        { open: true, cls: "fold-team" }
    );

function refMinerais() {
    const cats = [
            ["Inferior", null, "10.000z"],
            ["Comum", "Inferior", "10.000z"],
            ["Incomum", "Comum", "20.000z"],
            ["Superior", "Incomum", "50.000z"],
        ],
        tipos = ["Arma", "Armadura", "Acessório"];
    return tbl(
        ths([t("reforma.categoria"), t("comum.item"), t("comum.materiais"), t("comum.zeny")]),
        cats
            .map(([c, prev, z]) =>
                tipos
                    .map(
                        (tp, i) =>
                            `<tr>${i === 0 ? `<td rowspan="3">${c}</td>` : ""}<td><span class="item-label">` +
                            `${itemLink(`Semijoia ${c} de ${tp}`)}` +
                            `</span></td><td>${prev ? cst("", [[3, `Semijoia ${prev} de ${tp}`]]) : cst("", [[1, "Sombridecon"]])}` +
                            `</td>${i === 0 ? `<td rowspan="3">${z}</td>` : ""}</tr>`
                    )
                    .join("")
            )
            .join("")
    );
}

function fidesBonus() {
    const b = db.fides?.bonus;
    if (!b) return "";
    const fb = (d) =>
        tbl(
            ths([t("grau.tab.bonus"), "Adulter", "Vivatus"]),
            [t("reforma.bonus1"), t("reforma.bonus2")]
                .map((t, i) => {
                    const linhas = (i ? d.segundo : d.primeiro)
                        .map(
                            (x) =>
                                `<tr><td>${esc(x.efeito)}</td><td>${esc(x.adulter)}</td><td>${esc(x.vivatus)}</td></tr>`
                        )
                        .join("");
                    return `<tr><th colspan="3">${t}</th></tr>${linhas}`;
                })
                .join(""),
            "grouped-table"
        );
    const comb = (rot, nom) =>
        `<p class="table-search-note"><b>${esc(rot)}</b> ${nom.map((n) => itemLink(n)).join(", ")}</p>`;
    const combAdulter = comb(t("reforma.combAdulter"), b.combinadores.adulter);
    const combVivatus = comb(t("reforma.combVivatus"), b.combinadores.vivatus);
    return (
        `<div class="panel-note lg"><b>${esc(t("reforma.regras"))}</b><ul>${b.regras.map((r) => `<li>${esc(r)}</li>`).join("")}` +
        `</ul>${b.variaveis.map((v) => `<p>${tf("reforma.variavel", { nome: esc(v.nome), opcoes: esc(v.opcoes) })}</p>`).join("")}` +
        `</div>${combAdulter}${combVivatus}` +
        `<p class="table-search-note">${esc(b.combinadores.nota)}</p><div class="section-heading">` +
        `<div><h2>${t("reforma.bonusFisicos")}</h2></div></div>${fb(b.fisicos)}<div class="section-heading">` +
        `<div><h2>${t("reforma.bonusMagicos")}</h2></div></div>${fb(b.magicos)}`
    );
}

function reformView() {
    const eq = db.reformaPagina?.equipes || [];
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("reforma.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("reforma.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("reforma.subtitulo"))}</p>` +
        `</div><span class="count-pill">` +
        `${tf("reforma.countPill", { n: eq.length })}</span></div>
<div class="panel-note lg">${tf("reforma.intro", {
            shopping: naviBtn("/navi itemmall 15/50"),
            lighthalzen: naviBtn("/navi lighthalzen 99/156"),
        })}</div>
` +
        `${avisoSeFalha("fides")}${avisoSeFalha("reformaPagina")}
${secH(t("reforma.secaoH"), t("reforma.secaoP"))}${eq.map(refEquipe).join("")}` +
        `
${fold(
    esc(t("reforma.fidesFold")),
    '<div id="reformNote"></div><div id="reformConversionMount"></div><div class="section-heading"><div><h2>' +
        esc(t("reforma.fidesBonusH")) +
        "</h2></div></div>" +
        fidesBonus(),
    {
        cls: "fold-top",
        count: `${(db.fides?.classes || []).reduce((n, c) => n + c.armas.length, 0)} ${t("reforma.armasPlural")}`,
    }
)}` +
        `
${fold(
    esc(t("reforma.mineraisFold")),
    `<div class="panel-note lg">${tf("reforma.mineraisP", { navi: naviBtn("/navi rgsr_in 131/187") })}</div>` +
        refMinerais(),
    { cls: "fold-top" }
)}`
    );
}
