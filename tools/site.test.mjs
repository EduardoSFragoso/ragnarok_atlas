/* Testes do site no jsdom: botão de copiar /navi, sanitizador de HTML e guarda de carga.
   Rodam com `npm test` (node:test). Para o jsdom: tools/_site_jsdom.mjs. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, describe, test } from "node:test";
import { abrirSite, esperar } from "./_site_jsdom.mjs";

const abertos = [];
const abrir = async (opcoes) => {
    const s = await abrirSite(opcoes);
    abertos.push(s);
    return s;
};
after(() => abertos.forEach((s) => s.fechar()));

describe("botão de copiar /navi", () => {
    const preparar = async (opcoes) => {
        const s = await abrir({ acelerarTempo: 20, ...opcoes }); // 2 s viram 100 ms
        s.ev("setView('guia')");
        await esperar(50);
        const btn = () => s.w.document.querySelector("[data-copy-navi]");
        return { s, btn, original: btn().textContent };
    };

    test("1 clique: mostra 'Copiado ✓' e depois restaura o comando", async () => {
        const { btn, original } = await preparar();
        btn().click();
        await esperar(20);
        assert.equal(btn().textContent, "Copiado ✓");
        assert.ok(btn().classList.contains("copied"));
        await esperar(250);
        assert.equal(btn().textContent, original);
        assert.ok(!btn().classList.contains("copied"));
    });

    test("duplo clique rápido não deixa o chip preso em 'Copiado ✓' (bug corrigido)", async () => {
        const { btn, original } = await preparar();
        btn().click();
        await esperar(20);
        btn().click(); // 2º clique ainda dentro da janela de feedback
        await esperar(300);
        assert.equal(btn().textContent, original);
        assert.ok(!btn().classList.contains("copied"));
        assert.equal(btn().dataset.copiando, undefined);
    });

    test("depois de restaurar, copiar de novo funciona", async () => {
        const { btn, original } = await preparar();
        btn().click();
        await esperar(300);
        btn().click();
        await esperar(20);
        assert.equal(btn().textContent, "Copiado ✓");
        await esperar(300);
        assert.equal(btn().textContent, original);
    });

    for (const modo of ["falha", "ausente"]) {
        test(`clipboard ${modo}: avisa no chip e restaura o título`, async () => {
            const { btn, original } = await preparar({ clipboard: modo });
            const titulo = btn().title;
            btn().click();
            await esperar(30);
            assert.ok(btn().classList.contains("copy-fail"));
            assert.match(btn().title, /Não foi possível copiar/);
            assert.equal(btn().textContent, original); // o comando continua visível
            await esperar(300);
            assert.ok(!btn().classList.contains("copy-fail"));
            assert.equal(btn().title, titulo);
        });
    }
});

describe("sanitizador de HTML (defineHTML)", async () => {
    const s = await abrir({ aguardarCarga: false });
    const defineHTML = s.ev("defineHTML");
    const sanear = (html) => {
        const alvo = s.w.document.createElement("div");
        s.w.document.body.append(alvo);
        defineHTML(alvo, html);
        return alvo;
    };
    const atributos = (alvo) =>
        [...alvo.querySelectorAll("*")].flatMap((el) => [...el.attributes].map((a) => [a.name, a.value]));
    const perigoso = (alvo) =>
        atributos(alvo).some(
            ([n, v]) =>
                n.startsWith("on") ||
                (/(^|:)(href|src|action|formaction|data)$/.test(n) &&
                    /^[\s\u0000-\u001f]*j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:/i.test(v.replace(/[\t\n\r]/g, "")))
        );

    const BLOQUEADOS = {
        "<script>": `<b>a</b><script>alert(1)</script>`,
        "<iframe>": `<iframe src="https://evil.example"></iframe>`,
        "<object>": `<object data="x.swf"></object>`,
        "<embed>": `<embed src="x.swf">`,
        "<form>": `<form action="/x"><input name="a"></form>`,
        "<meta>": `<meta http-equiv="refresh" content="0;url=//evil.example">`,
        "<link>": `<link rel="stylesheet" href="//evil.example/x.css">`,
        "<base>": `<base href="//evil.example/">`,
        "<style>": `<style>@import url(//evil.example/x.css);</style>`,
        "<template>": `<template><img src=x></template>`,
        "<math>": `<math><mi>x</mi></math>`,
        "svg <use>": `<svg><use href="//evil.example/x.svg#a"/></svg>`,
        "svg <set>": `<svg><a><set attributeName="href" to="javascript:alert(1)"/><text y="9">x</text></a></svg>`,
        "svg <animate>": `<svg><a><animate attributeName="href" values="javascript:alert(1)"/></a></svg>`,
        "svg <foreignObject>": `<svg><foreignObject><div>x</div></foreignObject></svg>`,
    };
    for (const [nome, html] of Object.entries(BLOQUEADOS)) {
        test(`remove ${nome}`, () => {
            const alvo = sanear(html);
            const tag = nome.replace(/^svg /, "").replace(/[<>]/g, "").toLowerCase();
            assert.equal(
                [...alvo.querySelectorAll("*")].some((e) => e.tagName.toLowerCase() === tag),
                false,
                alvo.innerHTML
            );
        });
    }

    const URLS_PERIGOSAS = {
        "javascript: simples": `<a href="javascript:alert(1)">x</a>`,
        "JaVaScRiPt: com maiúsculas": `<a href="JaVaScRiPt:alert(1)">x</a>`,
        "espaço no início": `<a href="   javascript:alert(1)">x</a>`,
        "TAB dentro do esquema": `<a href="java&#9;script:alert(1)">x</a>`,
        "quebra de linha dentro do esquema": `<a href="java&#10;script:alert(1)">x</a>`,
        "CR dentro do esquema": `<a href="java&#13;script:alert(1)">x</a>`,
        "caractere de controle no início": `<a href="&#1;javascript:alert(1)">x</a>`,
        "vbscript:": `<a href="vbscript:msgbox(1)">x</a>`,
        "data: em href": `<a href="data:text/html,<script>alert(1)</script>">x</a>`,
        "data: em src de img": `<img src="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=">`,
        "svg xlink:href": `<svg><a xlink:href="javascript:alert(1)"><text y="9">x</text></a></svg>`,
        formaction: `<button formaction="javascript:alert(1)">x</button>`,
        "srcset com javascript:": `<img srcset="ok.png 1x, javascript:alert(1) 2x">`,
        poster: `<video poster="javascript:alert(1)"></video>`,
    };
    for (const [nome, html] of Object.entries(URLS_PERIGOSAS)) {
        test(`neutraliza URL perigosa: ${nome}`, () => {
            const alvo = sanear(html);
            assert.equal(perigoso(alvo), false, alvo.innerHTML);
            const el = alvo.querySelector("a, img, button, video");
            for (const atr of ["href", "src", "srcset", "poster", "formaction", "xlink:href"])
                assert.equal(el?.getAttribute(atr), null, `${atr} deveria ter sido removido: ${alvo.innerHTML}`);
        });
    }

    test("remove TODOS os atributos on*, inclusive onerror em <img>", () => {
        const alvo = sanear(
            `<img src="a.png" onerror="alert(1)" onload="alert(2)"><b onclick="x()" onmouseover="y()">t</b><details open ontoggle="z()">d</details><svg onload="w()"></svg>`
        );
        assert.deepEqual(
            atributos(alvo).filter(([n]) => n.startsWith("on")),
            []
        );
    });

    test("preserva o conteúdo legítimo do site", () => {
        const alvo = sanear(
            `<a href="https://exemplo.com/x?a=1" target="_blank" rel="noopener noreferrer">ext</a>` +
                `<a href="#ancora">ancora</a><a href="mailto:a@b.c">mail</a><a href="pagina.html">rel</a>` +
                `<img class="item-icon" src="assets/icons/123.png" alt="" loading="lazy">` +
                `<img srcset="a.png 1x, b.png 2x" alt="">` +
                `<span class="aviso-critico">!</span><button type="button" data-copy-navi="/navi a 1/2" title="t"><code>/navi a 1/2</code></button>` +
                `<table><tr><td colspan="2" style="color:red">c</td></tr></table>`
        );
        assert.equal(alvo.querySelectorAll("a[href]").length, 4);
        assert.equal(alvo.querySelector("a[target=_blank]").getAttribute("rel"), "noopener noreferrer");
        assert.equal(alvo.querySelector("img.item-icon").getAttribute("src"), "assets/icons/123.png");
        assert.equal(alvo.querySelectorAll("img[srcset]").length, 1);
        assert.equal(alvo.querySelector("button").dataset.copyNavi, "/navi a 1/2");
        assert.equal(alvo.querySelector("td").getAttribute("style"), "color:red");
        assert.equal(alvo.querySelector(".aviso-critico").textContent, "!");
    });

    test("devolve o alvo, aceita null/undefined e substitui o conteúdo anterior", () => {
        const alvo = s.w.document.createElement("div");
        alvo.innerHTML = "<p>velho</p>";
        assert.equal(defineHTML(alvo, "<b>novo</b>"), alvo);
        assert.equal(alvo.innerHTML, "<b>novo</b>");
        defineHTML(alvo, null);
        assert.equal(alvo.innerHTML, "");
        defineHTML(alvo, undefined);
        assert.equal(alvo.innerHTML, "");
    });

    test("ícone de item ausente é removido por ouvinte de 'error' (sem onerror inline)", () => {
        const alvo = sanear(
            `<img class="item-icon" src="assets/icons/0.png" alt=""><img class="outra" src="x.png" alt="">`
        );
        for (const img of alvo.querySelectorAll("img")) img.dispatchEvent(new s.w.Event("error"));
        assert.equal(alvo.querySelectorAll("img.item-icon").length, 0);
        assert.equal(alvo.querySelectorAll("img.outra").length, 1);
    });

    test("itemIcon() gera <img> sem onerror", () => {
        s.ev('ICON_IDS["Item de Teste"] = "4242"');
        const html = s.ev('itemIcon("Item de Teste")');
        assert.match(html, /class="item-icon"/);
        assert.doesNotMatch(html, /onerror/i);
    });
});

describe("subpassos no guia", () => {
    const prepararEp19Secundarias = async () => {
        const s = await abrir({ acelerarTempo: 20 });
        s.ev("setView('guia')");
        await esperar(50);
        const doc = s.w.document;
        const sel = doc.querySelector("#epSelect");
        sel.value = "ep19";
        sel.dispatchEvent(new s.w.Event("change", { bubbles: true }));
        await esperar(50);
        doc.querySelector('[data-guide-tab="secundarias"]').click();
        await esperar(50);
        /* Compara o h3 da seção: o texto corrido da S1 cita "Mar Congelado" no desbloqueio. */
        const secPorTitulo = (titulo) =>
            [...doc.querySelectorAll("section[id^='ep19-sec']")].find((sec) =>
                sec.querySelector("h3").textContent.includes(titulo)
            );
        return { s, doc, secPorTitulo };
    };

    test("passo com subpassos renderiza lista aninhada, cada subitem com seu navi copiável", async () => {
        const { secPorTitulo } = await prepararEp19Secundarias();
        const s2 = secPorTitulo("Mar Congelado");
        assert.ok(s2, "seção S2 não encontrada");
        const subitens = [...s2.querySelectorAll(".step-sublist li")];
        assert.equal(subitens.length, 3);
        assert.match(subitens[0].textContent, /jor_back1 \(300\/272\)/);
        assert.ok(subitens[0].querySelector('button[data-copy-navi="/navi jor_back1 300/272"]'));
        assert.ok(subitens[1].querySelector('button[data-copy-navi="/navi jor_back2 346/203"]'));
        assert.ok(subitens[2].querySelector('button[data-copy-navi="/navi jor_back2 260/294"]'));
        /* Contagem do cabeçalho reflete os passos de nível superior (6). */
        assert.match(s2.querySelector(".guide-section-head span").textContent, /6 passos/);
        assert.equal(s2.querySelectorAll(".guide-steps > .guide-step").length, 6);
    });

    test("passo sem subpassos não renderiza sublista (S1 com 8 passos)", async () => {
        const { secPorTitulo } = await prepararEp19Secundarias();
        const s1 = secPorTitulo("Santa da Purificação");
        assert.ok(s1, "seção S1 não encontrada");
        assert.equal(s1.querySelectorAll(".guide-steps > .guide-step").length, 8);
        assert.equal(s1.querySelectorAll(".step-sublist").length, 0);
    });
});

