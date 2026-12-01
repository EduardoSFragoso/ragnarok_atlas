/* ===== Ragnarök Atlas — js/calculadoras.js =====
   Calculadoras: catálogo, receitas por habilidade, painéis e encantamento total. */

const CALCS = [
    {
        id: "veneno",
        title: "calc.veneno.title",
        kind: "calc.kind.chance",
        desc: "calc.veneno.desc",
        fields: [
            ["des", "calc.f.des", 130],
            ["luk", "calc.f.sor", 130],
        ],
        calc: (v) => ({
            value: 20 + v.des * 0.4 + v.luk * 0.2,
            caption: t("calc.veneno.caption"),
            unit: "%",
        }),
    },
    {
        id: "toxina",
        title: "calc.toxina.title",
        kind: "calc.kind.chance",
        desc: "calc.toxina.desc",
        fields: [
            ["nivel", "calc.f.pesqToxinas", 10],
            ["base", "calc.f.chanceBase", 80],
            ["des", "calc.f.des", 130],
            ["classe", "calc.f.nivelClasse", 70],
            ["luk", "calc.f.sor", 130],
            ["rng", "calc.f.varAleatoria", -5],
        ],
        calc: (v) => ({
            value: v.base + (v.des + v.classe + v.luk * 2) / 20 + v.rng,
            caption: t("calc.toxina.nota"),
            unit: "%",
        }),
    },
    {
        id: "runas",
        title: "calc.runas.title",
        kind: "calc.kind.chance",
        desc: "calc.runas.desc",
        fields: [
            ["nivel", "calc.f.nivelRunas", 10],
            ["des", "calc.f.des", 120],
            ["luk", "calc.f.sor", 120],
            ["classe", "calc.f.nivelClasse", 70],
            [
                "raridade",
                "calc.f.runaBruta",
                60,
                [
                    ["Runa Bruta Comum", 4],
                    ["Runa Bruta Forte", 8],
                    ["Runa Bruta Rara", 15],
                    ["Runa Bruta Antiga", 30],
                    ["Runa Bruta Mística", 60],
                ],
            ],
            ["dificuldade", "calc.f.difRuna", 5],
        ],
        calc: (v) => ({
            value: 30 + v.nivel * 2 + v.des / 30 + v.luk / 10 + v.classe / 10 + v.raridade - v.dificuldade,
            caption: t("calc.runas.nota"),
            unit: "%",
        }),
    },
    {
        id: "preparar",
        title: "calc.preparar.title",
        kind: "calc.kind.chance",
        desc: "calc.preparar.desc",
        fields: [
            ["pesquisa", "calc.f.pesqPocoes", 10],
            ["preparar", "calc.f.prepararPocao", 10],
            ["planos", "calc.f.mudancaPlanos", 5],
            ["classe", "calc.f.nivelClasse", 70],
            ["des", "calc.f.des", 120],
            ["luk", "calc.f.sor", 120],
            ["int", "calc.f.int", 120],
            ["dificuldade", "calc.f.dif", -15],
        ],
        calc: (v) => ({
            value:
                v.pesquisa +
                v.preparar +
                v.planos +
                v.classe * 0.2 +
                v.des * 0.1 +
                v.luk * 0.1 +
                v.int * 0.05 +
                v.dificuldade,
            caption: t("calc.preparar.nota"),
            unit: "%",
        }),
    },
    {
        id: "manipular",
        title: "calc.manipular.title",
        kind: "calc.kind.producao",
        desc: "calc.manipular.desc",
        fields: [
            ["nivel", "calc.f.nivelHab5", 5],
            ["int", "INT", 100],
            ["crv", "calc.f.crv", 100],
            ["luk", "SOR", 100],
            ["base", "calc.f.nivelBase", 200],
            ["pesquisa", "calc.f.pesqPocoes", 10],
            ["aleatorio", "calc.f.aleat50", 125],
            ["taxa", "calc.f.taxaItem", 30],
        ],
        calc: (v) => {
            const a = v.int / 3 + v.crv + v.luk / 3 + v.base / 5 + v.aleatorio + (v.base - 100) + v.pesquisa * 5,
                b = v.taxa + v.nivel * 10,
                d = a - b,
                max = 5 + 2 * v.nivel,
                penalty = d >= 550 ? 0 : d >= 450 ? 3 : d >= 200 ? 5 : d > 0 ? 6 : 7;
            return {
                value: Math.max(0, max - penalty),
                unit: t("calc.unidade.pocoes"),
                caption: tf("calc.manipular.caption", {
                    d: fmt(d),
                    max: fmt(max),
                    penalidade: penalty,
                    a: fmt(a),
                    b: fmt(b),
                }),
            };
        },
    },
    {
        id: "farmacia",
        title: "calc.farmacia.title",
        kind: "calc.kind.producao",
        desc: "calc.farmacia.desc",
        fields: [
            ["nivel", "calc.f.nivelHab", 10],
            ["int", "INT", 100],
            ["des", "DES", 200],
            ["luk", "SOR", 100],
            ["classe", "calc.f.nivelClasse", 70],
            ["base", "calc.f.nivelBase", 250],
            ["pesquisa", "calc.f.pesqPocoes", 10],
            ["protecao", "calc.f.protecao", 5],
            ["delta", "calc.f.aleatDelta", 90],
            ["alpha", "calc.f.aleatAlpha", 7],
            ["taxa", "calc.f.taxaItem", 10],
        ],
        calc: (v) => {
            const a =
                    v.int +
                    v.des / 2 +
                    v.luk +
                    v.classe +
                    v.delta +
                    (v.base - 100) +
                    v.pesquisa * 5 +
                    v.protecao * v.alpha,
                b = v.taxa + v.nivel * 10,
                d = a - b,
                max = 2 + v.nivel,
                penalty = d >= 400 ? 0 : d >= 300 ? 3 : d >= 100 ? 4 : d >= 1 ? 5 : 6;
            return {
                value: Math.max(0, max - penalty),
                unit: t("calc.unidade.pocoes"),
                caption: tf("calc.manipular.caption", {
                    d: fmt(d),
                    max: fmt(max),
                    penalidade: penalty,
                    a: fmt(a),
                    b: fmt(b),
                }),
            };
        },
    },
    {
        id: "culinaria",
        title: "calc.culinaria.title",
        kind: "calc.kind.producao",
        desc: "calc.culinaria.desc",
        fields: [
            ["classe", "calc.f.nivelClasse", 70],
            ["des", "calc.f.des", 130],
            ["luk", "calc.f.sor", 130],
            ["aleatorio", "calc.f.aleat30", 90],
            ["dificuldade", "calc.f.difPrato", 0],
        ],
        calc: (v) => {
            const a = v.classe / 4 + v.des / 3 + v.luk / 2,
                d = v.aleatorio + v.dificuldade,
                diff = a - d;
            const estimativa =
                diff >= 30
                    ? t("calc.culinaria.est30")
                    : diff >= 10
                      ? t("calc.culinaria.est10")
                      : diff === 0
                        ? t("calc.culinaria.est8")
                        : diff > -50
                          ? t("calc.culinaria.est5")
                          : t("calc.culinaria.estFalha");
            return {
                value: diff,
                unit: "pts",
                caption: tf("calc.culinaria.caption", { a: fmt(a), d: fmt(d), estimativa }),
            };
        },
    },
];
function getRecipes(id) {
    const K = COL[id];
    if (K?.produto == null) return [];
    let active = "";
    const recipes = [];
    for (const r of (db[id] || []).slice(id === "flechas" ? 2 : 1)) {
        if (r[K.produto]) {
            active = r[K.produto];
            recipes.push({ name: active, raw: r, materials: [] });
        }
        if (active && r[K.material]) {
            const recipe = recipes[recipes.length - 1],
                name = r[K.material],
                qty = r[K.quantidade] || "1";
            let material = recipe.materials.find((m) => m.name === name);
            if (!material) {
                material = { name, quantities: [] };
                recipe.materials.push(material);
            }
            material.quantities.push(qty);
        }
    }
    return recipes;
}
function calcView(selected = "") {
    const cards =
        CALCS.map(
            (c) =>
                `<button class="card calc-card" data-calc="${c.id}"><span class="calc-type">${t(c.kind)}` +
                `</span><h3>${t(c.title)}</h3><p>${t(c.desc)}</p></button>`
        ).join("") +
        `<button class="card calc-card" data-calc="flechas"><span class="calc-type">${t("calc.kind.lote")}</span>` +
        `<h3>${t("calc.flechas.t")}</h3><p>${t("calc.flechas.d")}</p>` +
        `</button>` +
        EXTRA_CALCS.map(
            (c) =>
                `<button class="card calc-card" data-calc="${c.id}"><span class="calc-type">${t(c.kind)}` +
                `</span><h3>${t(c.title)}</h3><p>${t(c.desc)}</p></button>`
        ).join("");
    return (
        `<div class="page-head"><div><div class="eyebrow">${t("calc.eyebrow")}</div>` +
        `<h1 class="page-title">${t("calc.titulo")}</h1><p class="page-subtitle">${t("calc.subtitulo")}</p>` +
        `</div><span class="count-pill">${CALCS.length + EXTRA_CALCS.length + 1} ${t("calc.ferramentas")}</span>` +
        `</div><div class="calc-grid">${cards}</div><div id="calcMount">${selected ? calcPanel(selected) : ""}` +
        `</div><div id="recipeCatalog">${selected ? recipeCatalog(selected) : ""}</div>`
    );
}

