/* ===== Ragnarök Atlas — js/booster.js =====
   Página Evento Booster (Evento de Evolução): encantamentos (visuais,
   Ilusión, Automatron e Armas de Apoio), Sino de Apoio, Centro de Serviços,
   missões (seção recolhível), equipamentos (grade paralela) e lojas. As
   pedras visuais do Booster Costume Enchant ficam na aba "Visuais" dos
   encantamentos. Dados em data/encantos_booster.json (db.booster) e
   data/evento_evolucao.json (db.evento). */

/* Frases de efeito viram bullets. "Conjunto…"/"Set with…" iniciam item
   próprio; frase que não inicia um conjunto e vem depois de um entra como
   continuação dele (ex.: "Ao usar …" que descreve o conjunto). Abreviações
   (máx., nv., Lv.) não fecham frase. */
const RE_BOOSTER_ABREV = /(?:máx|nv|Lv)\.$/i;
const RE_BOOSTER_CONJUNTO = /^(?:Conjunto|Set with)\b/;

/* Grupo de slot de cada seção de pedras (opções do filtro de slot). */
const RE_BOOSTER_GRUPO_SLOT = {
    capa: "capa",
    topo: "topo",
    meio: "meio",
    baixo: "baixo",
    premium: "premium",
    armas2: "armas",
    armas3: "armas",
};

/* Ordem das abas de slot dos visuais (a mesma do filtro antigo). */
const BOOSTER_ABAS_SLOT = ["capa", "topo", "meio", "baixo", "premium", "armas"];

/* Família da pedra para o filtro por classe: tira o slot entre parênteses
   (pt e EN) e a versão ("II", número) — "Paladino II (Meio)" e
   "Paladino (Meio)" filtram juntas como "Paladino". */
function boosterFamilia(nome) {
    return String(nome || "")
        .replace(/\s*\((?:Capa|Topo|Meio|Baixo|Dual|Upper|Middle|Lower|Garment)\)$/i, "")
        .replace(/\s+(?:II|\d+)$/, "")
        .replace(/\s*stone$/i, "")
        .trim();
}

/* Linhas de evolução: a 2ª classe (pedras de classe I do Topo/Meio/Baixo) e
   a 3ª (pedras da Capa) são a mesma linha — o filtro de classe junta as duas
   ("Algoz" e "Sicário" filtram juntos). A chave da linha é o nome da 3ª
   classe; o rótulo da opção mostra as duas ("2ª / 3ª"). Pares na ordem das
   pedras da wiki (pt e EN). */
const RE_BOOSTER_LINHAS = {
    pt: [
        ["Lorde", "Cavaleiro Rúnico"],
        ["Paladino", "Guardião Real"],
        ["Algoz", "Sicário"],
        ["Mestre-Ferreiro", "Mecânico"],
        ["Criador", "Bioquímico"],
        ["Atirador de Elite", "Sentinela"],
        ["Arquimago", "Arcano"],
        ["Sumo Sacerdote", "Arcebispo"],
        ["Professor", "Feiticeiro"],
        ["Desordeiro", "Renegado"],
        ["Mestre", "Shura"],
        ["Artistas", "Músicos"],
        ["Mestre Taekwon", "Mestre Estelar"],
        ["Espiritualista", "Ceifador de Alma"],
        ["Justiceiro", "Insurgente"],
    ],
    en: [
        ["Lord Knight", "Rune Knight"],
        ["Paladin", "Royal Guard"],
        ["Assassin Cross", "Guillotine Cross"],
        ["Mastersmith", "Mechanic"],
        ["Biochemist", "Genetic"],
        ["Sniper", "Ranger"],
        ["High Wizard", "Warlock"],
        ["High Priest", "Arch Bishop"],
        ["Professor", "Sorcerer"],
        ["Stalker", "Shadowchaser"],
        ["Champion", "Sura"],
        ["Minstrel/Gypsy", "Maestro/Wanderer"],
        ["Taekwon Master", "Star Emperor"],
        ["Soul Linker", "Soul Reaper"],
        ["Gunslinger", "Rebellion"],
    ],
};

