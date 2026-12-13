/* ===== Ragnarök Atlas — js/guia.js =====
   Guia de Episódio e cópia rápida de /navi. */

let guideTab = "principal";

// eslint-disable-next-line prefer-const -- reatribuída em telas.js
let activeEpid = null;
/**
 * Botão que copia um comando /navi ao clicar (com feedback de sucesso/erro no title).
 * @param {string} cmd Comando /navi.
 */
function naviBtn(cmd) {
    if (!cmd) return "";
    const full = cmd.startsWith("/navi") ? cmd : `/navi ${cmd}`;
    return (
        `<button type="button" class="navi-chip" data-copy-navi="${esc(full)}" title="${esc(
            tf("guia.copiar", { cmd: full })
        )}">` + `<code>${esc(full)}</code></button>`
    );
}

/** Texto rico de UMA linha: escapa, converte 
 em <br>, /navi em botão,
    !!aviso!! em destaque e {{Item}} em link. O nome capturado de {{...}} já
    passou por escapeEntities (&#39; etc.), então desescaparNome decodifica as
    entidades para achar o item na whitelist; o itemLink reescapa o rótulo
    com segurança. &amp; por último (era & no original). */
const desescaparNome = (n) =>
    n
        .replace(
            /&(?:lt|gt|quot|#39|apos);/g,
            (m) => ({ "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" })[m]
        )
        .replace(/&amp;/g, "&");

const richUmaLinha = (s) =>
    escapeEntities(s)
        .replace(/\n/g, "<br>")
        .replace(/\/navi\s+[a-z0-9_@]+\s+\d{1,3}\/\d{1,3}/gi, (m) => naviBtn(m))
        .replace(/!!([^!]+)!!/g, (_, t) => `<span class="aviso-critico">${t}</span>`)
        .replace(
            /(\d+)(\s*×\s*)\{\{([^}]+)\}\}/g,
            (_, q, sep, n) => `<span class="qty-item">${q} ×${itemLink(desescaparNome(n))}</span>`
        )
        .replace(/\{\{([^}]+)\}\}/g, (_, n) => itemLink(desescaparNome(n)));

/** Texto rico dos JSONs: linhas iniciadas por “- ” (separadas por \n) viram bullet
    points em <ul class="obs-list">; sem essas linhas, renderiza como texto corrido. */
const richText = (s) => {
    const partes = String(s ?? "").split("\n");
    if (!partes.some((p) => p.startsWith("- "))) return richUmaLinha(s);
    let html = "";
    let emLista = false;
    for (const parte of partes) {
        if (parte.startsWith("- ")) {
            if (!emLista) {
                html += '<ul class="obs-list">';
                emLista = true;
            }
            html += `<li>${richUmaLinha(parte.slice(2))}</li>`;
        } else {
            if (emLista) {
                html += "</ul>";
                emLista = false;
            }
            html += richUmaLinha(parte);
        }
    }
    if (emLista) html += "</ul>";
    return html;
};

function guideEps() {
    return [...(db.guia || [])].sort((a, b) => episodeRank(b.titulo) - episodeRank(a.titulo));
}

function pickEp() {
    const eps = guideEps();
    return eps.find((e) => e.id === activeEpid) || eps[0];
}

function epSwitcher() {
    return (
        `<div class="toolbar" style="margin-bottom:14px"><label for="epSelect" style="font-size:14px">${esc(t("guia.ep"))}</label>` +
        `<select id="epSelect">${guideEps()
            .map(
                (e) =>
                    `<option value="${esc(e.id)}"${e.id === pickEp().id ? " selected" : ""}>${esc(e.titulo)}</option>`
            )
            .join("")}` +
        `</select></div>`
    );
}

