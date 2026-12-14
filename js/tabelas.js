/* ===== Ragnarök Atlas — js/tabelas.js =====
   Tabelas de dados: equipamentos, encantamentos, custos e reformas (montagem por view).
   Rótulos via t() (js/i18n.js): as chaves estão no dicionário UI. */

const TABLES = {
    equipamentos: {
        key: "equips",
        title: "tabelas.equip.title",
        desc: "tabelas.equip.desc",
        cols: [
            ["ep", "tabelas.col.ep"],
            ["cat", "tabelas.col.cat"],
            ["equip", "tabelas.col.equip"],
            ["npc", "tabelas.col.npc"],
            ["navi", "/navi"],
            ["mat1", "tabelas.col.mat1"],
            ["qtd1", "tabelas.col.qtd1"],
            ["mat2", "tabelas.col.mat2"],
            ["qtd2", "tabelas.col.qtd2"],
            ["obs", "tabelas.col.obs"],
        ],
        filters: ["ep", "cat"],
    },
    encantamentos: {
        key: "encantos",
        title: "tabelas.enc.title",
        desc: "tabelas.enc.desc",
        cols: [
            ["ep", "tabelas.col.ep"],
            ["alvo", "tabelas.col.alvo"],
            ["slot", "tabelas.col.slot"],
            ["efeito", "tabelas.col.efeito"],
            ["encanto", "tabelas.col.encanto"],
            ["valor", "tabelas.col.valor"],
            ["consumido", "tabelas.col.consumido"],
            ["chance", "tabelas.col.chance"],
            ["obs", "tabelas.col.obs"],
        ],
        filters: ["ep", "alvo", "slot"],
    },
    custos: {
        key: "custo",
        title: "tabelas.custos.title",
        desc: "tabelas.custos.desc",
        cols: [
            ["ep", "tabelas.col.ep"],
            ["alvo", "tabelas.col.alvo"],
            ["slot", "tabelas.col.slot"],
            ["efeito", "tabelas.col.efeito"],
            ["material", "tabelas.col.mat1"],
            ["qtd", "tabelas.col.qtd1"],
            ["npc", "tabelas.col.npcOrigem"],
            ["navi", "/navi"],
            ["obs", "tabelas.col.obs"],
        ],
        filters: ["ep", "alvo", "slot"],
    },
};
/* Dropdown de filtro por coluna (slot/classe das guias): a 1ª opção
   (value="") limpa o recorte. Binding em telas.js (bindContent). */
function filtroColuna(id, ariaKey, todasKey, valores) {
    return (
        `<select id="${id}" aria-label="${esc(t(ariaKey))}"><option value="">${esc(t(todasKey))}</option>` +
        valores.map((v) => `<option>${esc(v)}</option>`).join("") +
        `</select>`
    );
}