/* Apelidos das pedras de classe II que usam outro nome da mesma linha, e
   grafias duplicadas na própria wiki EN (Arch Bishop/Archbishop,
   Shadowchaser/Shadow Chaser). */
const RE_BOOSTER_LINHA_APELIDO = {
    en: {
        Scholar: "Sorcerer",
        Creator: "Genetic",
        "Clown Gypsy": "Maestro/Wanderer",
        "Wanderer Minstrel": "Maestro/Wanderer",
        Archbishop: "Arch Bishop",
        "Shadow Chaser": "Shadowchaser",
    },
};

/* Linha de evolução da família da pedra: nome da 3ª classe da linha, ou a
   própria família quando ela não faz par (classes estendidas). */
function boosterLinhaClasse(familia) {
    const linhas = RE_BOOSTER_LINHAS[localeAtual().startsWith("en") ? "en" : "pt"] || [];
    for (const [segunda, terceira] of linhas) {
        if (familia === segunda || familia === terceira) return terceira;
    }
    const apelidos = RE_BOOSTER_LINHA_APELIDO[localeAtual().startsWith("en") ? "en" : "pt"] || {};
    return apelidos[familia] || familia;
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
        `<tr data-booster-row data-classe="${esc(boosterLinhaClasse(boosterFamilia(p.nome)))}" data-search="${esc(busca)}">` +
        `<td>${itemLink(p.nome)}</td>` +
        `<td>${p.pedra ? itemLinkById(p.pedraId, p.pedra) : "—"}</td>` +
        `<td><ul class="obs-list">${boosterEfeitoBullets(p.efeito)
            .map((b) => `<li>${richText(b)}</li>`)
            .join("")}</ul></td></tr>`
    );
}

function boosterSecao(secao) {
    return (
        `<section id="booster-secao-${esc(secao.id)}" data-booster-secao data-slot-grupo="${RE_BOOSTER_GRUPO_SLOT[secao.id] || ""}">` +
        secH(esc(secao.titulo), esc(secao.subtitulo || "")) +
        tbl(
            ths([t("booster.colPedra"), t("booster.colPedraFisica"), t("booster.colEfeito")]),
            (secao.pedras || []).map(boosterLinha).join(""),
            "grouped-table align-top"
        ) +
        `</section>`
    );
}

/* Opções do filtro de classe: linhas de evolução derivadas APENAS das pedras
   de classe (capa/topo/meio/baixo) — uma opção por linha, juntando 2ª/3ª
   classe e as versões I/II; o rótulo mostra as duas classes da linha. */
function boosterOpcoesClasse(secoes) {
    const linhas = new Set(
        secoes
            .filter((s) => ["capa", "topo", "meio", "baixo"].includes(RE_BOOSTER_GRUPO_SLOT[s.id]))
            .flatMap((s) => (s.pedras || []).map((p) => boosterLinhaClasse(boosterFamilia(p.nome))))
    );
    const rotulos = new Map(
        (RE_BOOSTER_LINHAS[localeAtual().startsWith("en") ? "en" : "pt"] || []).map(([segunda, terceira]) => [
            terceira,
            `${segunda} / ${terceira}`,
        ])
    );
    return [...linhas]
        .sort((a, b) => a.localeCompare(b, localeAtual()))
        .map((linha) => ({ valor: linha, rotulo: rotulos.get(linha) || linha }));
}

/* Dropdown genérico de filtro: a 1ª opção (value="") limpa o recorte.
   O binding está em telas.js (bindContent). */
function boosterSelectFiltro(id, ariaKey, todasKey, opcoes) {
    return (
        `<select id="${esc(id)}" aria-label="${esc(t(ariaKey))}">` +
        `<option value="">${esc(t(todasKey))}</option>` +
        opcoes.map((o) => `<option value="${esc(o.valor)}">${esc(o.rotulo)}</option>`).join("") +
        `</select>`
    );
}

/* Filtro de classe em dropdown: "Todas as classes" limpa o recorte. */
function boosterSelectClasse(secoes) {
    return boosterSelectFiltro(
        "boosterFiltroClasse",
        "booster.filtroClasse",
        "booster.filtroTodasClasse",
        boosterOpcoesClasse(secoes)
    );
}

