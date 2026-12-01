/* ===== Ragnarök Atlas — js/refino-grau.js =====
   Páginas de Refinamento e Grau (com links das atividades). */

function activityLink(name) {
    const key = String(name || "")
            .split(" – ")[0]
            .replace(/\s*\(.*\)\s*$/, "")
            .trim(),
        u = ACTIVITY_LINKS[key];
    return u
        ? `<a class="table-link" href="${u}" target="_blank" rel="noopener noreferrer" title="${t("up.abrirBrowiki")}">` +
              `${esc(name)}</a>`
        : esc(name);
}

let upMode = "normal",
    upTable = "refino",
    upSpecial = false;

const tbl = (thead, body, cls = "") =>
    `<div class="table-wrap"><table class="data-table ${cls}"><thead>${thead}</thead>` +
    `<tbody>${body}</tbody></table></div>`;

const ths = (a) => `<tr>${a.map((x) => `<th>${x}</th>`).join("")}</tr>`;

const trs = (rows) => rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");

const ul = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;

const secH = (h, p = "") => `<div class="section-heading"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ""}</div></div>`;

const cst = (z, list = []) => [z, ...list.map(([q, n]) => `${q} ${itemLink(n)}`)].filter(Boolean).join(" + ");

const rb = (a, b, v) => {
    const r = [];
    for (let n = a; n <= b; n++) r.push([`+${n}`, ...v.split(",").map((x) => (x === "-" ? "-" : x + "%"))]);
    return r;
};

const refChanceTable = (k) =>
    tbl(
        `<tr><th rowspan="2">${t("up.col.refino")}</th><th colspan="5">${t("up.h.arma")}</th><th colspan="3">${t("up.h.armadura")}</th>` +
            `</tr><tr><th>${tf("up.h.nivel", { n: 1 })}</th><th>${tf("up.h.nivel", { n: 2 })}</th><th>${tf("up.h.nivel", { n: 3 })}</th><th>${tf("up.h.nivel", { n: 4 })}</th><th>${tf("up.h.nivel", { n: 5 })}</th>` +
            `<th>${tf("up.h.nivel", { n: 1 })}</th><th>${tf("up.h.nivel", { n: 2 })}</th><th>${t("up.h.sombrio")}</th></tr>`,
        trs(REF_CH[k])
    );

const grauChanceTable = (m) => tbl(ths([t("up.col.refino"), "x → D", "D → C", "C → B", "B → A"]), trs(GRAU_CH[m]));

const mine = (rows) =>
    tbl(
        ths([t("up.mine.h.ore"), t("up.mine.h.nv"), t("up.mine.h.refina"), t("up.mine.h.pen"), t("up.mine.h.npc")]),
        trs(rows.map(([n, nv, f, p, c]) => [`<span class="item-label">${itemLink(n)}</span>`, nv, f, p, c]))
    );