function tableView(view) {
    const config = TABLES[view],
        rows = (db[config.key] || []).slice(1).filter((r) => r.some(Boolean));
    const eps = [...new Set(rows.map((r) => r[COL[config.key].ep]).filter(Boolean))].sort(
        (a, b) => episodeRank(b) - episodeRank(a)
    );
    /* Filtros de slot/classe por guia: Equipamentos filtra por Categoria;
       Encantamentos por Equipamento-alvo (slot) e Tipo de efeito (classe). */
    let filtrosColuna = "";
    if (view === "equipamentos") {
        filtrosColuna = filtroColuna(
            "catFilter",
            "tabelas.col.cat",
            "tabelas.todasCat",
            [...new Set(rows.map((r) => r[COL.equips.cat]).filter(Boolean))].sort((a, b) =>
                a.localeCompare(b, localeAtual())
            )
        );
    } else if (view === "encantamentos") {
        filtrosColuna =
            filtroColuna(
                "alvoFilter",
                "tabelas.col.alvo",
                "tabelas.todosAlvo",
                [...new Set(rows.map((r) => r[COL.encantos.alvo]).filter(Boolean))].sort((a, b) =>
                    a.localeCompare(b, localeAtual())
                )
            ) +
            filtroColuna(
                "efeitoFilter",
                "tabelas.col.efeito",
                "tabelas.todosEfeito",
                [...new Set(rows.map((r) => r[COL.encantos.efeito]).filter(Boolean))].sort((a, b) =>
                    a.localeCompare(b, localeAtual())
                )
            );
    }
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("tabelas.eyebrow"))}</div><h1 class="page-title">` +
        `${esc(t(config.title))}</h1><p class="page-subtitle">${esc(t(config.desc))}</p></div><span class="count-pill">` +
        `${rows.length} ${esc(t("tabelas.registros"))}</span></div>${avisoSeFalha(config.key)}<div class="toolbar">` +
        `<input id="tableSearch" type="search" aria-label="${esc(t("tabelas.filtrarAria"))}" placeholder="${esc(
            t("tabelas.filtrarPlaceholder")
        )}" value="${esc(globalTerm)}">` +
        `<select id="episodeFilter" aria-label="${esc(t("tabelas.filtrarEpAria"))}"><option value="">${esc(
            t("tabelas.todosEp")
        )}</option>` +
        `${eps.map((e) => `<option>${esc(e)}</option>`).join("")}</select>${filtrosColuna}<button class="button" id="clearFilters">${esc(
            t("tabelas.limpar")
        )}</button>` +
        `</div><div id="tableMount"></div>`
    );
}

function filteredRows(view) {
    const cfg = TABLES[view],
        rows = (db[cfg.key] || []).slice(1).filter((r) => r.some(Boolean));
    const term = globalTerm.trim().toLocaleLowerCase(localeAtual()),
        ep = $("#episodeFilter")?.value || "",
        cat = $("#catFilter")?.value || "",
        alvo = $("#alvoFilter")?.value || "",
        efeito = $("#efeitoFilter")?.value || "";
    return rows.filter(
        (r) =>
            (!term || rowText(r).includes(term)) &&
            (!ep || r[COL[cfg.key].ep] === ep) &&
            (!cat || r[COL.equips.cat] === cat) &&
            (!alvo || r[COL.encantos.alvo] === alvo) &&
            (!efeito || r[COL.encantos.efeito] === efeito)
    );
}

function tableFrame(headers, body, extra = "") {
    return (
        `<div class="table-wrap"><table class="data-table ${extra}"><thead><tr>` +
        `${headers.map((h) => `<th>${h}</th>`).join("")}` +
        `</tr></thead><tbody>${body || `<tr><td class="empty" colspan="${headers.length}">${esc(t("tabelas.vazio"))}</td></tr>`}` +
        `</tbody></table></div>`
    );
}

function rowspanBody(rows, cols, mergeCols = []) {
    if (!rows.length) return "";
    const campos = cols.map(([campo]) => campo);
    let out = "";
    for (let i = 0; i < rows.length; i++) {
        out += "<tr>";
        cols.forEach(([campo, , formatar], j) => {
            const celula = () => (formatar ? formatar(rows[i]) : esc(rows[i][campo] || "—"));
            if (mergeCols.includes(j)) {
                const parents = mergeCols.filter((n) => n <= j),
                    same = (a, b) =>
                        parents.every((k) => String(rows[a][campos[k]] || "") === String(rows[b][campos[k]] || ""));
                if (i > 0 && same(i - 1, i)) return;
                let span = 1;
                while (i + span < rows.length && same(i, i + span)) span++;
                out += `<td rowspan="${span}">${celula()}</td>`;
            } else out += `<td>${celula()}</td>`;
        });
        out += "</tr>";
    }
    return out;
}

