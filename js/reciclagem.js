/* ===== Ragnarök Atlas — js/reciclagem.js =====
   Reciclagem e Globos do Ep. 19 (Issgard). */

function recycleView() {
    if (!RECYCLE19.length) return caixaErroHtml(t("rec.semDados.h"), t("rec.semDados.p"));
    const body = RECYCLE19.map(([group, items]) =>
        items
            .map(
                ([nome, min, max], i) =>
                    `<tr>${
                        i === 0
                            ? `<td rowspan="${items.length}"><b>${t("rec.entrada")}</b><span class="table-meta">${t("rec.escolhidas")}</span>` +
                              `<span class="table-meta">${esc(group)}</span></td>`
                            : ""
                    }` +
                    `<td><span class="item-label">${itemLink(nome)}</span></td><td>${min === max ? min : `${min} ~ ${max}`}` +
                    `</td></tr>`
            )
            .join("")
    ).join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${t("rec.eyebrow")}</div>` +
        `<h1 class="page-title">${t("nav.reciclagem")}</h1>` +
        `<p class="page-subtitle">${t("rec.subtitulo")}</p>` +
        `</div><span class="count-pill">${tf("rec.grupos", { n: RECYCLE19.length })}</span></div><div class="panel-note">` +
        `<b>${t("rec.como.b")}</b> ${t("rec.como.p")} ${naviBtn("/navi icecastle 186/221")}` +
        `. ` +
        `${t("rec.como.fim")}</div>` +
        `<div class="section-heading"><div><h2>${t("rec.resultados.h")}</h2><p>${t("rec.resultados.p")}</p>` +
        `</div></div>${tableFrame([t("rec.col.entrada"), t("rec.col.resultado"), t("rec.col.quantidade")], body, "grouped-table align-top")}` +
        globosHtml()
    );
}

/** Seção Globos de Flor Invernal: cadeia de trocas do Hoyoyo (op. 1) e a
    reciclagem de Globos da Vellgunde (op. 3) + a loja de Reputação (op. 2). */
function globosHtml() {
    const HOYOYO = naviBtn("/navi icas_in 175/63"),
        VELLGUNDE = naviBtn("/navi icas_in 185/63"),
        ondeHoyoyo = `Hoyoyo (op. 1) ${HOYOYO}`;
    const linhas = [
        [`5 × ${itemLink("Minério Mágico de Flor Invernal")}`, `1 × ${itemLink("Globo de Flor Invernal")}`, ondeHoyoyo],
        [
            `5 × ${itemLink("Globo de Flor Invernal")}`,
            `1 × ${itemLink("Globo de Flor Invernal Brilhante")}`,
            ondeHoyoyo,
        ],
        [
            `5 × ${itemLink("Globo de Flor Invernal Brilhante")}`,
            `1 × ${itemLink("Globo de Flor Invernal Reluzente")}`,
            ondeHoyoyo,
        ],
        [
            t("glo.qualquer"),
            `1 × ${itemLink("Globo de Flor Invernal")} <b>${t("glo.aleatorio")}</b>`,
            `Vellgunde (op. 3) ${VELLGUNDE}`,
        ],
    ]
        .map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`)
        .join("");
    return (
        `<div class="section-heading"><div><h2>${t("glo.h")}</h2>` +
        `<p>${t("glo.p")}</p>` +
        `</div></div>` +
        tableFrame([t("glo.col.entrega"), t("glo.col.recebe"), t("glo.col.onde")], linhas, "align-top") +
        `<div class="panel-note"><b>${t("glo.loja.b")}</b> ${tf("glo.loja.p", { item: itemLink("Pétala de Flor Invernal") })}</div>`
    );
}