describe("botão de idioma (js/i18n.js)", () => {
    test("clique alterna a casca para EN, persiste e volta para PT", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        const langBtn = doc.querySelector("#langToggle");
        assert.ok(langBtn, "botão de idioma ausente no topbar");
        /* Estado inicial: pt. */
        assert.match(doc.querySelector('[data-i18n="nav.inicio"]').textContent, /Visão geral/);
        /* EN: nav traduzida, <html lang> atualizado, persistido no localStorage. */
        langBtn.click();
        await esperar(80);
        assert.equal(doc.querySelector('[data-i18n="nav.inicio"]').textContent, "Overview");
        assert.equal(doc.documentElement.lang, "en");
        assert.equal(s.w.localStorage.getItem("ro-atlas-lang"), "en");
        /* O guia tem tradução própria (data/en/guia_episodio.json): em EN ele
           mostra os títulos traduzidos em vez de cair no pt-BR por arquivo. */
        s.ev("setView('guia')");
        await esperar(50);
        assert.match(doc.querySelector("#content").textContent, /The Royal Banquet/);
        /* Volta para pt: a interface e o guia recaem no pt-BR. */
        langBtn.click();
        await esperar(80);
        assert.equal(doc.querySelector('[data-i18n="nav.inicio"]').textContent, "Visão geral");
        assert.equal(doc.documentElement.lang, "pt-BR");
        assert.match(doc.querySelector("#content").textContent, /Banquete Real/);
    });

    test('diárias em EN usam os dados traduzidos (fontes com "Yes" entram nos totais)', async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        doc.querySelector("#langToggle").click();
        await esperar(80);
        s.ev("setView('diarias')");
        await esperar(80);
        const texto = doc.querySelector("#content").textContent;
        /* Episódios vêm de data/en/fontes_de_obtencao.json (label EN no select). */
        assert.match(doc.querySelector("#diaSelect").textContent, /Direction of Prayer \(Ep\. 18 – Gray Wolf\)/);
        /* Linhas "Yes" somam nos totais (o sentinela antigo só entendia "sim" e
           deixaria o ganho do dia vazio). */
        assert.match(texto, /Daily earnings: Snow Flower Petal: \d+/);
        /* Plural EN correto na contagem das seções do guia. */
        assert.match(texto, /dailies/);
        doc.querySelector("#langToggle").click(); // deixa o estado pt para os testes seguintes
        await esperar(80);
    });
});