function stepList(list) {
    return list
        .map((p, i) => {
            /* Subpassos são itens de segundo nível; o texto passa por richText,
               então um /navi embutido no texto vira chip clicável — nesse caso o
               botão do campo navi é omitido para não duplicar. */
            const subs = p.subpassos?.length
                ? `<ul class="step-sublist">${p.subpassos
                      .map(
                          (s) =>
                              `<li><span class="step-text">${richText(s.texto)}</span>` +
                              `${/\/navi\s/.test(s.texto) ? "" : naviBtn(s.navi)}</li>`
                      )
                      .join("")}</ul>`
                : "";
            return (
                `<li class="guide-step"><span class="step-num">${i + 1}.</span> <span class="step-text">` +
                `${esc(p.texto)}</span>${naviBtn(p.navi)}${subs}</li>`
            );
        })
        .join("");
}

function itensEtapa(list) {
    /* Defesa: dado malformado (string em vez de lista) não derruba a aba. */
    if (typeof list === "string") list = [list];
    if (!Array.isArray(list)) return "";
    return list?.length
        ? `<p class="gift-line"><b>${esc(t("guia.itensEtapa"))}</b> ${list.map(richText).join(" · ")}</p>`
        : "";
}

function itensNecessariosHtml(ep) {
    const it = ep.itensNecessarios;
    if (!it) return "";
    const block = (bloco) =>
        bloco
            ? fold(
                  bloco.titulo,
                  tableFrame(
                      bloco.colunas.map(colLabel).map(esc),
                      trs(bloco.linhas.map((r) => r.map(richText))),
                      "align-top"
                  ),
                  {
                      count: `${bloco.linhas.length} ${t("guia.itens")}`,
                  }
              )
            : "";
    const corpoEmbarque = () => {
        const tabelaEmbarque = tableFrame(
            it.embarque.colunas.map(colLabel).map(esc),
            trs(it.embarque.linhas.map((r) => r.map(richText))),
            "align-top"
        );
        const obsEquip = it.observacaoEquip
            ? `<p class="gift-line"><b>${esc(t("guia.itensNec.obsEquip"))}</b> ${richText(it.observacaoEquip)}</p>`
            : "";
        const nota = it.nota ? `<p class="gift-line">${richText(it.nota)}</p>` : "";
        return `${tabelaEmbarque}${obsEquip}${nota}`;
    };
    const embarque = it.embarque
        ? fold(it.embarque.titulo, corpoEmbarque(), {
              open: true,
              count: `${it.embarque.linhas.length} ${t("guia.itens")}`,
          })
        : "";
    return (
        `<section class="itens-necessarios">
    <div class="section-heading"><div>` +
        `<h2>${esc(t("guia.itensNec.h"))}</h2>` +
        `<p>${esc(t("guia.itensNec.p"))}</p>` +
        `</div></div>
    ${block(it.diarias)}${embarque}
  </section>`
    );
}

/** Linhas de uma tabela do guia indexadas PELO NOME da coluna t.colunas[i]:
    devolve objetos {servico, npc, …} — reordenar ou acrescentar colunas no
    JSON não desalinha o render (mesmo contrato de data/colunas.json). */
const linhasNomeadas = (t) =>
    (t.linhas || []).map((r) => Object.fromEntries(t.colunas.map((nome, i) => [nome, r[i] ?? ""])));

function servicosHtml(ep) {
    const sv = ep.servicos,
        rep = ep.lojaReputacao;
    if (!sv && !rep) return "";
    const tabela = (tab) =>
        tableFrame(
            tab.colunas.map((c) => esc(colLabel(c))),
            trs(
                linhasNomeadas(tab).map((r) => [
                    esc(r["Serviço"]),
                    esc(r["NPC"]),
                    naviBtn(r["Onde (/navi)"]),
                    richText(r["Custos"] || ""),
                    richText(r["Observação"] || ""),
                ])
            ),
            "align-top"
        );
    const repTabela = (tab) =>
        tableFrame(
            tab.colunas.map((c) => esc(colLabel(c))),
            trs(tab.linhas.map((r) => r.map(richText))),
            "align-top"
        );
    const notaRep = rep?.nota ? `<p class="gift-line">${richText(rep.nota)}</p>` : "";
    const reputacao = rep
        ? fold(rep.titulo, `${repTabela(rep)}${notaRep}`, { count: `${rep.linhas.length} ${t("guia.itens")}` })
        : "";
    return (
        `<section class="itens-necessarios">
    <div class="section-heading"><div>` +
        `<h2>${esc(t("guia.servicos.h"))}</h2>` +
        `<p>${esc(t("guia.servicos.p"))}</p></div></div>
    ` +
        `${sv ? fold(sv.titulo, tabela(sv), { count: `${sv.linhas.length} ${t("guia.servicos")}` }) : ""}` +
        `
    ${reputacao}` +
        `
  ` +
        `</section>`
    );
}

