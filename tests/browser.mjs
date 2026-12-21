import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const folder = await mkdtemp(join(tmpdir(), "atlas-test-"));
const url = "http://127.0.0.1:3128";
const server = spawn(
  process.execPath,
  [
    "../../node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3128",
  ],
  {
    cwd: "apps/web",
    env: {
      ...process.env,
      ATLAS_AI_KEY: "",
      ATLAS_KEY_DIR: join(folder, "keys"),
      ATLAS_DB: join(folder, "test.sqlite"),
    },
    stdio: "inherit",
  },
);
let browser;
try {
  await mkdir("test-results", { recursive: true });
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error("Servidor indisponível");
    if (
      await fetch(url)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((done) => setTimeout(done, 500));
  }
  browser = await chromium.launch();
  const page = await browser.newPage();
  // Headless runners can render the 3D plan selector in software.
  page.setDefaultTimeout(process.env.GITHUB_ACTIONS === "true" ? 45000 : 12000);
  page.on("pageerror", console.error);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByLabel(name, { exact: true });
  await page.goto(url + "/chat");
  await page.setViewportSize({ width: 390, height: 844 });
  const intro = page.locator(".atlas-intro");
  await intro.locator(".atlas-glass[aria-label=Atlas]").waitFor();
  await page.keyboard.press("Escape");
  await intro.waitFor({ state: "detached" });
  await button("Abrir menu").waitFor();
  assert.equal(await button("Projetos").isVisible(), false);
  await field("Pergunte ao Atlas").fill("Rascunho de teste");
  await button("Ver conversa de exemplo").click();
  await page.getByRole("log", { name: "Conversa de exemplo" }).waitFor();
  await button("Fechar exemplo").click();
  await page.keyboard.press("Control+k");
  const findTool = field("Buscar ferramentas");
  await findTool.fill("peticao");
  await findTool.press("Enter");
  await field("Fatos").fill("Rascunho da peça");
  await button("Prévia").click();
  await page.locator(".draft-preview").getByText("Rascunho da peça").waitFor();
  await button("Ir para Comparar versões").click();
  await field("Versão anterior").fill("Versão de teste");
  await button("Ir para Montar minuta").click();
  await page.locator(".draft-preview").getByText("Rascunho da peça").waitFor();
  await button("Voltar às ferramentas").click();
  await findTool.fill("oab");
  await findTool.press("Enter");
  await button("Usar exemplo").click();
  await page.getByText("2 cartões prontos").waitFor();
  await button("Voltar às ferramentas").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Montar minuta/ })
    .click();
  await button("Editar texto").click();
  assert.equal(
    await page
      .getByRole("textbox", { name: "Fatos", exact: true })
      .inputValue(),
    "Rascunho da peça",
  );
  await button("Fechar").click();
  await button("Abrir menu").click();
  await button("Entrar").click();
  const dialog = page.getByRole("dialog");
  const accessButton = (name) =>
    dialog.getByRole("button", { name, exact: true });
  await field("E-mail").fill("invalido");
  await field("Senha").fill("curta");
  await accessButton("Entrar").click();
  assert.equal(await field("E-mail").getAttribute("aria-invalid"), "true");
  assert.equal(await field("Senha").getAttribute("aria-invalid"), "true");
  await button("Mostrar senha").click();
  assert.equal(await field("Senha").getAttribute("type"), "text");
  await field("E-mail").fill("visitante@example.org");
  await accessButton("Criar conta").click();
  assert.equal(await field("E-mail").inputValue(), "visitante@example.org");
  assert.equal(await field("Senha").inputValue(), "");
  assert.equal(await field("Senha").getAttribute("type"), "password");
  assert.equal(
    await field("Senha").getAttribute("autocomplete"),
    "new-password",
  );
  await accessButton("Entrar").click();
  await field("Senha").fill("senha-ficticia-de-teste");
  await accessButton("Entrar").click();
  await dialog.getByText("E-mail ou senha incorretos.").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(
    await field("Pergunte ao Atlas").inputValue(),
    "Rascunho de teste",
  );
  await page.goto(url);
  await page.setViewportSize({ width: 320, height: 844 });
  await intro.waitFor({ state: "detached" });
  await page.reload();
  await button("Pular abertura").click();
  await intro.waitFor({ state: "detached" });
  assert.equal(
    await page.evaluate(() =>
      document.documentElement.hasAttribute("data-atlas-intro"),
    ),
    false,
  );
  assert.match(await page.title(), /^Atlas /);
  const outbound = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || r.url().includes("termoSintetico"))
      outbound.push(r.url());
  });
  page.on("dialog", (d) => d.accept());
  await button("Menu").click();
  const nav = page.getByRole("navigation", { name: "Principal" });
  await nav.locator(".mn-dock[data-ready]").waitFor();
  await page.keyboard.press("End");
  await nav.locator('a[href="/ajuda"]:focus').waitFor();
  await page.keyboard.press("Home");
  await nav.locator("button.mn-tab:focus").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await button("Menu").getAttribute("aria-expanded"), "false");
  assert.equal(
    await button("Menu").evaluate(
      (button) => document.activeElement === button,
    ),
    true,
  );
  await button("Estudo para a OAB").click();
  await button("Ver exemplo").click();
  await page
    .getByText("Como lembrar a regra sobre liberdade de expressão?")
    .waitFor();
  await button("Usar pergunta").click();
  assert.match(
    await field("Pergunte ao Atlas").inputValue(),
    /liberdade de expressão/,
  );
  await page.getByRole("link", { name: "Fazer o simulado grátis" }).click();
  await page.getByRole("button", { name: /Legislativo, Executivo/ }).click();
  await button("Próxima questão").click();
  await page.reload();
  await intro.locator(".atlas-glass").waitFor();
  await intro.waitFor({ state: "detached" });
  await page.getByText("Questão 2 de 3").waitFor();
  await page.getByRole("button", { name: /Depende de autorização/ }).click();
  await page.getByText("Resposta correta: A.").waitFor();
  await button("Próxima questão").click();
  await page.getByRole("button", { name: /É proporcional/ }).click();
  await button("Ver resultado").click();
  await page.getByText("Você acertou 2 de 3 questões.").waitFor();
  await page.getByText(/A resposta correta é/).waitFor();
  await button("Refazer simulado").click();
  await page.getByText("Questão 1 de 3").waitFor();
  for (const path of ["recursos", "ajuda", "planos"]) {
    await button("Menu").click();
    await nav.locator('a[href="/' + path + '"]').click();
    await page
      .locator('header nav [aria-current="page"][href="/' + path + '"]')
      .waitFor({ state: "attached" });
    await page.locator("h1").waitFor();
    if (path === "recursos") {
      const reveal = page.locator(".dlr-root");
      await reveal.scrollIntoViewIfNeeded();
      await reveal.locator('.dlr-flowers[style*="--sx:"]').waitFor();
      assert.equal(
        await page
          .locator("button .lucide-pause,.dlr-pause,.mrf-pause")
          .count(),
        0,
      );
      await page.locator('.dlr-root[data-playing="true"]').waitFor();
      await button("Ver a cláusula").click();
      await page.getByRole("link", { name: "Abrir a fonte" }).waitFor();
      await button("Ver a minuta").click();
      await page.getByText("Minuta revisada.docx").waitFor();
      await button("Rever as etapas").click();
      await button("Ver a cláusula").waitFor();
      const steps = page.getByRole("group", { name: "Navegar pelo exemplo" });
      await steps.getByRole("button", { name: /Etapa 2/ }).press("Enter");
      await page.locator(".stepfile mark").waitFor();
      await button("Ver a minuta").press("Enter");
      await page.getByText("Minuta revisada.docx").waitFor();
      assert.equal(await page.locator(".stepfile:focus").count(), 1);
      assert.equal(
        await steps
          .getByRole("button", { pressed: true })
          .getAttribute("aria-label"),
        "Etapa 3, Exporte a minuta",
      );
      const tracks = page.locator(".voice-tracks button");
      assert.equal(await tracks.count(), 3);
      for (const [i, id] of ["processo", "contrato", "minuta"].entries()) {
        await tracks.nth(i).click();
        await page.waitForFunction((name) => {
          const clip = document.querySelector("#voice audio");
          return (
            clip.currentSrc.endsWith("/" + name + ".mp3") &&
            !clip.paused &&
            clip.currentTime > 0.1
          );
        }, id);
      }
      await button("Parar áudio").click();
      await page.waitForFunction(() => {
        const clip = document.querySelector("#voice audio");
        return clip.paused && clip.currentTime === 0;
      });
    }
    if (path === "ajuda") {
      await button("Conversas").click();
      await page.getByText("1 resposta", { exact: true }).waitFor();
      await button("Conversas").click();
      await page.getByText("Preciso de cartão para começar?").click();
      await page.getByText(/A conta gratuita dispensa cartão/).waitFor();
      await field("Buscar nas perguntas").fill("cartao");
      await page.getByText(/A conta gratuita dispensa cartão/).waitFor();
      await field("Buscar nas perguntas").fill("xyzsintetico");
      await button("Ver todas as perguntas").click();
      await page.getByText("Perguntas frequentes").waitFor();
    }
    if (path === "planos") {
      const selected = page.getByRole("radio", { checked: true });
      const offer = page.locator(".coin-offer");
      assert.equal(await selected.getAttribute("aria-label"), "Pro");
      assert.match(await offer.innerText(), /149,99/);
      assert.equal(
        await offer.locator("a").getAttribute("href"),
        "https://atlasbr.top/planos?plano=pro",
      );
      await selected.press("ArrowLeft");
      assert.equal(await selected.getAttribute("aria-label"), "Player Digital");
      assert.match(await offer.innerText(), /49,99/);
      assert.equal(
        await offer.locator("a").getAttribute("href"),
        "https://atlasbr.top/planos?plano=player",
      );
      await selected.press("Home");
      await page.getByRole("radio", { name: "Gratuito", checked: true }).waitFor();
      await offer.getByRole("button", { name: "Começar grátis" }).click();
      await page
        .getByRole("dialog")
        .getByLabel("E-mail", { exact: true })
        .waitFor();
      await page.keyboard.press("Escape");
      await button("Comparar os três planos").click();
      const rows = page.locator("#comparison tbody tr");
      assert.equal(await rows.count(), 8);
      await page
        .getByRole("checkbox", { name: /Mostrar só diferenças/ })
        .check();
      assert.equal(await rows.count(), 6);
      await button("Fechar comparação").click();
      assert.equal(await selected.getAttribute("aria-label"), "Gratuito");
    }
  }
  await page.getByRole("link", { name: "Atlas, início" }).click();
  await page
    .locator("#minuta")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await button("Próxima etapa").click();
  await button("Ver trecho").click();
  await page
    .locator('.draft-part[data-current="true"]')
    .filter({ hasText: "DOS FATOS" })
    .waitFor();
  await button("Editar esta minuta").click();
  assert.match(
    await field("Revisão").inputValue(),
    /AÇÃO REVISIONAL DE CLÁUSULA PENAL/,
  );
  await button("Encerrar teste").click();
  await field("Selecionar anexo").setInputFiles({
    name: "texto.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Teste de anexo"),
  });
  await button("Ler no editor").click();
  await page.getByText("Teste de anexo").waitFor();
  await button("Encerrar teste").click();
  await button("Remover anexo").click();
  await button("Montar minuta").click();
  await field("Fatos").fill("Texto sintético de teste.");
  await button("Abrir no editor").click();
  assert.match(
    await field("Revisão").inputValue(),
    /Texto sintético de teste\.[\s\S]+Preencher/,
  );
  await button("Encerrar teste").click();
  await button("Escritório ou empresa").click();
  await button("Comparar versões").click();
  await field("Versão anterior").fill("Prazo de 10 dias");
  await field("Versão nova").fill("Prazo de 12 dias");
  await button("Inverter").click();
  assert.equal(
    await page
      .getByRole("textbox", { name: "Versão anterior", exact: true })
      .inputValue(),
    "Prazo de 12 dias",
  );
  await button("Inverter").click();
  await button("Comparar textos").click();
  assert.equal(await page.locator(".delta del").textContent(), "10");
  assert.equal(await page.locator(".delta ins").textContent(), "12");
  await button("Revisar versão nova").click();
  assert.equal(await field("Revisão").inputValue(), "Prazo de 12 dias");
  await button("Encerrar teste").click();
  await button("Estudo para a OAB").click();
  await page.getByRole("link", { name: "Fazer o simulado grátis" }).click();
  await button("Estudar com cartões").click();
  await field("Uma pergunta por linha").fill("Primeira | A\nSegunda | B");
  await button("Iniciar treino").click();
  await button("Mostrar resposta").click();
  await button("Rever").click();
  await button("Mostrar resposta").click();
  await button("Lembrei").click();
  await button("Repetir pendentes").click();
  await page.getByText("Cartão 1 de 1").waitFor();
  await page.getByRole("heading", { name: "Primeira" }).waitFor();
  await button("Fechar").click();
  await button("Menu").click();
  await button("Ferramentas").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Ocultar dados/ })
    .click();
  await field("Texto original").fill("Cliente Modelo, exemplo@example.org");
  await field("Nomes ou termos a ocultar").fill("Cliente Modelo");
  assert.equal(
    await page.getByRole("textbox", { name: "Prévia do texto" }).inputValue(),
    "[Termo 1], [E-mail 2]",
  );
  const masked = page.waitForEvent("download");
  await button("Baixar texto revisado").click();
  assert.equal((await masked).suggestedFilename(), "texto-revisado.txt");
  await button("Fechar").click();
  await page.getByRole("link", { name: "Atlas, início" }).click();
  await button("Escritório ou empresa").click();
  assert.equal(
    await button("Escritório ou empresa").getAttribute("aria-pressed"),
    "true",
  );
  await button("Estudo para a OAB").click();
  await page.getByRole("button", { name: /^Pesquisar documento/ }).click();
  await page.locator("dialog input[type=file]").setInputFiles({
    name: "estudos.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("outra linha\ntermoSintetico com acentuação"),
  });
  await page.getByRole("checkbox").check();
  await button("Abrir pesquisa").click();
  await page.getByRole("heading", { name: "Ficha de estudo" }).waitFor();
  await field("Pesquisar expressão").fill("termoSintetico");
  await field("Inserir modelo").selectOption({ label: "Ficha de estudo" });
  await button("Citar na revisão").first().click();
  assert.match(await field("Revisão").inputValue(), /Questões para revisar/);
  const doc = page.waitForEvent("download");
  await button("Exportar Word").click();
  const downloaded = await doc;
  assert.match(downloaded.suggestedFilename(), /\.docx$/);
  await downloaded.saveAs("test-results/atlas.docx");
  assert.deepEqual(outbound, []);

  await button("Encerrar teste").click();
  await page.getByRole("button", { name: /^Ver demonstração/ }).click();
  await button("Citar na revisão").first().click();
  assert.match(await field("Revisão").inputValue(), /Guia de pesquisa/);
  await button("Sair da demonstração").click({ trial: true });

  await button("Sair da demonstração").click();
  await button("Testar grátis").first().click();
  const login = async (name) => {
    await field("E-mail").fill("test@example.org");
    await field("Senha").fill("apenas-teste-local");
    await page
      .getByRole("dialog")
      .getByText(name, { exact: true })
      .last()
      .click();
  };
  await login("Criar conta");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await button("Abrir menu").waitFor();
  await button("Usar modo escuro").click();
  await button("Usar modo claro").click();
  await field("Pergunte ao Atlas").fill("Pergunta para teste");
  await button("Enviar pergunta").click();
  await page.getByText(/A IA ainda não está conectada/).waitFor();
  await button("Salvar rascunho").click();
  await page.getByText(/Rascunho salvo/).waitFor();
  await button("Abrir menu").click();
  await button("Projetos").click();
  await button("Criar projeto").click();
  await field("Nome do projeto").fill("Projeto de teste");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Criar projeto" })
    .click();
  const payload = page.waitForRequest(
    (r) =>
      r.method() === "POST" &&
      r.url().endsWith("/api") &&
      r.postDataJSON().action === "upload",
  );
  await button("Adicionar documento").click();
  await field("Título").fill("Nome sintético");
  await field("Texto extraído ou colado").fill(
    "Nome sintético, teste@example.org",
  );
  await button("Ocultar dados").click();
  await field("Nomes ou termos a ocultar").fill("Nome sintético");
  await button("Usar texto revisado").click();
  await page.getByRole("checkbox").check();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Adicionar documento" })
    .click();
  const sent = (await payload).postDataJSON();
  assert.equal(sent.body, "[Termo 1], [E-mail 2]");
  assert.equal(sent.title, "Documento revisado");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await button("Adicionar documento").click();
  const pdf = await browser.newPage();
  await pdf.setContent("<p>Material de teste. Prazo de trinta dias.</p>");
  const buffer = await pdf.pdf();
  await pdf.close();
  await page
    .locator("dialog input[type=file]")
    .setInputFiles({ name: "teste.pdf", mimeType: "application/pdf", buffer });
  await page.getByRole("checkbox").check();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Adicionar documento" })
    .click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await field("Pesquisar expressão").fill("prazo");
  await page.getByRole("button", { name: /teste\.pdf/ }).waitFor();
  await button("Citar na revisão").first().click();
  await button("Ferramentas").click();
  await page.getByRole("button", { name: /^Montar minuta/ }).click();
  await field("Fatos").fill("Anotação do projeto");
  await button("Adicionar à revisão").click();
  assert.match(
    await field("Revisão").inputValue(),
    /trinta dias[\s\S]+Anotação do projeto/,
  );
  await button("Salvar").click();
  await button("Salvo").waitFor();
  await button("Sair").click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await button("Entrar").click();
  await login("Entrar");
  await button("Menu da conta").click();
  await page.getByRole("menuitem", { name: "Perfil", exact: true }).click();
  await field("Nome de exibição").fill("Conta de teste");
  await button("Violeta").click();
  const accountTab = (name) => page.getByRole("tab", { name, exact: true });
  await accountTab("Personalização").click();
  await button("Tema escuro").click();
  await button("Maior").click();
  await accountTab("Configurações").click();
  await page
    .getByRole("switch", { name: "Ocultar e-mail nos painéis" })
    .click();
  await accountTab("Perfil").click();
  assert.equal(await field("Nome de exibição").inputValue(), "Conta de teste");
  assert.equal(await button("Violeta").getAttribute("aria-pressed"), "true");
  await button("Salvar perfil").click();
  await button("Menu da conta").getByText("Conta de teste").waitFor();
  assert.equal(await button("Menu da conta").locator("small").count(), 0);
  await page.locator('.desk.midnight[data-size="18"]').waitFor();
  await button("Menu da conta").click();
  await page
    .getByRole("menuitem", { name: "Configurações", exact: true })
    .click();
  await button("Restaurar preferências").click();
  await button("Restaurar").click();
  await button("Fechar").click();
  await page.locator('.desk.daylight[data-size="16"]').waitFor();
  await button("Processos").click();
  await button("Novo processo").click();
  await field("Identificação").fill("Caso de teste");
  await field("Número CNJ").fill("11111111111111111111");
  await button("Adicionar processo").click();
  await button("Novo prazo para Caso de teste").click();
  assert.notEqual(
    await page
      .getByRole("combobox", { name: "Processo vinculado" })
      .inputValue(),
    "",
  );
  await field("Compromisso").fill("Conferir material");
  await field("Data do prazo").fill("2027-05-30");
  await button("Adicionar prazo").click();
  await field("Concluir Conferir material").check();
  await page.locator('.agenda-list [data-done="true"]').waitFor();
  assert(await field("Reabrir Conferir material").isChecked());
  await button("Fechar").click();
  await page.getByRole("heading", { name: "Histórico" }).waitFor();
  await button("Pergunta para teste").click();
  assert.equal(
    await field("Pergunte ao Atlas").inputValue(),
    "Pergunta para teste",
  );
  await page.screenshot({ path: "test-results/desk.png" });
  await button("Projetos").click();
  await button("Exportar .md").waitFor();
  assert.match(await field("Revisão").inputValue(), /trinta dias/);
  const pending = page.waitForEvent("download");
  await button("Exportar .md").click();
  assert.match((await pending).suggestedFilename(), /\.md$/);
  await page.screenshot({ path: "test-results/work.png" });
  await button("Renomear projeto").click();
  await field("Nome do projeto").fill("Revisão contratual");
  await button("Salvar nome").click();
  await page.getByRole("heading", { name: "Revisão contratual" }).waitFor();
  await button("Novo projeto").click();
  await field("Nome do projeto").fill("Estudos");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Criar projeto" })
    .click();
  await page.getByRole("heading", { name: "Estudos" }).waitFor();
  await field("Revisão").fill("Título de revisão");
  await field("Revisão").press("Control+f");
  await field("Localizar na revisão").fill("revisão");
  await field("Substituir por").fill("teste");
  await button("Substituir").click();
  assert.equal(await field("Revisão").inputValue(), "Título de teste");
  await button("Fechar busca").click();
  await button("Título de seção").click();
  assert.equal(await field("Revisão").inputValue(), "## Título de teste");
  await button("Modo foco").click();
  await button("Sumário").click();
  await page.getByRole("button", { name: /Título de teste/ }).click();
  await page.getByRole("heading", { name: "Título de teste" }).waitFor();
  await button("Editar revisão").click();
  await page.keyboard.press("Control+s");
  await button("Salvo").waitFor();
  await page.keyboard.press("Escape");
  await field("Buscar projetos").fill("teste.pdf");
  await page.getByRole("button", { name: /Revisão contratual/ }).click();
  assert.match(await field("Revisão").inputValue(), /trinta dias/);
  await field("Buscar projetos").fill("estudos");
  await page.getByRole("button", { name: /Estudos/ }).click();
  assert.equal(await field("Revisão").inputValue(), "## Título de teste");
  const touch = await browser.newPage({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  touch.setDefaultTimeout(8000);
  await touch.goto(url);
  await touch.getByRole("button", { name: "Menu", exact: true }).tap();
  const bar = touch.locator(".mn-dock[data-ready]");
  await bar.waitFor();
  assert.equal(
    await touch.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
  const bead = await bar.locator(".mn-bead").boundingBox();
  const help = await bar.locator('a[href="/ajuda"]').boundingBox();
  const y = bead.y + bead.height / 2;
  const input = await touch.context().newCDPSession(touch);
  const finger = (type, x) =>
    input.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y }],
    });
  await finger("touchStart", bead.x + bead.width / 2);
  await finger("touchMove", help.x);
  await finger("touchMove", help.x + help.width / 2);
  await bar.locator("[aria-label='Ajuda']").waitFor();
  await touch.locator('.mn-dock[data-dragging][data-nearest="5"]').waitFor();
  assert.equal(touch.url(), url + "/");
  await finger("touchEnd");
  await touch.waitForURL(url + "/ajuda");
  await touch.getByRole("button", { name: "Menu", exact: true }).tap();
  await bar.locator('a[aria-current="page"][href="/ajuda"]').waitFor();
  await touch.locator(".menu-shade").tap({ position: { x: 20, y: 370 } });
  await bar.waitFor({ state: "hidden" });
  const footer = touch.getByRole("contentinfo");
  await footer.evaluate((el) =>
    el.scrollIntoView({ block: "end", behavior: "instant" }),
  );
  const footerButton = (name) =>
    footer.getByRole("button", { name, exact: true });
  await footerButton("Noite").tap();
  assert.equal(await footer.evaluate((el) => el.scrollLeft), 0);
  assert.equal(await footer.getAttribute("data-sky"), "moonlit");
  await footerButton("Para a OAB").tap();
  const practice = footer.getByRole("link", { name: "Simulado OAB grátis" });
  await practice.waitFor();
  assert.equal(await practice.getAttribute("href"), "/academy#simulado");
  await footerButton("Para a OAB").tap();
  await practice.waitFor({ state: "hidden" });
  await footer.locator("summary").tap();
  await footerButton("Apagar progresso do simulado").waitFor();
  await footer.locator("summary").tap();
  await footerButton("Criar conta grátis").tap();
  await touch.getByRole("dialog").waitFor();
  await touch.close();
  const story = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  story.setDefaultTimeout(10000);
  await story.addInitScript(() =>
    sessionStorage.setItem("atlas.intro", "seen"),
  );
  await story.goto(url);
  await story.getByRole("link", { name: "Ver conversa de exemplo" }).click();
  const demo = story.locator(".juris");
  const control = (name) => demo.getByRole("button", { name, exact: true });
  await control("Repetir exemplo").click();
  await story.waitForFunction(() => {
    const bar = document.querySelector(".juris-progress");
    if (!bar) return false;
    const scale = new DOMMatrix(getComputedStyle(bar).transform).a;
    return scale > 0 && scale < 0.9;
  });
  await demo.getByRole("link", { name: "Meu INSS" }).focus();
  await control("Repetir exemplo").waitFor();
  assert.ok(
    await demo
      .locator(".juris-word")
      .evaluateAll(
        (words) =>
          words.length > 0 &&
          words.every((w) => getComputedStyle(w).opacity === "1"),
      ),
  );
  await story.emulateMedia({ reducedMotion: "reduce" });
  await demo.locator(".juris-play").waitFor({ state: "hidden" });
  assert.ok(
    await demo
      .locator(".juris-word")
      .evaluateAll((words) =>
        words.every((w) => getComputedStyle(w).opacity === "1"),
      ),
  );
  await story.emulateMedia({ reducedMotion: "no-preference" });
  await control("Usar pergunta").click();
  assert.match(
    await story.getByLabel("Pergunte ao Atlas").inputValue(),
    /INSS/,
  );
  const chapter = (name) => story.getByRole("tab", { name, exact: true });
  await story.locator("#explorar").evaluate((el) => {
    window.scrollTo({
      top: scrollY + el.getBoundingClientRect().top + innerHeight * 0.72,
      behavior: "instant",
    });
  });
  await story
    .getByRole("tab", { name: "Ferramentas", selected: true })
    .waitFor();
  await chapter("Ferramentas").press("ArrowRight");
  await story.getByRole("link", { name: "Ver minuta ilustrativa" }).waitFor();
  await chapter("Editor").press("End");
  await story.getByRole("link", { name: "Abrir simulado" }).waitFor();
  await chapter("OAB").press("Home");
  await story.getByRole("button", { name: "Escolher documento" }).click();
  await story.getByRole("dialog", { name: "Pesquisar documento" }).waitFor();
  await story.keyboard.press("Escape");
  const guide = story.getByRole("region", {
    name: "Etapas de revisão da minuta",
  });
  await story
    .locator("#minuta")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await guide.locator("canvas").waitFor();
  const documentControl = story.locator(".writing-replay");
  await documentControl.getByText("Repetir").waitFor();
  assert.equal(
    await story
      .locator("button .lucide-pause,.cycle-switch,.mrf-pause")
      .count(),
    0,
  );
  assert.equal(
    await story
      .getByRole("button", { name: /pausar|retomar sequência/i })
      .count(),
    0,
  );
  await guide.press("Home");
  await guide.press("ArrowRight");
  const excerpt = story.locator(".draft-part[data-current=true]");
  assert.match(await excerpt.textContent(), /I\. DOS FATOS/);
  await story.getByRole("button", { name: "Próxima etapa" }).click();
  assert.match(await excerpt.textContent(), /II\. DO DIREITO/);
  await guide.press("End");
  assert.match(await excerpt.textContent(), /Lei 8\.245/);
  assert.equal(
    await story.locator(".manuscript progress").evaluate((el) => el.position),
    1,
  );
  await documentControl.click();
  await story.locator('.manuscript[data-writing="true"]').waitFor();
  await story
    .locator(".cycle-stop")
    .first()
    .and(story.locator('[aria-pressed="true"]'))
    .waitFor();
  await excerpt.filter({ hasText: /EXCELENTÍSSIMO/ }).waitFor();
  await story.close();
  const reduced = await browser.newPage({ reducedMotion: "reduce" });
  await reduced.goto(url + "/recursos");
  await reduced.locator(".dlr-flowers").waitFor();
  assert.equal(await reduced.locator(".dlr-pause").isVisible(), false);
  assert.equal(
    await reduced.locator(".dlr-root").getAttribute("data-playing"),
    "false",
  );
  await reduced.goto(url);
  await reduced.locator(".atlas-intro").waitFor({ state: "detached" });
  assert.equal(
    await reduced
      .locator(".fld-deck")
      .evaluate((el) => getComputedStyle(el).position),
    "static",
  );
  await reduced.getByRole("tab", { name: "Editor" }).click();
  await reduced.getByRole("link", { name: "Ver minuta ilustrativa" }).waitFor();
  assert.equal(
    await reduced.evaluate(() =>
      document.documentElement.hasAttribute("data-atlas-intro"),
    ),
    false,
  );
  await reduced
    .getByRole("link", { name: "Chat", exact: true })
    .first()
    .click();
  await reduced.locator(".desk").waitFor();
  assert.equal(
    await reduced.evaluate(() =>
      document.getAnimations().some((a) => a.animationName === "atlas-mark-in"),
    ),
    false,
  );
  await reduced.goto(url + "/#minuta");
  await reduced.locator(".draft-stage canvas").waitFor();
  assert.equal(await reduced.locator(".cycle-switch").isVisible(), false);
  assert.equal(
    await reduced.locator(".manuscript progress").evaluate((el) => el.position),
    1,
  );
  await reduced.getByRole("button", { name: "Próxima etapa" }).click();
  await reduced.getByText("2 de 4", { exact: false }).first().waitFor();
  await reduced.goto(url + "/planos");
  await reduced.locator(".coin-stills").waitFor();
  assert.equal(await reduced.locator(".mrf-pause").isVisible(), false);
  const checkIndicator = async () => {
    const option = await reduced
      .getByRole("radio", { checked: true })
      .boundingBox();
    const indicator = await reduced.locator(".coin-slider").boundingBox();
    assert.ok(
      Math.abs(
        option.x + option.width / 2 - indicator.x - indicator.width / 2,
      ) < 2,
      "O indicador deve estar alinhado ao plano selecionado com movimento reduzido",
    );
  };
  await checkIndicator();
  await reduced.getByRole("radio", { name: "Gratuito" }).click();
  await checkIndicator();
  await reduced.getByRole("button", { name: "Começar grátis" }).waitFor();
  assert.equal(await reduced.locator(".coin-canvas canvas").count(), 0);
  await reduced.close();
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (event.animationName === "atlas-mark-in")
        document.documentElement.dataset.markArrivals = String(
          Number(document.documentElement.dataset.markArrivals || 0) + 1,
        );
    });
    const factory = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : factory.call(this, type, ...args);
    };
  });
  await fallback.goto(url, { waitUntil: "domcontentloaded" });
  await fallback.locator(".atlas-glass span").waitFor();
  await fallback.locator(".atlas-intro").waitFor({ state: "detached" });
  await fallback
    .getByRole("link", { name: "Chat", exact: true })
    .first()
    .click();
  await fallback.waitForURL(url + "/chat");
  await fallback.waitForFunction(
    () => document.documentElement.dataset.markArrivals === "1",
  );
  await fallback.locator(".desk[data-arriving]").waitFor({ state: "detached" });
  await fallback
    .getByRole("button", { name: "Ver conversa de exemplo" })
    .click();
  await fallback.getByRole("button", { name: "Fechar exemplo" }).click();
  assert.equal(
    await fallback.evaluate(
      () => document.documentElement.dataset.markArrivals,
    ),
    "1",
  );
  assert.equal(
    await fallback.evaluate(() =>
      document.documentElement.hasAttribute("data-atlas-intro"),
    ),
    false,
  );
  await fallback.getByRole("link", { name: "Início", exact: true }).click();
  await fallback.waitForURL(url + "/");
  await fallback.locator(".hero").waitFor();
  await fallback.evaluate(
    () => delete document.documentElement.dataset.markArrivals,
  );
  await fallback
    .getByLabel("Pergunte ao Atlas")
    .fill("Rascunho durante a transição");
  await fallback.getByRole("button", { name: "Enviar pergunta" }).click();
  await fallback.waitForFunction(
    () => document.documentElement.dataset.markArrivals === "1",
  );
  await fallback.getByLabel("Pergunte ao Atlas").press("End");
  await fallback.locator(".desk[data-arriving]").waitFor({ state: "detached" });
  assert.equal(
    await fallback.getByLabel("Pergunte ao Atlas").inputValue(),
    "Rascunho durante a transição",
  );
  await fallback.goto(url + "/planos");
  await fallback.locator(".coin-stills button").first().click();
  await fallback.locator(".coin-heading").getByText("Player Digital").waitFor();
  await fallback.close();
  console.log(
    "Jornada completa em Chromium, abertura, navegação interna, movimento reduzido e alternativa sem WebGL OK",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  await rm(folder, { recursive: true, force: true });
}