function renderEquipmentTable(rows) {
    const K = COL.equips;
    const sections = sortEpisodes(
        groupBy(rows, (r) => `${r[K.ep]}\x00${r[K.cat]}`),
        K.ep
    );
    const equipment = sections
        .map((section) => {
            const byCost = groupBy(section, (r) =>
                [r[K.npc], r[K.navi], r[K.mat1], r[K.qtd1], r[K.mat2], r[K.qtd2]].join("\x00")
            );
            const rowsHtml = byCost
                .map((costGroup) => {
                    const unique = [...new Map(costGroup.map((r) => [r[K.equip], r])).values()];
                    const c = costGroup[0],
                        note = String(c[K.obs] || "")
                            .replace(/Preço por equipamento\.?\s*/i, "")
                            .replace(/Armaduras?(?:\s*\/[^.]*)?\.?/i, "")
                            .trim(),
                        price = [
                            c[K.qtd1] && `${esc(c[K.qtd1])} ${itemLink(c[K.mat1])}`,
                            note && esc(note),
                            c[K.npc] && `NPC: ${esc(c[K.npc])}`,
                            c[K.navi] && naviBtn(c[K.navi]),
                            c[K.qtd2] && `${esc(c[K.qtd2])} ${itemLink(c[K.mat2])}`,
                        ].filter(Boolean);
                    return unique
                        .map(
                            (r, i) =>
                                `<tr><td><span class="item-label">${itemLink(r[K.equip])}</span></td>${
                                    i === 0
                                        ? `<td rowspan="${unique.length}" class="material-cell"><div class="material-lines">` +
                                          `${price
                                              .map((x, j) => {
                                                  const classe = j === 0 ? "material-line" : "table-meta";
                                                  const texto = j === 0 ? `<b class="material-qty">${x}</b>` : x;
                                                  return `<span class="${classe}">${texto}</span>`;
                                              })
                                              .join("")}` +
                                          `</div></td>`
                                        : ""
                                }` + `</tr>`
                        )
                        .join("");
                })
                .join("");
            return (
                `<section class="table-section"><div class="table-section-head"><h2>${esc(section[0][K.ep])}` +
                ` · ${esc(section[0][K.cat])}` +
                `</h2><span>${new Set(section.map((r) => r[K.equip])).size} ${esc(t("tabelas.equip.contagem"))}</span></div>` +
                `${tableFrame(
                    [`${esc(t("tabelas.equip.coluna"))} · ${esc(section[0][K.cat])}`, esc(t("tabelas.equip.custo"))],
                    rowsHtml,
                    "grouped-table"
                )}` +
                `</section>`
            );
        })
        .join("");
    const episode = $("#episodeFilter")?.value || "",
        cat = $("#catFilter")?.value || "",
        term = globalTerm,
        /* Seção estática do Refinador de Automatron: segue o recorte do
           episódio e só aparece sem filtro de categoria ou na categoria
           Automatron (não é um grupo de "Categoria" dos dados). */
        showRefiner =
            (!episode || /Automatron/i.test(episode)) &&
            (!cat || cat === "Equipamento Automatron") &&
            (!term || /Automatron|refinador/i.test(term));
    return (
        equipment +
            (showRefiner
                ? `<section class="table-section"><div class="table-section-head"><h2>${esc(t("tabelas.equip.refino.h"))}</h2>` +
                  `<span>${esc(t("tabelas.equip.refino.contagem"))}</span></div>${tableFrame(
                      [
                          esc(t("tabelas.equip.refino.item")),
                          esc(t("tabelas.equip.refino.exigido")),
                          esc(t("tabelas.equip.refino.resultado")),
                          esc(t("tabelas.equip.refino.custo")),
                          esc(t("tabelas.equip.refino.compativeis")),
                      ],
                      `<tr><td>${itemLink("Refinador de Automatron")}</td><td>${esc(t("tabelas.equip.refino.de4a6"))}</td><td>${esc(
                          t("tabelas.equip.refino.para7")
                      )}</td>` +
                          `<td>${esc(t("tabelas.equip.refino.zeny"))}</td>` +
                          `<td>${esc(t("tabelas.equip.refino.compativeisLista"))}</td></tr>`,
                      "grouped-table"
                  )}` +
                  `</section>`
                : "") ||
        `<div class="table-wrap"><table class="data-table"><tbody><tr><td class="empty">${esc(t("tabelas.vazio"))}</td>` +
            `</tr></tbody></table></div>`
    );
}