/* Rótulo humano da secundária: o código S1/S2 do JSON é interno; exibe “Secundária 1”. */
const secLabel = (sec) =>
    sec.codigo ? tf("guia.secundaria", { n: sec.codigo.replace(/^S/i, ""), titulo: sec.titulo }) : sec.titulo;

function guideView() {
    const ep = pickEp();
    if (!ep) return `<div class="panel-note">${esc(t("guia.nenhumGuia"))}</div>`;

    const avisosHtml = ep.avisos?.length
        ? `<div class="panel-note"><b>${esc(t("guia.pontosAtencao"))}</b><ul style="margin:6px 0 0 18px">` +
          `${ep.avisos.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>`
        : "";

    /* Página única: capítulos e secundárias em seções soltas (sem folds),
       com âncora por seção e um sumário com links no topo. */
    const principalHtml = ep.principal
        .map((cap, idx) => {
            const notaCap = cap.nota ? `<p class="gift-line">⚠️ ${esc(cap.nota)}</p>` : "";
            const avisoCap = cap.aviso
                ? `<p class="gift-line"><span class="aviso-critico">${esc(cap.aviso)}</span></p>`
                : "";
            const premioCap = cap.recompensa ? `<p class="gift-line">🎁 ${esc(cap.recompensa)}</p>` : "";
            const desbloqueioCap = cap.desbloqueia
                ? `<p class="gift-line">🔓 <b>${esc(t("guia.desbloqueia"))}</b> ${esc(cap.desbloqueia)}</p>`
                : "";
            const body =
                `${itensEtapa(cap.itens)}${notaCap}${avisoCap}${premioCap}${desbloqueioCap}` +
                `<ol class="guide-steps">${stepList(cap.passos)}</ol>`;
            return (
                `<section class="guide-section" id="${ep.id}-cap${idx}"><div class="guide-section-head">` +
                `<h3>${esc(cap.capitulo)}</h3><span>${cap.passos.length} ${esc(cap.passos.length === 1 ? t("guia.passo") : t("guia.passos"))}` +
                `</span></div>${body}</section>`
            );
        })
        .join("");

    const secundariasHtml = ep.secundarias
        .map((sec, idx) => {
            const meta = [
                sec.prerequisito && `<b>${esc(t("guia.pre"))}</b> ${esc(sec.prerequisito)}`,
                sec.recompensa && `🎁 ${esc(sec.recompensa)}`,
                sec.desbloqueia && `🔓 <b>${esc(t("guia.desbloqueia"))}</b> ${esc(sec.desbloqueia)}`,
            ]
                .filter(Boolean)
                .join(" · ");
            const body =
                `${meta ? `<p class="gift-line">${meta}</p>` : ""}${itensEtapa(sec.itens)}<ol class="guide-steps">` +
                `${stepList(sec.passos)}</ol>`;
            return (
                `<section class="guide-section" id="${ep.id}-sec${idx}"><div class="guide-section-head">` +
                `<h3>${esc(secLabel(sec))}</h3><span>${sec.passos.length} ${esc(sec.passos.length === 1 ? t("guia.passo") : t("guia.passos"))}` +
                `</span></div>${body}</section>`
            );
        })
        .join("");

    const sumario = (lista) =>
        lista.length
            ? `<nav class="guide-sumario"><b>${esc(t("guia.nestaAba"))}</b><ul>${lista
                  .map(([href, label]) => `<li><a href="#${href}">${esc(label)}</a></li>`)
                  .join("")}` + `</ul></nav>`
            : "";

    const sumarioHtml =
        guideTab === "principal"
            ? sumario(ep.principal.map((cap, idx) => [`${ep.id}-cap${idx}`, cap.capitulo]))
            : sumario(ep.secundarias.map((sec, idx) => [`${ep.id}-sec${idx}`, secLabel(sec)]));

    return (
        `
    <div class="page-head">
      <div>
        <div class="eyebrow">${esc(t("guia.eyebrow"))}</div>
        ` +
        `<h1 class="page-title">` +
        `${esc(ep.titulo)}</h1>
        <p class="page-subtitle">${esc(ep.requisitos)}` +
        ` · ${esc(ep.recompensaTotal)}` +
        `</p>
      </div>
    </div>
    ${epSwitcher()}
    ${avisoSeFalha("guia")}` +
        `
    ${avisosHtml}
    ${itensNecessariosHtml(ep)}
    ${servicosHtml(ep)}` +
        `
    ` +
        `<div class="section-heading">` +
        `<div><h2>${esc(t("guia.h"))}</h2><p>${esc(t("guia.p"))}</p>` +
        `</div></div>
    <div class="up-controls" style="margin-bottom:14px">
      <div class="subtabs" role="group" ` +
        `aria-label="${esc(t("guia.tipoMissao"))}">
        <button class="subtab ${guideTab === "principal" ? "active" : ""}` +
        `"${guideTab === "principal" ? ' aria-current="page"' : ""} ` +
        `data-guide-tab="principal" type="button">${esc(t("guia.tab.principal"))} (${ep.principal.length}` +
        ` ${esc(t("guia.tab.etapas"))})</button>
        ` +
        `<button class="subtab ${guideTab === "secundarias" ? "active" : ""}"${guideTab === "secundarias" ? ' aria-current="page"' : ""}` +
        ` ` +
        `data-guide-tab="secundarias" type="button">${esc(t("guia.tab.secundarias"))} (${ep.secundarias.length}` +
        `)</button>
      ` +
        `</div>
    </div>
    <div id="guideBody">
      ${sumarioHtml}
      ` +
        `${guideTab === "principal" ? principalHtml : secundariasHtml}
    ` +
        `</div>
  `
    );
}