/* Filtro de slot em dropdown (substitui as abas de slot): "Todos os slots"
   limpa o recorte. */
function boosterSelectSlot(secoes) {
    const grupos = BOOSTER_ABAS_SLOT.filter((g) => secoes.some((s) => RE_BOOSTER_GRUPO_SLOT[s.id] === g));
    return boosterSelectFiltro(
        "boosterFiltroSlot",
        "booster.filtroSlot",
        "booster.filtroTodosSlots",
        grupos.map((g) => ({ valor: g, rotulo: t(`booster.slot.${g}`) }))
    );
}

/* ===== Seções do evento (data/evento_evolucao.json, db.evento) ===== */

function boosterNotas(notas) {
    return (notas || []).map((n) => `<p>${richText(n)}</p>`).join("");
}

function boosterSino(ev) {
    const sino = ev.sino || {};
    return (
        `<section id="booster-sino"><h2>${esc(t("booster.sinoH"))}</h2>` +
        `<div class="panel-note">${boosterNotas(sino.notas)}</div>` +
        (sino.caixas || [])
            .map(
                (c) =>
                    `<h3>${esc(c.titulo)}</h3>` +
                    `<ul class="obs-list booster-lista-colunas">${(c.conteudo || [])
                        .map((x) => `<li>${richText(x)}</li>`)
                        .join("")}</ul>`
            )
            .join("") +
        `</section>`
    );
}

function boosterCentro(ev) {
    const centro = ev.centro || {};
    const npcs = (centro.npcs || []).length
        ? `<h3>${esc(t("booster.npcsH"))}</h3>` +
          tbl(
              ths([t("comum.item"), t("booster.colLocal"), t("booster.colDesc")]),
              (centro.npcs || [])
                  .map((n) => `<tr><td>${esc(n.nome)}</td><td>${esc(n.local)}</td><td>${richText(n.desc)}</td></tr>`)
                  .join(""),
              "grouped-table align-top"
          )
        : "";
    const guildas = (centro.guildas || []).length
        ? `<h3>${esc(t("booster.guildasH"))}</h3>` +
          tbl(
              ths([t("comum.item"), t("booster.colLocal")]),
              (centro.guildas || []).map((g) => `<tr><td>${esc(g.nome)}</td><td>${esc(g.local)}</td></tr>`).join(""),
              "grouped-table"
          )
        : "";
    return (
        `<section id="booster-centro"><h2>${esc(t("booster.centroH"))}</h2>` +
        `<div class="panel-note">${boosterNotas(centro.notas)}</div>` +
        npcs +
        guildas +
        `</section>`
    );
}