describe("página Livros Fantásticos (js/livros.js)", () => {
    test("renderiza em pt e troca para os dados EN com o idioma", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        s.ev("setView('livros')");
        await esperar(80);
        const texto = doc.querySelector("#content").textContent;
        /* pt: cabeçalho, obras e minimis com links do whitelist. */
        assert.match(texto, /Livros Fantásticos/);
        assert.match(texto, /A Grande Aventura Além do Fim do Arco-íris/);
        assert.match(doc.querySelector("#content").innerHTML, /divine-pride\.net\/database\/item\/101461/);
        assert.match(doc.querySelector("#content").innerHTML, /assets\/icons\/410145\.png/);
        /* EN: dados de data/en/livros_fantasticos.json + rótulos EN. */
        doc.querySelector("#langToggle").click();
        await esperar(80);
        s.ev("setView('livros')");
        await esperar(80);
        const textoEn = doc.querySelector("#content").textContent;
        assert.match(textoEn, /Fantasy Books/);
        assert.match(textoEn, /The Great Adventure Beyond the Rainbow's End/);
        assert.match(doc.querySelector("#content").innerHTML, /divine-pride\.net\/database\/item\/101461/);
        doc.querySelector("#langToggle").click(); // deixa o estado pt para os testes seguintes
        await esperar(80);
    });
});