/**
 * Copia o comando /navi de um botão e mostra o resultado no próprio chip.
 * Cliques repetidos enquanto o feedback está ativo são ignorados: sem isso o 2º clique
 * guardaria o rótulo "Copiado ✓" como se fosse o original e o chip ficaria sem o comando.
 * @param {HTMLElement} btn Botão com data-copy-navi.
 */
function copiarNavi(btn) {
    if (btn.dataset.copiando) return;
    btn.dataset.copiando = "1";
    const liberar = () => delete btn.dataset.copiando;
    const copiado = navigator.clipboard
        ? navigator.clipboard.writeText(btn.dataset.copyNavi)
        : Promise.reject(new Error("clipboard indisponível")); // ex.: página aberta por http ou file://
    copiado.then(
        () => {
            /* Estado "copiado" visível por 2 s: troca o rótulo do chip e restaura os nós originais. */
            const original = [...btn.childNodes];
            btn.classList.add("copied");
            btn.replaceChildren(t("guia.copiado"));
            setTimeout(() => {
                btn.classList.remove("copied");
                btn.replaceChildren(...original);
                liberar();
            }, 2000);
        },
        () => {
            /* Sem permissão ou sem clipboard: avisa o usuário no chip. */
            const titulo = btn.title;
            btn.classList.add("copy-fail");
            btn.title = t("guia.copiarFalha");
            setTimeout(() => {
                btn.classList.remove("copy-fail");
                btn.title = titulo;
                liberar();
            }, 2600);
        }
    );
}

document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-guide-tab]");
    if (tabBtn) {
        guideTab = tabBtn.dataset.guideTab;
        render();
        return;
    }
    const copyBtn = e.target.closest("[data-copy-navi]");
    if (copyBtn) copiarNavi(copyBtn);
});