function boosterMissoes(ev) {
    const missoes = ev.missoes || {};
    const tabelaDesafio = (faixa) =>
        `<h3>${esc(faixa.faixa)}</h3>` +
        tbl(
            ths([t("booster.colNv"), t("booster.colMissao"), t("booster.colRecompensas")]),
            (faixa.linhas || [])
                .map(
                    (l) =>
                        `<tr><td>${esc(l.nv)}</td><td>${esc(l.missao)}</td>` +
                        `<td><ul class="obs-list">${(l.recompensas || [])
                            .map((r) => `<li>${richText(r)}</li>`)
                            .join("")}</ul></td></tr>`
                )
                .join(""),
            "grouped-table align-top"
        );
    const tabelaMarcos = () =>
        tbl(
            ths([
                t("booster.colNv"),
                t("booster.colMissao"),
                t("booster.colExp"),
                t("booster.colComum"),
                t("booster.colPremium"),
            ]),
            (missoes.marcos || [])
                .map(
                    (m) =>
                        `<tr><td>${esc(m.nv)}</td><td>${esc(m.missao)}</td><td>${esc(m.exp)}</td>` +
                        `<td><ul class="obs-list">${(m.comum || []).map((r) => `<li>${richText(r)}</li>`).join("")}</ul></td>` +
                        `<td><ul class="obs-list">${(m.premium || []).map((r) => `<li>${richText(r)}</li>`).join("")}</ul></td></tr>`
                )
                .join(""),
            "grouped-table align-top"
        );
    const foldCaca = (missoes.caca || []).length
        ? fold(
              esc(t("booster.cacaH")),
              tbl(
                  ths([
                      t("booster.colNv"),
                      t("booster.colMonstros"),
                      t("booster.colExpBase"),
                      t("booster.colExpClasse"),
                  ]),
                  (missoes.caca || [])
                      .map(
                          (c) =>
                              `<tr><td>${esc(c.nv)}</td><td>${esc(c.monstros)}</td><td>${esc(
                                  c.expBase
                              )}</td><td>${esc(c.expClasse)}</td></tr>`
                      )
                      .join(""),
                  "grouped-table"
              ),
              { open: true }
          )
        : "";
    const foldFaixas = (missoes.desafio || [])
        .map(
            (faixa, i) =>
                `<div id="booster-desafio-${i}">${fold(esc(faixa.faixa), tabelaDesafio(faixa), { open: true })}</div>`
        )
        .join("");
    const marcos = (missoes.marcos || []).length
        ? `<h3>${esc(t("booster.marcosH"))}</h3>` +
          `<div class="panel-note">${boosterNotas(missoes.marcos_notas)}</div>` +
          tabelaMarcos()
        : "";
    /* Caça e cada faixa do desafio são folds abertos por padrão; a seção
       em si fica solta (o sumário lista as faixas como subseções). */
    return (
        `<section id="booster-missoes"><h2>${esc(t("booster.missoesH"))}</h2>` +
        `<div class="panel-note">${boosterNotas(missoes.notas)}</div>` +
        foldCaca +
        foldFaixas +
        marcos +
        `</section>`
    );
}

/* Tabela de pools por slot dos equipamentos Ilusión/Automatron: uma linha por
   peça, células com a lista de módulos do slot. */
function boosterTabelaPools(pecas) {
    return tbl(
        ths([
            t("booster.colPeca"),
            t("booster.colSlot", { n: 4 }),
            t("booster.colSlot", { n: 3 }),
            t("booster.colSlot", { n: 2 }),
        ]),
        (pecas || [])
            .map(
                (p) =>
                    `<tr><td>${esc(p.nomes)}</td>` +
                    ["4", "3", "2"]
                        .map(
                            (s) =>
                                `<td><ul class="obs-list booster-pool">${((p.slots || {})[s] || [])
                                    .map((m) => `<li>${richText(m)}</li>`)
                                    .join("")}</ul></td>`
                        )
                        .join("") +
                    `</tr>`
            )
            .join(""),
        "grouped-table align-top"
    );
}

function boosterPainelSistema(sis) {
    return (
        `<div class="panel-note">${boosterNotas(sis.notas)}</div>` +
        (sis.npc ? `<p class="booster-npc">${esc(t("booster.npc"))}: <code>${esc(sis.npc)}</code></p>` : "") +
        boosterTabelaPools(sis.pecas)
    );
}

/* ===== Abas genéricas =====
   Botões num contêiner data-aba-grupo; painéis com data-aba-painel="<grupo>-<id>".
   O binding está em telas.js (bindContent). */

function boosterAbaBotoes(grupo, definicoes) {
    return (
        `<div class="booster-abas" data-aba-grupo="${esc(grupo)}">` +
        definicoes
            .map(
                (d, i) =>
                    `<button type="button" class="booster-aba${i === 0 ? " ativa" : ""}" data-aba="${esc(d.id)}"` +
                    ` aria-pressed="${i === 0}">${esc(d.rotulo)}</button>`
            )
            .join("") +
        `</div>`
    );
}

function boosterAbaPainel(grupo, id, conteudo, oculto) {
    return `<div class="booster-aba-painel" data-aba-painel="${esc(grupo)}-${esc(id)}"${oculto ? " hidden" : ""}>${conteudo}</div>`;
}

/* ===== Encantamentos =====
   Quatro abas: Visuais (pedras, com filtros de slot e de classe), Ilusión,
   Automatron e Armas de Apoio. Os filtros só afetam as pedras da aba
   Visuais. */