describe("página Evento Booster (js/booster.js)", () => {
    test("renderiza em pt e troca para os dados EN com o idioma", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        s.ev("setView('booster')");
        await esperar(80);
        const texto = doc.querySelector("#content").textContent;
        const inner = doc.querySelector("#content").innerHTML;
        /* pt: cabeçalho; notas introdutórias repetitivas ficaram de fora. */
        assert.match(texto, /Evento Booster/);
        assert.doesNotMatch(texto, /Evento temporário/);
        assert.doesNotMatch(texto, /Peça seu Personagem/);
        assert.doesNotMatch(inner, /count-pill/);
        /* Seções, na ordem: Encantamento → Sino → Centro → Missões →
           Equipamentos → Lojas (lojas no fim). */
        assert.match(texto, /Sino de Apoio/);
        assert.match(texto, /Pacote Mega Evolução/);
        /* Caixas Evolutivas completas, do nv.1 ao nv.200. */
        for (const nv of [1, 15, 30, 45, 60, 75, 90, 100, 115, 130, 145, 160, 175, 190, 200]) {
            assert.ok(texto.includes(`Caixa Evolutiva (nv.${nv})`), `caixa nv.${nv}`);
        }
        assert.match(inner, /divine-pride\.net\/database\/item\/100030/);
        assert.match(inner, /divine-pride\.net\/database\/item\/100336/);
        /* Tickets de Reset: 5 de cada. */
        assert.match(texto, /5 Ticket de Reset \(Atributos\)/);
        assert.doesNotMatch(texto, /10 Ticket de Reset/);
        assert.match(texto, /Centro de Serviços/);
        assert.match(texto, /Agente de Classe/);
        assert.match(texto, /Espadachins T\./);
        assert.match(texto, /Missões do evento/);
        assert.match(texto, /Caça aos monstros/);
        assert.match(texto, /10x Fabre/);
        assert.match(texto, /80 a 150/);
        assert.match(texto, /Completar EP 17\.1/);
        assert.match(inner, /divine-pride\.net\/database\/item\/100347/);
        /* O sumário vem antes da tabela de encantamentos e lista as faixas
           do desafio como subseções. */
        assert.ok(inner.indexOf('href="#booster-encantamento"') < inner.indexOf('id="booster-encantamento"'));
        assert.match(inner, /href="#booster-desafio-0"/);
        assert.match(inner, /href="#booster-desafio-1"/);
        /* As subseções ficam DENTRO do <li> das Missões (ul aninhada). */
        const liMissoes = [...doc.querySelectorAll(".guide-sumario li")].find((li) =>
            li.querySelector('a[href="#booster-missoes"]')
        );
        assert.ok(liMissoes.querySelector("ul"));
        assert.equal(liMissoes.querySelectorAll("li a").length, 3);
        const posSecao = (id) => inner.indexOf(`id="${id}"`);
        assert.ok(posSecao("booster-encantamento") > 0);
        assert.ok(posSecao("booster-encantamento") < posSecao("booster-sino"));
        assert.ok(posSecao("booster-sino") < posSecao("booster-centro"));
        assert.ok(posSecao("booster-centro") < posSecao("booster-missoes"));
        assert.ok(posSecao("booster-missoes") < posSecao("booster-equipamentos"));
        assert.ok(posSecao("booster-equipamentos") < posSecao("booster-lojas"));
        /* Sumário com âncoras para todas as seções. */
        assert.match(inner, /href="#booster-sino"/);
        assert.match(inner, /href="#booster-centro"/);
        assert.match(inner, /href="#booster-missoes"/);
        assert.match(inner, /href="#booster-encantamento"/);
        assert.match(inner, /href="#booster-lojas"/);
        assert.match(inner, /href="#booster-equipamentos"/);
        /* Encantamentos em 4 abas; só a primeira (Visuais) visível. */
        const abasEnc = [...doc.querySelectorAll('[data-aba-grupo="booster-enc"] .booster-aba')];
        assert.deepEqual(
            abasEnc.map((b) => b.dataset.aba),
            ["visuais", "ilusion", "automatron", "armas"]
        );
        const painel = (id) => doc.querySelector(`[data-aba-painel="${id}"]`);
        assert.equal(painel("booster-enc-visuais").hidden, false);
        assert.equal(painel("booster-enc-ilusion").hidden, true);
        abasEnc[1].click();
        await esperar(30);
        assert.equal(painel("booster-enc-visuais").hidden, true);
        assert.equal(painel("booster-enc-ilusion").hidden, false);
        /* Ilusión: NPC, custo e pools por slot. */
        assert.match(painel("booster-enc-ilusion").innerHTML, /sp_cor 98, 136/);
        assert.match(painel("booster-enc-ilusion").innerHTML, /Chip Misterioso/);
        assert.match(painel("booster-enc-ilusion").innerHTML, /N-DEF/);
        abasEnc[2].click();
        await esperar(30);
        assert.match(painel("booster-enc-automatron").innerHTML, /ba_maison 136, 103/);
        assert.match(painel("booster-enc-automatron").innerHTML, /Vale Varmida/);
        abasEnc[3].click();
        await esperar(30);
        /* Armas de Apoio: pools com link para o ID da pedra e nota de divergência. */
        assert.match(painel("booster-enc-armas").innerHTML, /divine-pride\.net\/database\/item\/311388/);
        assert.match(painel("booster-enc-armas").innerHTML, /slots 2 e 3/);
        /* Grupos de abas independentes: voltar ao Visuais não reabre o Automatron. */
        abasEnc[0].click();
        await esperar(30);
        assert.equal(painel("booster-enc-automatron").hidden, true);
        /* Visuais: dropdowns de slot e de classe no lugar das abas. */
        const selSlot = doc.querySelector("#boosterFiltroSlot");
        assert.ok(selSlot);
        assert.deepEqual(
            [...selSlot.options].map((o) => o.value),
            ["", "capa", "topo", "meio", "baixo", "premium", "armas"]
        );
        const secoes = () => [...doc.querySelectorAll("[data-booster-secao]")];
        assert.ok(secoes().every((sec) => !sec.hidden));
        s.ev(
            "document.querySelector('#boosterFiltroSlot').value = 'topo';" +
                "document.querySelector('#boosterFiltroSlot').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(
            secoes()
                .filter((sec) => !sec.hidden)
                .every((sec) => sec.dataset.slotGrupo === "topo")
        );
        assert.ok(secoes().some((sec) => sec.dataset.slotGrupo === "topo" && !sec.hidden));
        /* Conteúdo do slot Topo: pedra de classe II, link e ícone. */
        assert.match(doc.body.innerHTML, /Paladino II \(Topo\)/);
        assert.match(doc.body.innerHTML, /divine-pride\.net\/database\/item\/310187/);
        assert.match(doc.body.innerHTML, /assets\/icons\/1000218\.png/);
        /* Slot + classe combinados. */
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = 'Paladino';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(
            secoes()
                .filter((sec) => !sec.hidden)
                .every((sec) => sec.dataset.slotGrupo === "topo")
        );
        /* Voltar para "Todos os slots" e "Todas as classes". */
        s.ev(
            "document.querySelector('#boosterFiltroSlot').value = '';" +
                "document.querySelector('#boosterFiltroSlot').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = '';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(secoes().every((sec) => !sec.hidden));
        const selClasse = doc.querySelector("#boosterFiltroClasse");
        assert.ok(selClasse);
        assert.equal(doc.querySelector(".booster-chip"), null);
        assert.equal(selClasse.options[0].value, "");
        assert.ok(selClasse.options.length > 10);
        const linhas = () => [...doc.querySelectorAll("[data-booster-row]")];
        const visiveis = () => linhas().filter((r) => !r.hidden).length;
        assert.equal(visiveis(), linhas().length);
        /* Linhas de evolução: "Paladino / Guardião Real" mostra as duas
           classes juntas (option value = nome da 3ª classe). */
        const opcaoPaladino = [...selClasse.options].find((o) => /Paladino \/ Guardião Real/.test(o.textContent));
        assert.ok(opcaoPaladino, "opção da linha Paladino/Guardião Real deve existir");
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = 'Guardião Real';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(visiveis() > 0 && visiveis() < linhas().length);
        assert.ok(linhas().every((r) => r.hidden || r.dataset.classe === "Guardião Real"));
        assert.ok(linhas().some((r) => !r.hidden && /Paladino \(/.test(r.textContent)));
        assert.ok(linhas().some((r) => !r.hidden && /Guardião Real \(/.test(r.textContent)));
        /* Gunslinger (Justiceiro) evolui para Rebellion (Insurgente): mesma linha. */
        assert.ok(
            [...selClasse.options].some((o) => o.textContent.includes("Justiceiro / Insurgente")),
            "opção da linha Justiceiro/Insurgente deve existir"
        );
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = 'Insurgente';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(linhas().some((r) => !r.hidden && /Justiceiro \(/.test(r.textContent)));
        assert.ok(linhas().some((r) => !r.hidden && /Insurgente \(/.test(r.textContent)));
        assert.ok(linhas().every((r) => r.hidden || r.dataset.classe === "Insurgente"));
        /* Ninja/Kagerou/Oboro são a mesma árvore de classe (3 nomes). */
        assert.ok(
            [...selClasse.options].some((o) => o.textContent.includes("Ninja / Kagerou / Oboro")),
            "opção da árvore Ninja/Kagerou/Oboro deve existir"
        );
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = 'Oboro';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        for (const nome of ["Ninja", "Kagerou", "Oboro"]) {
            assert.ok(
                linhas().some((r) => !r.hidden && r.textContent.includes(`${nome} (`)),
                `filtro da árvore deve mostrar ${nome}`
            );
        }
        assert.ok(linhas().every((r) => r.hidden || r.dataset.classe === "Oboro"));
        /* Voltar para "Todas as classes" mostra todas. */
        s.ev(
            "document.querySelector('#boosterFiltroClasse').value = '';" +
                "document.querySelector('#boosterFiltroClasse').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.equal(visiveis(), linhas().length);
        /* Painéis no fim: equipamentos em grade paralela, lojas abaixo.
           O Serviço de Troca foi removido junto com os cupons de nível. */
        assert.match(inner, /booster-paineis/);
        assert.ok(inner.indexOf("booster-paineis") > inner.lastIndexOf("data-booster-secao"));
        assert.match(texto, /Lojas do evento/);
        assert.doesNotMatch(texto, /Serviço de Troca/);
        assert.doesNotMatch(texto, /episódio Issgard/);
        assert.doesNotMatch(inner, /1002046/);
        assert.match(texto, /Exclusivo para o Premium\./);
        assert.match(inner, /divine-pride\.net\/database\/item\/101458/);
        assert.match(inner, /divine-pride\.net\/database\/item\/1000995/);
        /* Equipamentos: dropdowns de slot e de classe (classe só nas manoplas). */
        const colEquip = () => [...doc.querySelectorAll("[data-equip-slot]")];
        assert.deepEqual(
            colEquip().map((c) => c.dataset.equipSlot),
            ["armas", "capa", "cabeca", "manoplas", "ilusion", "automatron"]
        );
        const manoplaItem = doc.querySelector("[data-equip-slot='manoplas'] li[data-classe]");
        assert.ok(manoplaItem, "manoplas devem ter data-classe");
        s.ev(
            "document.querySelector('#boosterFiltroSlotEquip').value = 'manoplas';" +
                "document.querySelector('#boosterFiltroSlotEquip').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(
            colEquip()
                .filter((c) => !c.hidden)
                .every((c) => c.dataset.equipSlot === "manoplas")
        );
        s.ev(
            "document.querySelector('#boosterFiltroSlotEquip').value = '';" +
                "document.querySelector('#boosterFiltroSlotEquip').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(colEquip().every((c) => !c.hidden));
        s.ev(
            "document.querySelector('#boosterFiltroClasseEquip').value = '" +
                manoplaItem.dataset.classe +
                "';" +
                "document.querySelector('#boosterFiltroClasseEquip').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        const manoplasVisiveis = [...doc.querySelectorAll("[data-equip-slot='manoplas'] li[data-classe]")].filter(
            (li) => !li.hidden
        );
        assert.ok(manoplasVisiveis.length > 0);
        assert.ok(manoplasVisiveis.every((li) => li.dataset.classe === manoplaItem.dataset.classe));
        /* Itens sem classe ficam visíveis com o filtro de classe ativo. */
        const armaVisivel = [...doc.querySelectorAll("[data-equip-slot='armas'] li")].some((li) => !li.hidden);
        assert.ok(armaVisivel);
        s.ev(
            "document.querySelector('#boosterFiltroClasseEquip').value = '';" +
                "document.querySelector('#boosterFiltroClasseEquip').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.match(inner, /assets\/icons\/1000254\.png/);
        /* Apóstrofo em {{Item}}: richText decodifica antes de achar o item. */
        assert.match(texto, /Hollgrehenn's Shadow Refine Hammer/);
        assert.doesNotMatch(texto, /&#39;/);
        assert.match(doc.querySelector("#booster-lojas").innerHTML, /assets\/icons\/23436\.png/);
        /* Equipamentos: grade com todas as colunas visíveis ao mesmo tempo
           (armas, capa, cabeça, manoplas e peças Ilusión/Automatron). */
        const colunasEquip = [...doc.querySelectorAll("#booster-equipamentos .booster-grade-col")];
        assert.equal(colunasEquip.length, 6);
        assert.ok(colunasEquip.every((c) => !c.hidden));
        const equipHtml = doc.querySelector("#booster-equipamentos").innerHTML;
        assert.match(equipHtml, /divine-pride\.net\/database\/item\/24589/);
        assert.match(equipHtml, /divine-pride\.net\/database\/item\/450147/);
        assert.match(equipHtml, /divine-pride\.net\/database\/item\/450127/);
        /* Missões: folds abertos por padrão na caça e nas 2 faixas do desafio. */
        const foldsMissoes = [...doc.querySelectorAll("#booster-missoes details.fold")];
        assert.equal(foldsMissoes.length, 3);
        assert.ok(foldsMissoes.every((f) => f.open));
        assert.match(foldsMissoes[0].textContent, /Caça aos monstros/);
        /* EN: dados de data/en/evento_evolucao.json + rótulos EN. */
        doc.querySelector("#langToggle").click();
        await esperar(80);
        s.ev("setView('booster')");
        await esperar(80);
        const textoEn = doc.querySelector("#content").textContent;
        assert.match(textoEn, /Booster Event/);
        assert.match(textoEn, /Support Bell/);
        assert.match(textoEn, /Monster hunting/);
        assert.doesNotMatch(textoEn, /Exchange Service/);
        assert.match(textoEn, /Booster Pack \(Lv\.200\)/);
        assert.match(textoEn, /Champion Stone \(Upper\)/);
        assert.match(doc.querySelector("#content").innerHTML, /divine-pride\.net\/database\/item\/29423/);
        doc.querySelector("#langToggle").click(); // deixa o estado pt para os testes seguintes
        await esperar(80);
    });
});

describe("guarda de carga (app.js)", () => {
    test("site completo: sem caixa de erro e com conteúdo", async () => {
        const s = await abrir();
        assert.equal(s.w.document.querySelector("#content .error-box"), null);
        assert.ok(s.w.document.querySelector("#content").innerHTML.length > 500);
        assert.deepEqual(s.excecoes, []);
    });

    for (const arquivo of ["base", "i18n", "dados", "guia", "tabelas", "telas", "ui", "calculadoras"]) {
        test(`sem js/${arquivo}.js: mostra caixa de erro apontando "${arquivo}"`, async () => {
            const s = await abrir({ semScripts: [`js/${arquivo}.js`] });
            const caixa = s.w.document.querySelector("#content .error-box");
            assert.ok(caixa, `nenhuma caixa de erro com js/${arquivo}.js ausente`);
            assert.match(caixa.textContent, new RegExp(`${arquivo}`));
            assert.match(caixa.textContent, /handoff\.md §3\.4/);
        });
    }

    test("o texto do erro entra como texto (não interpreta HTML)", async () => {
        const s = await abrir({ semScripts: ["js/guia.js"] });
        const caixa = s.w.document.querySelector("#content .error-box");
        assert.equal(caixa.querySelectorAll("script, img, a").length, 0);
        assert.equal(caixa.querySelector("code").textContent, "data/");
    });
});

describe("url por guia (hash)", () => {
    test("link com #guia abre direto na guia e mantém o hash", async () => {
        const s = await abrir({ hash: "#guia" });
        assert.equal(s.ev("currentView"), "guia");
        assert.equal(s.w.location.hash, "#guia");
        assert.equal(s.w.document.querySelector(".nav-link.active").dataset.view, "guia");
    });

    test("hash desconhecido cai na visão geral", async () => {
        const s = await abrir({ hash: "#nao-existe" });
        assert.equal(s.ev("currentView"), "inicio");
        assert.equal(s.w.location.hash, "#inicio");
    });

    test("trocar de guia atualiza a URL; voltar do navegador retorna à guia anterior", async () => {
        const s = await abrir();
        assert.equal(s.w.location.hash, "#inicio");
        s.ev("setView('livros')");
        await esperar(50);
        assert.equal(s.w.location.hash, "#livros");
        s.ev("setView('guia')");
        await esperar(50);
        assert.equal(s.w.location.hash, "#guia");
        s.w.history.back();
        await esperar(50);
        assert.equal(s.ev("currentView"), "livros");
        assert.equal(s.w.location.hash, "#livros");
    });
});

describe("guia do Booster após o fim do evento (04/01/2027)", () => {
    test("a guia some do menu e não abre pelo hash quando o evento acaba", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        const btn = () => doc.querySelector('.nav-link[data-view="booster"]');
        assert.ok(btn(), "guia existe enquanto o evento está ativo");
        assert.equal(doc.querySelector('[data-go="booster"]').hidden, false);
        /* Virada de data: ativa até 04/01, inativa a partir de 05/01 00:00 -03:00. */
        assert.equal(s.ev("boosterAtivo(new Date('2027-01-04T12:00:00Z').getTime())"), true);
        assert.equal(s.ev("boosterAtivo(new Date('2027-01-05T03:00:00Z').getTime())"), false);
        s.ev("aplicarVisibilidadeBooster(new Date('2027-01-06T00:00:00Z').getTime())");
        await esperar(30);
        assert.equal(btn().hidden, true);
        assert.equal(doc.querySelector('[data-go="booster"]').hidden, true);
        /* A URL com #booster não abre a página encerrada. */
        s.w.location.hash = "#booster";
        assert.equal(s.ev("viewDoHash()"), "");
        s.ev("setView('booster')");
        await esperar(30);
        assert.equal(s.ev("currentView"), "inicio");
    });
});

describe("filtros de slot/classe das guias (js/tabelas.js)", () => {
    test("Equipamentos: dropdown de Categoria filtra as seções; Limpar reseta", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        s.ev("setView('equipamentos')");
        await esperar(80);
        const catFilter = doc.querySelector("#catFilter");
        assert.ok(catFilter, "dropdown de Categoria deve existir");
        assert.equal(doc.querySelector("#alvoFilter"), null);
        const catValor = [...catFilter.options].find((o) => o.value && o.value !== "").value;
        const secoes = () => [...doc.querySelectorAll("#tableMount .table-section")];
        const total = secoes().length;
        s.ev(
            `document.querySelector('#catFilter').value = ${JSON.stringify(catValor)};` +
                "document.querySelector('#catFilter').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(secoes().length < total, "filtro de categoria deve reduzir as seções");
        assert.ok(
            secoes().every((sec) => sec.querySelector("h2").textContent.includes(catValor)),
            "só devem ficar seções da categoria escolhida"
        );
        doc.querySelector("#clearFilters").click();
        await esperar(50);
        assert.equal(catFilter.value, "");
        assert.equal(secoes().length, total);
    });

    test("Encantamentos: dropdowns de alvo e de tipo de efeito filtram em conjunto", async () => {
        const s = await abrir({ acelerarTempo: 20 });
        await esperar(50);
        const doc = s.w.document;
        s.ev("setView('encantamentos')");
        await esperar(80);
        const alvoFilter = doc.querySelector("#alvoFilter");
        const efeitoFilter = doc.querySelector("#efeitoFilter");
        assert.ok(alvoFilter && efeitoFilter, "dropdowns de alvo e efeito devem existir");
        assert.equal(doc.querySelector("#catFilter"), null);
        const secoes = () => [...doc.querySelectorAll("#tableMount .table-section")];
        const linhasAlvo = () =>
            secoes()
                .filter((sec) => !sec.hidden)
                .map((sec) => sec.querySelector("h2").textContent);
        const alvoValor = [...alvoFilter.options][1].value;
        const efeitoValor = [...efeitoFilter.options][1].value;
        s.ev(
            `document.querySelector('#alvoFilter').value = ${JSON.stringify(alvoValor)};` +
                "document.querySelector('#alvoFilter').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(secoes().length > 0);
        assert.ok(
            linhasAlvo().every((h) => h.includes(alvoValor)),
            "só devem ficar seções do alvo escolhido"
        );
        s.ev(
            `document.querySelector('#efeitoFilter').value = ${JSON.stringify(efeitoValor)};` +
                "document.querySelector('#efeitoFilter').dispatchEvent(new Event('change'));"
        );
        await esperar(50);
        assert.ok(linhasAlvo().every((h) => h.includes(alvoValor)));
        doc.querySelector("#clearFilters").click();
        await esperar(50);
        assert.equal(alvoFilter.value, "");
        assert.equal(efeitoFilter.value, "");
    });
});