function calcExplanation(id) {
    const notes = {
        manipular: "calc.expl.manipular",
        farmacia: "calc.expl.farmacia",
        culinaria: "calc.expl.culinaria",
    };
    if (!notes[id]) return "";
    const itens = t(notes[id]).split("|");
    return (
        `<div class="calc-explanation"><b>${t("calc.expl.titulo")}</b><ul>` +
        itens.map((i) => `<li>${i}</li>`).join("") +
        `</ul></div>`
    );
}

function calcPanel(id) {
    if (EXTRA_PANELS[id]) return EXTRA_PANELS[id]();
    const recipes = getRecipes(id);
    if (id === "flechas")
        return (
            `<section class="calculator" data-active-calc="flechas"><div class="card calc-form">` +
            `<h3>${t("calc.flechas.t")}</h3><p>${t("calc.flechas.painel.p")}</p>` +
            `<div class="fields"><div class="field"><label for="arrowType">${t("calc.flechas.tipo")}</label>` +
            `<select id="arrowType" name="arrowType">${recipes.map((r) => `<option>${esc(r.name)}</option>`).join("")}` +
            `</select></div></div></div><div class="card calc-result"><div class="eyebrow">${t("calc.flechas.eyebrow")}</div>` +
            `<h3 id="arrowTitle">—</h3><p>${t("calc.flechas.materiaisUm")}</p><div class="ingredient-list" id="arrowIngredients">` +
            `</div></div></section>`
        );
    const c = CALCS.find((x) => x.id === id);
    if (!c) return "";
    return (
        `<section class="calculator" data-active-calc="${c.id}"><div class="card calc-form">` +
        `<h3>${t(c.title)}</h3><p>${t(c.desc)}</p><div class="fields"><div class="field">` +
        `<label for="recipeProduct">${t("calc.produtoReceita")}</label>` +
        `<select id="recipeProduct" name="recipeProduct">${recipes.map((r) => `<option>${esc(r.name)}</option>`).join("")}` +
        `</select></div>${c.fields
            .map(([name, label, value, choices]) => {
                const opcoes = choices
                    ? choices
                          .map(
                              ([text, n]) =>
                                  `<option value="${n}" ${n === value ? "selected" : ""}>${text} (+${n}%)</option>`
                          )
                          .join("")
                    : "";
                const somenteLeitura =
                    id === "runas" && name === "dificuldade" ? ` readonly title="${esc(t("calc.readonlyTitle"))}"` : "";
                const controle = choices
                    ? `<select id="f_${name}" name="${name}">${opcoes}</select>`
                    : `<input id="f_${name}" name="${name}" type="number" step="any" value="${value}"${somenteLeitura}>`;
                return `<div class="field"><label for="f_${name}">${esc(t(label))}</label>${controle}</div>`;
            })
            .join("")}` +
        `</div>${id === "preparar" ? '<p class="table-search-note" data-difficulty-range hidden></p>' : ""}` +
        `</div><div class="card calc-result"><div class="eyebrow">${t("calc.tempoReal")}</div>` +
        `<h3>${t("calc.estimativa")}</h3><p>${t("calc.atualizada")}</p>` +
        `<div class="result-value" id="calcValue">—</div><div class="result-caption" id="calcCaption">` +
        `</div>${calcExplanation(id)}<div class="chance-bar" id="chanceBar"><i></i></div>` +
        `<div id="selectedMaterials">${recipeIngredients(id, recipes[0]?.name)}</div></div>` +
        `</section>`
    );
}