function renderEnchantTable(rows) {
    const K = COL.encantos;
    const sections = sortEpisodes(
        groupBy(rows, (r) => `${r[K.ep]}\x00${r[K.alvo]}`),
        K.ep
    );
    return (
        sections
            .map((section) => {
                const dedup = [
                    ...new Map(
                        section.map((r) => [
                            [r[K.slot], r[K.efeito], r[K.encanto], r[K.valor], r[K.consumido], r[K.obs]].join("\x00"),
                            r,
                        ])
                    ).values(),
                ];
                const cols = [
                    [K.slot, t("tabelas.enc.slots")],
                    [K.efeito, t("tabelas.col.efeito")],
                    [
                        K.encanto,
                        t("tabelas.col.encanto"),
                        (r) => `<span class="item-label">${itemLink(r[K.encanto])}</span>`,
                    ],
                    [K.valor, t("tabelas.enc.valor11"), (r) => esc(r[K.valor] || "—")],
                ];
                const body = rowspanBody(dedup, cols, [0, 1]);
                return (
                    `<section class="table-section"><div class="table-section-head"><h2>${esc(section[0][K.ep])}` +
                    ` · ${esc(section[0][K.alvo])}` +
                    `</h2><span>${dedup.length} ${esc(t("tabelas.enc.opcoes"))}</span></div><p class="table-search-note">${esc(
                        t("tabelas.enc.nota")
                    )}</p>` +
                    `${tableFrame(
                        cols.map((c) => esc(c[K.alvo])),
                        body,
                        "grouped-table align-top"
                    )}` +
                    `</section>`
                );
            })
            .join("") ||
        `<div class="table-wrap"><table class="data-table"><tbody><tr><td class="empty">${esc(t("tabelas.vazio"))}</td>` +
            `</tr></tbody></table></div>`
    );
}

function renderCostTable(rows) {
    const K = COL.custo;
    const episodes = sortEpisodes(
        groupBy(rows, (r) => r[K.ep]),
        K.ep
    );
    return (
        episodes
            .map((episode) =>
                /Ep\.\s*19\b/i.test(episode[0][K.ep])
                    ? renderEpisode19CostTable(episode, K)
                    : renderStandardCostTable(episode, K)
            )
            .join("") ||
        `<div class="table-wrap"><table class="data-table"><tbody><tr><td class="empty">${esc(t("tabelas.vazio"))}</td>` +
            `</tr></tbody></table></div>`
    );
}