function refinoPage() {
    return (
        `<div class="panel-note">${t("refino.intro")}</div>
${secH(t("refino.como.h"))}` +
        `<div class="card" style="padding:16px 20px"><ol><li>${t("refino.como.p1")}</li>` +
        `<li>${t("refino.como.p2")}</li>` +
        `</ol><b>${t("refino.atencao")}</b>${ul([
            t("refino.aviso1"),
            t("refino.aviso2"),
            t("refino.aviso3"),
            t("refino.aviso4"),
        ])}` +
        `</div>
${secH(t("refino.bonus.h"), t("refino.bonus.p"))}` +
        `
${tbl(
    ths([
        t("up.h.arma"),
        t("refino.tab.atq"),
        t("refino.tab.over"),
        t("refino.tab.adicional"),
        t("refino.tab.adicRefino"),
        t("refino.tab.patq"),
    ]),
    trs([
        [t("up.mine.nv1"), "2", "1 ~ 3", "16", "1", "-"],
        [t("up.mine.nv2"), "3", "1 ~ 5", "32", "2", "-"],
        [t("up.mine.nv3"), "5", "1 ~ 8", "32", "2", "-"],
        [t("up.mine.nv4"), "7", "1 ~ 14", "48", "3", "-"],
        [t("up.h.nv5semGrau"), "8", "-", "-", "-", "2"],
        [tf("up.h.nv5Grau", { g: "D" }), "8,8", "-", "-", "-", "2"],
        [tf("up.h.nv5Grau", { g: "C" }), "10,4", "-", "-", "-", "2"],
        [tf("up.h.nv5Grau", { g: "B" }), "12", "-", "-", "-", "2"],
        [tf("up.h.nv5Grau", { g: "A" }), "16", "-", "-", "-", "2"],
    ])
)}` +
        `
<div ` +
        `style="height:12px">` +
        `</div>${tbl(
            `<tr><th rowspan="2">${t("up.h.armadura")}</th><th colspan="4">${t("refino.tab.def")}</th>` +
                `<th rowspan="2">${t("refino.tab.ten")}</th>` +
                `</tr><tr><th>+1 ~ +4</th><th>+5 ~ +8</th><th>+9 ~ +12</th><th>+13 ~ +20</th></tr>`,
            `<tr><td>${t("up.mine.nv1")}</td><td>1</td><td>2</td><td>3</td><td>4 ~ 5</td><td>-</td></tr><tr>` +
                `<td>${t("up.mine.nv2")}</td><td colspan="4">${t("refino.def20")}</td><td>2</td>` +
                `</tr>`
        )}` +
        `
${secH(t("refino.minerios.h"), t("refino.minerios.p"))}` +
        `
<h3 ` +
        `class="table-group-title">${t("up.mine.comunsArma")}</h3>` +
        `${mine([
            ["Fracon", "1", t("up.mine.r0a9"), t("up.mine.perdeArma"), "200z"],
            ["Emveretarcon", "2", t("up.mine.r0a9"), t("up.mine.perdeArma"), "1.000z"],
            ["Oridecon", "3 ~ 4", t("up.mine.r0a9"), t("up.mine.perdeArma"), cst("", [[5, "Minério de Oridecon"]])],
            ["Bradium", "1 ~ 4", t("up.mine.r10a19"), t("up.mine.perde3ou20"), cst("50.000z", [[3, "Oridecon"]])],
            [
                "Eteridecon",
                "5",
                t("up.mine.r0a9"),
                t("up.mine.perde3"),
                cst("10.000z", [
                    [1, "Oridecon"],
                    [1, "Pó de Éter"],
                ]),
            ],
            [
                "Bradium de Éter",
                "5",
                t("up.mine.r10a19"),
                t("up.mine.perdeArma"),
                cst("30.000z", [
                    [1, "Bradium"],
                    [3, "Pó de Éter"],
                ]),
            ],
        ])}` +
        `
<h3 ` +
        `class="table-group-title" style="margin-top:16px">${t("up.mine.especiaisArma")}</h3>` +
        `${mine([
            ["Oridecon Enriquecido", "3 ~ 4", t("up.mine.r0a9"), t("up.mine.perdeArma"), "JoyCoins"],
            ["Oridecon Perfeito", "3 ~ 4", t("up.mine.r7a9"), t("up.mine.perde1"), "JoyCoins"],
            ["Bradium Perfeito", "1 ~ 4", t("up.mine.r10a19"), t("up.mine.perde1"), "JoyCoins"],
            [
                "Eteridecon Enriquecido",
                "5",
                t("up.mine.r0a9"),
                t("up.mine.perde1"),
                cst("20.000z", [
                    [1, "Oridecon Enriquecido"],
                    [2, "Pó de Éter"],
                ]),
            ],
            [
                "Eteridecon Perfeito",
                "5",
                t("up.mine.r10a14"),
                t("up.mine.perdeArma"),
                cst("50.000z", [
                    [1, "Oridecon Perfeito"],
                    [3, "Pó de Éter"],
                ]),
            ],
            [
                "Bradium de Éter Perfeito",
                "5",
                t("up.mine.r15a19"),
                t("up.mine.perdeArma"),
                cst("50.000z", [
                    [1, "Bradium Perfeito"],
                    [3, "Pó de Éter"],
                ]),
            ],
        ])}` +
        `
<h3 ` +
        `class="table-group-title" style="margin-top:16px">${t("up.mine.comunsArmadura")}</h3>` +
        `${mine([
            [
                "Elunium",
                t("up.mine.nv1"),
                t("up.mine.r0a9"),
                t("up.mine.perdeArmadura"),
                cst("", [[5, "Minério de Elunium"]]),
            ],
            [
                "Carnium",
                t("up.mine.nv1"),
                t("up.mine.r10a19"),
                t("up.mine.perde3ou20"),
                cst("50.000z", [[3, "Elunium"]]),
            ],
            [
                "Eterium",
                t("up.mine.nv2"),
                t("up.mine.r0a9"),
                t("up.mine.perde3"),
                cst("10.000z", [
                    [1, "Elunium"],
                    [1, "Pó de Éter"],
                ]),
            ],
            [
                "Carnium de Éter",
                t("up.mine.nv2"),
                t("up.mine.r10a19"),
                t("up.mine.perdeArmadura"),
                cst("50.000z", [
                    [1, "Carnium"],
                    [3, "Pó de Éter"],
                ]),
            ],
        ])}` +
        `
<h3 ` +
        `class="table-group-title" style="margin-top:16px">${t("up.mine.especiaisArmadura")}</h3>` +
        `${mine([
            ["Elunium Enriquecido", t("up.mine.nv1"), t("up.mine.r0a9"), t("up.mine.perdeArmadura"), "JoyCoins"],
            ["Elunium Perfeito", t("up.mine.nv1"), t("up.mine.r7a9"), t("up.mine.perde1"), "JoyCoins"],
            ["Carnium Perfeito", t("up.mine.nv1"), t("up.mine.r10a19"), t("up.mine.perde1"), "JoyCoins"],
            [
                "Eterium Enriquecido",
                t("up.mine.nv2"),
                t("up.mine.r0a9"),
                t("up.mine.perde1"),
                cst("20.000z", [
                    [1, "Elunium Enriquecido"],
                    [2, "Pó de Éter"],
                ]),
            ],
            [
                "Eterium Perfeito",
                t("up.mine.nv2"),
                t("up.mine.r10a14"),
                t("up.mine.perdeArmadura"),
                cst("50.000z", [
                    [1, "Elunium Perfeito"],
                    [3, "Pó de Éter"],
                ]),
            ],
            [
                "Carnium de Éter Perfeito",
                t("up.mine.nv2"),
                t("up.mine.r15a19"),
                t("up.mine.perdeArmadura"),
                cst("50.000z", [
                    [1, "Carnium Perfeito"],
                    [3, "Pó de Éter"],
                ]),
            ],
        ])}` +
        `
${secH(t("refino.outros.h"), t("refino.outros.p"))}` +
        `
${tbl(
    ths([t("comum.item"), t("comum.efeito")]),
    trs([
        [`<span class="item-label">${itemLink("Bênção do Ferreiro")}</span>`, t("refino.bencaoFerreiro")],
        [`<span class="item-label">${itemLink("Pergaminho de Refino")}</span>`, t("refino.pergaminho")],
        [`<span class="item-label">${itemLink("Cubos de Refino")}</span>`, t("refino.cubos")],
        [`<span class="item-label">${itemLink("Martelos de Refino")}</span>`, t("refino.martelos")],
        [
            "Manufatura",
            tf("refino.manufatura", {
                zore: cst("", [[20, "Minério de Zelunium"]]),
                zelunium: itemLink("Zelunium"),
                sore: cst("", [[20, "Minério de Sombridecon"]]),
                sombridecon: itemLink("Sombridecon"),
            }),
        ],
    ])
)}`
    );
}