function recipeIngredients(id, name) {
    const recipe = getRecipes(id).find((r) => r.name === name) || getRecipes(id)[0];
    if (!recipe) return "";
    const materials = recipe.materials
        .map(
            (m) =>
                `<div class="ingredient"><span class="item-label">${itemLink(m.name)}</span>` +
                `<b>${m.quantities.map(esc).join(" + ")}` +
                `</b></div>`
        )
        .join("");
    return (
        `<div class="ingredient-list"><div class="ingredient"><span class="item-label">${tf("calc.materiaisPara", { nome: itemLink(recipe.name) })}` +
        `</span><b>${t("calc.porUnid")}</b></div>${materials || `<span class="recipe-empty">${t("calc.materiaisNaoInformados")}</span>`}` +
        `</div>`
    );
}

function recipeCatalog(id) {
    const recipes = getRecipes(id);
    if (!recipes.length) return "";
    return (
        `<section class="recipe-catalog"><div class="section-heading"><div><h2>${t("calc.catalogo.h")}</h2>` +
        `<p>${tf("calc.catalogo.p", { n: recipes.length })}</p>` +
        `</div></div><div class="toolbar"><input id="recipeSearch" type="search" placeholder="${esc(t("calc.catalogo.buscar"))}" aria-label="${esc(t("calc.catalogo.buscarAria"))}">` +
        `</div><div class="table-wrap"><table class="recipe-table"><thead><tr><th>${t("calc.catalogo.col.produto")}</th>` +
        `<th>${t("calc.catalogo.col.materiais")}</th></tr></thead><tbody id="recipeRows">${recipes
            .map(
                (r) =>
                    `<tr data-recipe-row data-search="${esc([r.name, ...r.materials.map((m) => m.name)].join(" ").toLocaleLowerCase(localeAtual()))}` +
                    `">` +
                    `<td><div class="recipe-product"><a class="recipe-select item-label" href="` +
                    `${itemHref(r.name)}" target="_blank" ` +
                    `rel="noopener noreferrer" title="${esc(tf("calc.catalogo.abrir", { nome: r.name }))}">` +
                    `${itemIcon(r.name)}${esc(r.name)}</a></div></td><td><div class="recipe-materials">` +
                    `${
                        r.materials
                            .map(
                                (m) =>
                                    `<div class="recipe-material"><span class="item-label">${itemLink(m.name)}</span>` +
                                    `<b>${m.quantities.map(esc).join(" + ")}</b></div>`
                            )
                            .join("") || `<span class="recipe-empty">${t("calc.materiaisNaoInformadosPlanilha")}</span>`
                    }` +
                    `</div></td></tr>`
            )
            .join("")}` +
        `</tbody></table></div></section>`
    );
}

function updateArrowCalc() {
    const name = $("#arrowType")?.value,
        recipe = getRecipes("flechas").find((r) => r.name === name);
    if (!recipe) return;
    $("#arrowTitle").textContent = name;
    defineHTML(
        $("#arrowIngredients"),
        recipe.materials
            .map(
                (m) =>
                    `<div class="ingredient"><span class="item-label">${itemLink(m.name)}</span>` +
                    `<b>${m.quantities.map((q) => fmt(Number(q) || 0)).join(" + ")}` +
                    `</b></div>`
            )
            .join("")
    );
}

function syncRecipeChoice() {
    const section = $("[data-active-calc]");
    if (!section) return;
    const id = section.dataset.activeCalc,
        name = section.querySelector('[name="recipeProduct"]')?.value;
    if (name) {
        defineHTML($("#selectedMaterials"), recipeIngredients(id, name));
        const K = COL[id] ?? {},
            recipe = getRecipes(id).find((r) => r.name === name);
        if (K.fator != null && recipe?.raw?.[K.fator]) {
            const factor = section.querySelector('[name="taxa"]');
            if (factor) factor.value = Number(recipe.raw[K.fator]) || factor.value;
        }
        if (K.dificuldade != null && recipe?.raw?.[K.dificuldade]) {
            const field = section.querySelector('[name="dificuldade"]'),
                text = recipe.raw[K.dificuldade];
            if (field) {
                const nums = [...text.matchAll(/[+−-]?\d+(?:[,.]\d+)?/g)].map((x) =>
                    Number(x[0].replace("−", "-").replace(",", "."))
                );
                /* A dificuldade pode estar em pt ("Não indicada") ou en ("Not listed"),
                   conforme o idioma dos dados carregados. */
                if (nums.length) field.value = nums[0];
                else if (/não indicada|not listed/i.test(text)) field.value = 0;
                const note = section.querySelector("[data-difficulty-range]");
                if (note) {
                    note.textContent =
                        nums.length > 1
                            ? tf("calc.dificuldadeVariavel", { texto: text, menor: fmt(nums[0]) })
                            : /não indicada|not listed/i.test(text)
                              ? t("calc.dificuldadeAusente")
                              : tf("calc.dificuldadeReceita", { texto: text });
                    note.hidden = false;
                }
            }
        }
    }
}

function updateCalc() {
    const section = $("[data-active-calc]");
    if (!section) return;
    if (EXTRA_UPDATE[section.dataset.activeCalc]) {
        EXTRA_UPDATE[section.dataset.activeCalc](section);
        return;
    }
    if (section.dataset.activeCalc === "flechas") {
        updateArrowCalc();
        return;
    }
    const c = CALCS.find((x) => x.id === section.dataset.activeCalc);
    const values = {};
    c.fields.forEach(([k]) => (values[k] = Number(section.querySelector(`[name="${k}"]`).value) || 0));
    const result = c.calc(values);
    const shown =
        result.unit === "%"
            ? `${fmt(Math.max(0, Math.min(100, result.value)))}%`
            : `${fmt(result.value)} ${result.unit}`;
    $("#calcValue").textContent = shown;
    $("#calcCaption").textContent = result.caption;
    const bar = $("#chanceBar");
    bar.style.display = result.unit === "%" ? "block" : "none";
    bar.querySelector("i").style.width = `${Math.max(0, Math.min(100, result.value))}%`;
}

function bindCalc() {
    const sec = $("[data-active-calc]");
    if (!sec) return;
    if (EXTRA_UPDATE[sec.dataset.activeCalc]) {
        sec.oninput = sec.onchange = updateCalc;
        updateCalc();
        return;
    }
    if (sec.dataset.activeCalc === "flechas") {
        const sel = $("#arrowType");
        sel.addEventListener("change", updateCalc);
        updateCalc();
        return;
    }
    const product = sec.querySelector('[name="recipeProduct"]');
    product?.addEventListener("change", () => {
        syncRecipeChoice();
        updateCalc();
    });
    sec.querySelectorAll("input").forEach((i) => i.addEventListener("input", updateCalc));
    sec.querySelectorAll("select").forEach((i) => i.addEventListener("change", updateCalc));
    syncRecipeChoice();
    updateCalc();
}

const EXTRA_CALCS = [
    {
        id: "encanto",
        kind: "calc.kind.materiais",
        title: "calc.enc.title",
        desc: "calc.enc.desc",
    },
];

const EXTRA_PANELS = { encanto: enchantPanel },
    EXTRA_UPDATE = { encanto: updateEnchantCalc };

function enchIsRandom(g) {
    const K = COL.custo;
    return (
        /aleat/i.test(g.map((x) => x.join(" ")).join(" ")) ||
        g.every((x) => /^P[eé]tala de Flor Invernal$/i.test(x[K.material] || ""))
    );
}

const slotPos = (s) => {
    const a = [...String(s || "").matchAll(/\{(\d)\}/g)].map((m) => +m[1]);
    if (a.length) return a;
    const m = String(s || "").match(/slot\s*(\d)/i);
    return m ? [+m[1]] : [];
};

/* Mapa de encantamentos: cache guardado; só reconstrói se db.custo mudar de referência. */
let enchCache = null,
    enchCacheRef = null;

function enchIndex() {
    const K = COL.custo;
    if (enchCache && enchCacheRef === db.custo) return enchCache;
    const idx = new Map();
    groupBy(
        (db.custo || []).slice(1).filter((r) => r[K.ep] && r[K.alvo] && r[K.material]),
        (r) => [r[K.ep], r[K.alvo], r[K.slot], r[K.efeito]].join("\x00")
    ).forEach((g) => {
        const r = g[0];
        if (/reset/i.test(r[K.efeito] || "") || (/\b19\b/.test(r[K.ep]) && enchIsRandom(g))) return;
        if (!idx.has(r[K.ep])) idx.set(r[K.ep], new Map());
        const E = idx.get(r[K.ep]);
        if (!E.has(r[K.alvo])) E.set(r[K.alvo], []);
        E.get(r[K.alvo]).push({
            slot: r[K.slot] || "",
            pos: slotPos(r[K.slot]),
            effect: r[K.efeito] || "—",
            mats: [...new Map(g.map((x) => [[x[K.material], x[K.qtd]].join("\x00"), x])).values()].map((x) => ({
                name: x[K.material],
                qty: x[K.qtd],
            })),
        });
    });
    enchCacheRef = db.custo;
    enchCache = idx;
    return idx;
}

/* Painel do farm diário: episódio + dias -> ganho estimado por item. */
function enchantPanel() {
    const eps = [...enchIndex().keys()].sort((a, b) => episodeRank(b) - episodeRank(a)),
        lv = (n) => (n ? tf("calc.enc.nv", { n }) : t("calc.enc.semGrau"));
    return (
        `<section class="calculator" data-active-calc="encanto"><div class="card calc-form">` +
        `<h3>${t("calc.enc.title")}</h3><p>${t("calc.enc.painel.p")}</p>` +
        `<div class="fields"><div class="field"><label for="ecEp">${t("calc.enc.ep")}</label><select id="ecEp">` +
        `${eps.map((e) => `<option>${esc(e)}</option>`).join("")}</select></div><div class="field">` +
        `<label for="ecTarget">${t("calc.enc.alvo")}</label><select id="ecTarget"></select></div>` +
        `</div><div class="fields" data-grau hidden style="margin-top:11px"><div class="field">` +
        `<label for="ecGrauDe">${t("calc.enc.grauDe")}</label><select id="ecGrauDe">` +
        `${[0, 1, 2, 3, 4].map((n) => `<option value="${n}">${lv(n)}</option>`).join("")}` +
        `</select></div><div class="field"><label for="ecGrauAte">${t("calc.enc.grauAte")}</label><select id="ecGrauAte">` +
        `${[1, 2, 3, 4, 5].map((n) => `<option value="${n}"${n === 5 ? " selected" : ""}>${tf("calc.enc.nv", { n })}</option>`).join("")}` +
        `</select></div><p class="table-search-note">${t("calc.enc.grauMats")}</p>` +
        `</div><div class="fields" id="ecSlots" style="margin-top:11px"></div><p class="table-search-note" id="ecHint" ` +
        `style="margin-top:10px">` +
        `</p></div><div class="card calc-result"><div class="eyebrow">${t("calc.enc.custoTotal")}</div>` +
        `<h3 id="ecTitle">—</h3>` +
        `<p id="ecNote"></p><div class="ingredient-list" id="ecTotals"></div></div></section>`
    );
}

function updateEnchantCalc(sec) {
    const idx = enchIndex(),
        ep = sec.querySelector("#ecEp"),
        tg = sec.querySelector("#ecTarget"),
        box = sec.querySelector("#ecSlots"),
        hint = sec.querySelector("#ecHint"),
        is19 = /Ep\.\s*19\b/.test(ep.value);
    if (tg.dataset.ep !== ep.value) {
        tg.dataset.ep = ep.value;
        tg.replaceChildren(...Array.from(idx.get(ep.value)?.keys() || []).map((t) => el("option", {}, t)));
    }
    sec.querySelectorAll("[data-grau]").forEach((el) => (el.hidden = !(is19 && /Vil Invern/i.test(tg.value))));
    const E = idx.get(ep.value)?.get(tg.value) || [],
        fixed = E.filter((e) => e.pos.length),
        any = E.filter((e) => !e.pos.length),
        key = ep.value + "\x00" + tg.value;
    if (box.dataset.key !== key) {
        box.dataset.key = key;
        const positions = [...new Set(fixed.flatMap((e) => e.pos))].sort((a, b) => a - b),
            opt = (e) => `<option value="${E.indexOf(e)}">${esc(e.effect)}</option>`;
        let h = positions
            .map((p) => {
                const list = fixed.filter((e) => e.pos.includes(p)).sort((x, y) => x.pos.length - y.pos.length);
                return (
                    `<div class="field"><label for="ecPos${p}">${tf("calc.enc.slot", { n: p })}</label><select id="ecPos` +
                    `${p}" data-pos="${p}">` +
                    `${list.map(opt).join("")}<option value="-1">${t("calc.enc.nenhum")}</option></select></div>`
                );
            })
            .join("");
        if (any.length) {
            const n = Number((any[0].slot.match(/até\s*(\d+)/i) || [])[1]) || 1;
            h +=
                `<div class="field"><label for="ecAny">${t("calc.enc.efeito")}</label><select id="ecAny" data-any>` +
                `${any.map(opt).join("")}<option value="-1">${t("calc.enc.nenhum")}</option></select></div><div class="field">` +
                `<label for="ecAnyN">${t("calc.enc.qtd")}</label><select id="ecAnyN">` +
                `${Array.from({ length: n }, (_, k) => `<option>${k + 1}</option>`).join("")}` +
                `</select></div>`;
        }
        defineHTML(box, h || `<p class="muted">${t("calc.enc.semDados")}</p>`);
        const multi = [...new Set(fixed.filter((e) => e.pos.length > 1).map((e) => e.effect))].map((f) => {
            const ps = fixed.find((e) => e.effect === f && e.pos.length > 1).pos;
            const lista = ps.length > 1 ? `${ps.slice(0, -1).join(", ")} ou ${ps[ps.length - 1]}` : ps[0];
            return tf("calc.enc.podeUsar", { f, lista });
        });
        hint.textContent = multi.length ? multi.join(". ") + "." : "";
    }
    const totals = new Map(),
        extras = [],
        picked = [];
    const add = (e, n, label) => {
        picked.push(`${label}: ${e.effect}${n > 1 ? ` ×${n}` : ""}`);
        e.mats.forEach((m) => {
            const q = numQty(m.qty);
            if (m.name && !Number.isNaN(q) && !/variados|a confirmar|varia por habilidade/i.test(m.name))
                totals.set(m.name, (totals.get(m.name) || 0) + q * n);
            else if (m.name || m.qty) extras.push(`${m.qty || ""} ${m.name || ""}`.trim() + ` (${label})`);
        });
    };
    box.querySelectorAll("[data-pos]").forEach((s) => {
        const e = E[Number(s.value)];
        if (e) add(e, 1, tf("calc.enc.slot", { n: s.dataset.pos }));
    });
    const sa = box.querySelector("[data-any]");
    if (sa) {
        const e = E[Number(sa.value)];
        if (e) add(e, Number(box.querySelector("#ecAnyN").value) || 1, t("calc.enc.plural"));
    }
    let grauNota = "";
    if (is19 && /Vil Invern/i.test(tg.value)) {
        const gf = Number(sec.querySelector("#ecGrauDe").value),
            gt = Number(sec.querySelector("#ecGrauAte").value);
        if (gt > gf) {
            GRAU19.mats.forEach(([nm, c]) => {
                const q = c.slice(gf, gt).reduce((a, b) => a + b, 0);
                if (q > 0) totals.set(nm, (totals.get(nm) || 0) + q);
            });
            grauNota = tf("calc.enc.incluiGrau", {
                de: gf ? tf("calc.enc.nv", { n: gf }) : t("calc.enc.semGrauCurto"),
                ate: gt,
            });
        }
    }
    $("#ecTitle").textContent = picked.length || grauNota ? t("calc.enc.custo1") : t("calc.enc.escolha");
    $("#ecNote").textContent =
        (picked.join(" · ") || t("calc.enc.nenhumEfeito")) +
        grauNota +
        (picked.some((p) => p.includes("*")) ? t("calc.enc.classe3") : "");
    defineHTML($("#ecTotals"), totalList(totals, extras));
}