function renderEpisode19CostTable(episode, K) {
    const all = episode,
        targets = [...new Set(all.map((r) => r[K.alvo]).filter(Boolean))],
        body = targets
            .map((target) => {
                const groups = groupBy(
                        all.filter((x) => x[K.alvo] === target),
                        (r) => `${r[K.slot]}\x00${r[K.efeito]}`
                    ),
                    isArmor = /Armadura|Veste|Manto|Sobrepeliz|Bota|Sapato|Anel|Brinco|Pingente|Colar/i.test(target);
                const mats = (g) =>
                    `<div class="material-lines">${g
                        .map(
                            (x) =>
                                `<div class="material-line"><b class="material-qty">${esc(x[K.qtd] || "—")} ×</b>` +
                                `${itemLink(x[K.material])}</div>`
                        )
                        .join("")}` + `</div>`;
                if (!isArmor)
                    return groups
                        .map(
                            (g) =>
                                `<tr><td>${esc(target)}</td><td>${esc(g[0][K.slot] || "—")}</td><td>${esc(g[0][K.efeito] || "—")}` +
                                `</td><td class="material-cell">${mats(g)}</td></tr>`
                        )
                        .join("");
                const slots = groups.map((g) => esc(g[0][K.slot] || "—")).join("<br>"),
                    fx = groups.map((g) => esc(g[0][K.efeito] || "—")).join("<br>");
                const mkey = (g) => g.map((x) => [x[K.material], x[K.qtd]].join("\x00")).join("|"),
                    uniq = new Map();
                groups.forEach((g) => {
                    if (!uniq.has(mkey(g))) uniq.set(mkey(g), g);
                });
                const matHtml =
                    uniq.size === 1
                        ? mats(groups[0])
                        : [...uniq.values()]
                              .map(
                                  (g) =>
                                      `<span class="table-meta">${tf("tabelas.custos.encSlot", {
                                          slot: g[0][K.slot] || "",
                                          efeito: g[0][K.efeito] || "",
                                      })}</span>${mats(g)}`
                              )
                              .join("");
                return (
                    `<tr><td>${esc(target)}</td><td>${slots}</td><td>${fx}</td><td class="material-cell">` +
                    `${matHtml}</td></tr>`
                );
            })
            .join(""),
        navis = [...new Set(all.map((r) => r[K.navi]).filter(Boolean))],
        tabelaCusto = tableFrame(
            [
                esc(t("tabelas.col.equip")),
                esc(t("tabelas.enc.slots")),
                esc(t("tabelas.col.efeito")),
                esc(t("tabelas.custos.materiais")),
            ],
            body,
            "grouped-table align-top"
        );
    return (
        `<section class="table-section"><div class="table-section-head"><h2>${esc(episode[0][K.ep])}` +
        ` · ${esc(t("tabelas.custos.custoEnc"))}</h2>` +
        `<span>${targets.length} ${esc(t("tabelas.equip.contagem"))}</span></div><div class="panel-note cost-summary">` +
        tf("tabelas.custos.armaduras", {
            petala: itemLink("Pétala de Flor Invernal"),
            navi: naviBtn(navis[0] || ""),
        }) +
        `</div>` +
        `${
            all.some((r) => /\*/.test(r[K.efeito] || ""))
                ? `<p class="table-search-note" style="margin:6px 0 10px">${esc(t("tabelas.custos.classe3"))}</p>`
                : ""
        }${tabelaCusto}` +
        `</section>`
    );
}