function boosterPainelVisuais(ev, secoes) {
    return (
        `<div class="toolbar">` +
        boosterSelectSlot(secoes) +
        boosterSelectClasse(secoes) +
        `</div>` +
        secoes.map(boosterSecao).join("")
    );
}

function boosterPainelArmas(enc) {
    const armas = enc.armas || {};
    const pools = armas.pools || {};
    return (
        `<div class="panel-note">${boosterNotas(armas.notas)}</div>` +
        tbl(
            ths([t("booster.colSlot", { n: 3 }), t("booster.colSlot", { n: 4 })]),
            `<tr>` +
                ["3", "4"]
                    .map(
                        (s) =>
                            `<td><ul class="obs-list booster-pool">${(pools[s] || [])
                                .map((m) => `<li>${richText(m)}</li>`)
                                .join("")}</ul></td>`
                    )
                    .join("") +
                `</tr>`,
            "grouped-table align-top"
        )
    );
}

function boosterEncantamento(ev, secoes) {
    const enc = ev.encantamento || {};
    const abas = [
        { id: "visuais", rotulo: t("booster.tab.visuais"), conteudo: boosterPainelVisuais(ev, secoes) },
        { id: "ilusion", rotulo: t("booster.tab.ilusion"), conteudo: boosterPainelSistema(enc.ilusion || {}) },
        { id: "automatron", rotulo: t("booster.tab.automatron"), conteudo: boosterPainelSistema(enc.automatron || {}) },
        { id: "armas", rotulo: t("booster.tab.armas"), conteudo: boosterPainelArmas(enc) },
    ];
    return (
        `<section id="booster-encantamento"><h2>${esc(t("booster.encH"))}</h2>` +
        boosterAbaBotoes("booster-enc", abas) +
        abas.map((a, i) => boosterAbaPainel("booster-enc", a.id, a.conteudo, i !== 0)).join("") +
        `</section>`
    );
}

/* ===== Navegação por âncoras: seções do evento, lojas e equipamentos. ===== */
function boosterSumario(ev, temSecoes) {
    const subMissoes = (ev.missoes || {}).desafio || [];
    const itens = [
        ...(ev.encantamento || temSecoes ? [["booster-encantamento", t("booster.encH"), []]] : []),
        ...(ev.sino ? [["booster-sino", t("booster.sinoH"), []]] : []),
        ...(ev.centro ? [["booster-centro", t("booster.centroH"), []]] : []),
        ...(ev.missoes
            ? [
                  [
                      "booster-missoes",
                      t("booster.missoesH"),
                      subMissoes.map((faixa, i) => [`booster-desafio-${i}`, faixa.faixa]),
                  ],
              ]
            : []),
        ...(((db.booster || {}).equipamentos?.abas || []).length || (ev.equipamentos_extra || {}).manoplas
            ? [["booster-equipamentos", t("booster.equipH"), []]]
            : []),
        ...((ev.lojas || (db.booster || {}).lojas || []).length ? [["booster-lojas", t("booster.lojasH"), []]] : []),
    ];
    return `<nav class="guide-sumario"><b>${esc(t("booster.nestaPagina"))}</b><ul>${itens
        .map(([href, label, sub]) => {
            const subLista = sub.length
                ? `<ul>${sub.map(([h, l]) => `<li><a href="#${h}">${esc(l)}</a></li>`).join("")}</ul>`
                : "";
            return `<li><a href="#${href}">${esc(label)}</a>${subLista}</li>`;
        })
        .join("")}</ul></nav>`;
}

/* Lojas e equipamentos no fim da página: equipamentos primeiro, em grade
   paralela (todas as listas visíveis: armas, capa, cabeça, manoplas e peças
   Ilusión/Automatron) com filtros de slot e de classe (a classe só existe
   nas manoplas: itens sem classe ficam sempre visíveis), lojas abaixo.
   Custo mostra só o número com o ícone da moeda da loja (moedaId). */