function grauPage() {
    if (!GRAU_CH.normal.length) return caixaErroHtml(t("grau.semDados.h"), t("grau.semDados.p"));

    return (
        `<div class="panel-note">${t("grau.intro")}</div>
` +
        `${secH(t("grau.bonus.h"), t("grau.bonus.p"))}` +
        `
${tbl(
    ths([t("up.h.arma"), t("grau.tab.atq"), t("grau.tab.bonus"), t("grau.tab.prefixo")]),
    trs([
        [t("up.h.semGrauRow"), "+8,00", tf("grau.aumento", { n: 0 }), "—"],
        ["Grau D", "+8,80", tf("grau.aumento", { n: 10 }), "[D]"],
        ["Grau C", "+10,4", tf("grau.aumento", { n: 30 }), "[C]"],
        ["Grau B", "+12,0", tf("grau.aumento", { n: 50 }), "[B]"],
        ["Grau A", "+16,0", tf("grau.aumento", { n: 100 }), "[A]"],
    ])
)}` +
        `
${secH(t("grau.como.h"))}` +
        `<div class="card" style="padding:16px 20px"><ol><li>${t("grau.como.p1")}</li>` +
        `<li>${t("grau.como.p2")}</li>` +
        `</ol><b>${t("refino.atencao")}</b>${ul([
            t("grau.aviso1"),
            t("grau.aviso2"),
            t("grau.aviso3"),
            t("grau.aviso4"),
        ])}` +
        `</div>
${secH(t("grau.info.h"), t("grau.info.p"))}` +
        `
${tbl(
    ths([
        t("grau.tab.etapa"),
        t("grau.tab.refinoMin"),
        t("comum.materiais"),
        t("comum.zeny"),
        t("up.mine.h.pen"),
        t("grau.tab.chance"),
        t("grau.tab.bencao"),
    ]),
    trs([
        [
            t("grau.etapa.d"),
            "+11",
            cst("", [[1, "Aquamarina de Éter"]]),
            "100.000z",
            t("grau.perdeTudo"),
            "70%",
            t("grau.bencao1"),
        ],
        ["", "", cst("", [[5, "Aquamarina de Éter"]]), "500.000z", t("grau.seguro"), "—", "—"],
        [
            t("grau.etapa.c"),
            "+11",
            cst("", [[1, "Topázio de Éter"]]),
            "125.000z",
            t("grau.perdeTudo"),
            "60%",
            tf("grau.bencaoN", { n: 3 }),
        ],
        ["", "", cst("", [[5, "Topázio de Éter"]]), "625.000z", t("grau.seguro"), "—", "—"],
        [
            t("grau.etapa.b"),
            "+11",
            cst("", [[1, "Ametista de Éter"]]),
            "200.000z",
            t("grau.perdeTudo"),
            "50%",
            tf("grau.bencaoN", { n: 5 }),
        ],
        ["", "", cst("", [[5, "Ametista de Éter"]]), "1.000.000z", t("grau.seguro"), "—", "—"],
        [
            t("grau.etapa.a"),
            "+11",
            cst("", [[2, "Âmbar de Éter"]]),
            "500.000z",
            t("grau.perdeTudo"),
            "40%",
            tf("grau.bencaoN", { n: 7 }),
        ],
        ["", "", cst("", [[10, "Âmbar de Éter"]]), "2.500.000z", t("grau.seguro"), "—", "—"],
    ])
)}` +
        `
${secH(t("grau.materiais.h"), t("grau.materiais.p"))}` +
        `
${tbl(
    ths([t("comum.item"), t("comum.zeny"), t("comum.materiais")]),
    trs([
        [`<span class="item-label">${itemLink("Pedra de Éter")}</span>`, "100.000z", cst("", [[5, "Pó de Éter"]])],
        [
            `<span class="item-label">${itemLink("Bênção do Éter")}</span>`,
            "100.000z",
            cst("", [
                [5, "Pó de Éter"],
                [1, "Bênção do Ferreiro"],
            ]),
        ],
        [
            `<span class="item-label">${itemLink("Aquamarina de Éter")}</span>`,
            "100.000z",
            cst("", [
                [3, "Pedra de Éter"],
                [1, "Aquamarina"],
            ]),
        ],
        [
            `<span class="item-label">${itemLink("Topázio de Éter")}</span>`,
            "200.000z",
            cst("", [
                [6, "Pedra de Éter"],
                [1, "Topázio"],
            ]),
        ],
        [
            `<span class="item-label">${itemLink("Ametista de Éter")}</span>`,
            "300.000z",
            cst("", [
                [10, "Pedra de Éter"],
                [1, "Ametista"],
            ]),
        ],
        [
            `<span class="item-label">${itemLink("Âmbar de Éter")}</span>`,
            "500.000z",
            cst("", [
                [15, "Pedra de Éter"],
                [1, "Âmbar"],
            ]),
        ],
    ])
)}`
    );
}