function renderStandardCostTable(episode, K) {
    const all = episode;
    const perTarget = groupBy(all, (r) => `${r[K.alvo]}\x00${r[K.slot]}\x00${r[K.efeito]}`).map((g) => {
        const r = g[0],
            materials = [
                ...new Map(
                    g.map((x) => [[x[K.material], x[K.qtd], x[K.npc], x[K.navi], x[K.obs]].join("\x00"), x])
                ).values(),
            ];
        const signature = materials
            .flatMap((x) => [x[K.material], x[K.qtd], x[K.npc], x[K.navi], x[K.obs]])
            .join("\x00");
        return {
            target: r[K.alvo] || "—",
            slot: r[K.slot] || "—",
            effect: r[K.efeito] || "—",
            materials,
            signature,
        };
    });
    const sameCosts = groupBy(perTarget, (x) => x.signature);
    return sameCosts
        .map((costGroup) => {
            const first = costGroup[0],
                targets = [...new Set(costGroup.map((x) => x.target))],
                materials = first.materials
                    .map((x) => {
                        const npc = x[K.npc]
                            ? `<span class="table-meta">${esc(x[K.npc])}${x[K.navi] ? ` · ${esc(x[K.navi])}` : ""}</span>`
                            : "";
                        const obs = x[K.obs] ? `<span class="table-meta">${richText(x[K.obs])}</span>` : "";
                        return (
                            `<div class="material-line"><b class="material-qty">${esc(x[K.qtd] || "—")} ×</b>` +
                            `${itemLink(x[K.material])}</div>${npc}${obs}`
                        );
                    })
                    .join(""),
                body = costGroup
                    .map(
                        (x, i) =>
                            `<tr><td>${esc(x.target)}</td><td>${esc(x.slot)}</td><td>${esc(x.effect)}` +
                            `</td>${
                                i === 0
                                    ? `<td rowspan="${costGroup.length}" class="material-cell"><div class="material-lines">` +
                                      `${materials}</div></td>`
                                    : ""
                            }` +
                            `</tr>`
                    )
                    .join("");
            const tabelaCusto = tableFrame(
                [
                    esc(t("tabelas.col.equip")),
                    esc(t("tabelas.enc.slots")),
                    esc(t("tabelas.col.efeito")),
                    esc(t("tabelas.custos.materiais")),
                ],
                body,
                "grouped-table align-top"
            );
            return (
                `<section class="table-section"><div class="table-section-head"><h2>${esc(episode[0][K.ep])}` +
                ` · ${esc(t("tabelas.custos.custoPor"))}</h2>` +
                `<span>${targets.length} ${esc(t("tabelas.custos.mesmoCusto"))}</span></div>${tabelaCusto}` +
                `</section>`
            );
        })
        .join("");
}
function renderDataTable(view) {
    const found = filteredRows(view);
    if (view === "equipamentos") {
        defineHTML($("#tableMount"), renderEquipmentTable(found));
        return;
    }
    if (view === "encantamentos") {
        defineHTML($("#tableMount"), renderEnchantTable(found));
        return;
    }
    if (view === "custos") {
        defineHTML($("#tableMount"), renderCostTable(found));
        return;
    }
    const cfg = TABLES[view],
        cols = cfg.cols.map(([campo, chave]) => [COL[cfg.key][campo], t(chave)]),
        body = rowspanBody(found, cols, cfg.mergeCols || []);
    defineHTML(
        $("#tableMount"),
        tableFrame(
            cols.map(([, rotulo]) => esc(rotulo)),
            body
        )
    );
}

function renderReformTable() {
    const f = db.fides || {},
        term = globalTerm.toLocaleLowerCase(localeAtual());
    defineHTML(
        $("#reformNote"),
        `<p class="table-search-note">${tf("reforma.nota", {
            npc: f.npc?.nome || "Bamdatt",
            navi: naviBtn("/navi " + (f.npc?.navi || "wolfvill 170/131")),
        })}</p>`
    );
    const classes = (f.classes || []).filter(
        (cl) =>
            !term ||
            `${cl.classe} ${cl.armas.map((a) => `${a.o} ${a.r}`).join(" ")}`
                .toLocaleLowerCase(localeAtual())
                .includes(term)
    );
    const ritual = f.metodos?.length
        ? `<div class="ritual-card"><div class="ritual-head"><h2>${esc(t("reforma.rituais.h"))}</h2>` +
          `<span class="ritual-note">${esc(t("reforma.rituais.nota"))}</span>` +
          `</div><div class="ritual-grid">${f.metodos
              .map(
                  (m) =>
                      `<div class="ritual-met"><h3>${esc(m.nome)}</h3><span class="table-meta">${esc(m.nota || "\u2014")}` +
                      `</span>${refMats(m.mats)}</div>`
              )
              .join("")}` +
          `</div></div>`
        : "";
    defineHTML(
        $("#reformConversionMount"),
        ritual +
            tableFrame(
                [esc(t("reforma.col.classe")), esc(t("reforma.col.aderivatus"))],
                classes
                    .map(
                        (cl) =>
                            `<tr><td class="classe-cell">${esc(cl.classe)}</td><td><div class="ver-grid">` +
                            `${cl.armas
                                .map(
                                    (a) =>
                                        `<div class="adu">${refItem(a.o)}</div><div class="viv">${refItem(a.r)}</div>`
                                )
                                .join("")}` +
                            `</div></td></tr>`
                    )
                    .join(""),
                "conv-table align-top"
            )
    );
}