function boosterPaineis(dados) {
    const ev = db.evento || {};
    const extras = ev.equipamentos_extra || {};
    const lojas = dados.lojas || [];
    const manoplas = extras.manoplas || [];
    const abas = [
        ...(dados.equipamentos?.abas || []),
        ...(manoplas.length
            ? [{ id: "manoplas", itens: manoplas.map((m) => ({ nome: m.nome, id: m.id, classe: m.classe })) }]
            : []),
        ...["ilusion", "automatron"]
            .filter((sis) => (extras.pecas || []).some((p) => p.sistema === sis))
            .map((sis) => ({
                id: sis,
                itens: extras.pecas.filter((p) => p.sistema === sis).map((p) => ({ nome: p.nome, id: p.id })),
            })),
    ];
    if (!lojas.length && !abas.length) return "";
    const tabelaLoja = (loja) =>
        `<h3>${esc(loja.nome)}</h3>` +
        (loja.nota ? `<p class="booster-npc">${richText(loja.nota)}</p>` : "") +
        tbl(
            ths([t("comum.item"), t("booster.colCusto"), t("booster.colDetalhe")]),
            (loja.itens || [])
                .map(
                    (i) =>
                        `<tr><td>${i.id ? itemLinkById(i.id, i.nome) : richText(i.nome)}</td>` +
                        `<td><span class="booster-custo">${esc(i.custo)} ${itemIconById(loja.moedaId)}</span></td>` +
                        `<td>${richText(i.detalhe ?? "—")}</td></tr>`
                )
                .join(""),
            "grouped-table align-top"
        );
    const painelLojas = lojas.length
        ? `<section class="booster-painel" id="booster-lojas"><h2>${esc(t("booster.lojasH"))}</h2>` +
          lojas.map(tabelaLoja).join("") +
          `</section>`
        : "";
    const painelEquip = abas.length
        ? `<section class="booster-painel" id="booster-equipamentos"><h2>${esc(t("booster.equipH"))}</h2>` +
          `<div class="toolbar">` +
          boosterSelectFiltro(
              "boosterFiltroSlotEquip",
              "booster.filtroSlot",
              "booster.filtroTodosSlots",
              abas.map((aba) => ({ valor: aba.id, rotulo: t(`booster.aba.${aba.id}`) }))
          ) +
          boosterSelectFiltro(
              "boosterFiltroClasseEquip",
              "booster.filtroClasse",
              "booster.filtroTodasClasse",
              [...new Set(manoplas.map((m) => m.classe).filter(Boolean))]
                  .sort((a, b) => a.localeCompare(b, localeAtual()))
                  .map((c) => ({ valor: c, rotulo: c }))
          ) +
          `</div>` +
          `<div class="booster-grade">` +
          abas
              .map(
                  (aba) =>
                      `<div class="booster-grade-col" data-equip-slot="${esc(aba.id)}"><h3>${esc(t(`booster.aba.${aba.id}`))}</h3>` +
                      `<ul class="obs-list">${(aba.itens || [])
                          .map(
                              (it) =>
                                  `<li${it.classe ? ` data-classe="${esc(it.classe)}"` : ""}>${itemLinkById(it.id, it.nome)}</li>`
                          )
                          .join("")}</ul></div>`
              )
              .join("") +
          `</div></section>`
        : "";
    return `<div class="booster-paineis">${painelEquip}${painelLojas}</div>`;
}

function boosterView() {
    const dados = db.booster || {};
    const ev = db.evento || {};
    const secoes = dados.secoes || [];
    return (
        `<div class="page-head"><div><div class="eyebrow">${esc(t("booster.eyebrow"))}</div>` +
        `<h1 class="page-title">${esc(t("booster.h"))}</h1>` +
        `<p class="page-subtitle">${esc(t("booster.subtitulo"))}</p></div></div>` +
        boosterSumario(ev, secoes.length > 0) +
        `${avisoSeFalha("booster")}` +
        (ev.encantamento || secoes.length ? boosterEncantamento(ev, secoes) : "") +
        (ev.sino ? boosterSino(ev) : "") +
        (ev.centro ? boosterCentro(ev) : "") +
        (ev.missoes ? boosterMissoes(ev) : "") +
        `${boosterPaineis(dados)}` +
        `<p id="boosterVazio" class="panel-note" hidden>${esc(t("tabelas.vazio"))}</p>`
    );
}