function upChance() {
    const ev = upMode === "evento",
        suf = ev ? ` — ${t("up.duranteEvento")}` : "";
    if (upTable === "grau")
        return (
            `<h3 class="table-group-title">${tf("up.grau.h", { suf })}</h3><p class="panel-note lg" style="margin:10px ` +
            `0 12px">${t("up.grau.p")}</p>` +
            `${fold(tf("up.fold.grau", { suf }), grauChanceTable(ev ? "evento" : "normal"), {
                cls: "fold-top",
                open: true,
            })}`
        );
    const esp = upSpecial;
    return (
        `<h3 class="table-group-title">${tf("up.refino.h", { tipo: t(esp ? "up.mine.especiais" : "up.mine.comuns"), suf })}` +
        `</h3><p class="panel-note lg" style="margin:10px 0 12px">${tf("up.refino.p", { extra: esp ? " " + t("up.refino.espExtra") : "" })}` +
        `</p>${fold(tf("up.fold.refino", { suf }), refChanceTable((esp ? "especiais" : "comuns") + (ev ? "Ev" : "")), {
            cls: "fold-top",
            open: true,
        })}`
    );
}

function upgradesView() {
    const sw = (attr, cur, list) =>
        list
            .map(
                ([v, l]) =>
                    `<button class="subtab ${cur === v ? "active" : ""}"${cur === v ? ' aria-current="page"' : ""}` +
                    ` data-${attr}="${v}" type="button">` +
                    `${l}</button>`
            )
            .join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${t("up.eyebrow")}</div>` +
        `<h1 class="page-title">${t("up.titulo")}</h1>` +
        `<p class="page-subtitle">${t("up.subtitulo")}</p>` +
        `</div><span class="count-pill">${t("up.pill")}</span></div>
<div class="up-controls">` +
        `<div class="subtabs" role="group" aria-label="${t("up.tabela")}"><span class="muted" style="align-self:center;font-size:12px">${t("up.tabela")}:</span>` +
        `${sw("up-table", upTable, [
            ["refino", t("up.tab.refino")],
            ["grau", t("up.tab.grau")],
        ])}` +
        `<label class="switch-entry" data-up-extra="especiais"><input type="checkbox" id="upEspeciais"` +
        `${upSpecial ? " checked" : ""}> ` +
        `${t("up.especiais")}</label>` +
        `<label class="switch-entry" data-up-extra="modo"><input type="checkbox" id="upEvento"` +
        `${upMode === "evento" ? " checked" : ""}> ` +
        `${t("up.evento")}</label>` +
        `</div></div>
<div id="upChance">${upChance()}</div>
<div id="upDetail">${upDetail()}` +
        `</div>`
    );
}

function upDetail() {
    return upTable === "refino"
        ? fold(t("up.detalhe.refino"), refinoPage(), { cls: "fold-top" })
        : fold(t("up.detalhe.grau"), grauPage(), { cls: "fold-top" });
}

function bindUpgrades() {
    const sync = () => {
        defineHTML($("#upChance"), upChance());
        $$("[data-up-table]").forEach((b) => {
            const on = b.dataset.upTable === upTable;
            b.classList.toggle("active", on);
            if (on) b.setAttribute("aria-current", "page");
            else b.removeAttribute("aria-current");
        });
        $$('[data-up-extra="especiais"]').forEach((el) => (el.hidden = upTable !== "refino"));
        const d = $("#upDetail");
        if (d) defineHTML(d, upDetail());
    };
    $$("[data-up-table]").forEach(
        (b) =>
            (b.onclick = () => {
                upTable = b.dataset.upTable;
                sync();
            })
    );
    $("#upEspeciais")?.addEventListener("change", (e) => {
        upSpecial = e.target.checked;
        sync();
    });
    $("#upEvento")?.addEventListener("change", (e) => {
        upMode = e.target.checked ? "evento" : "normal";
        sync();
    });
    sync();
}
