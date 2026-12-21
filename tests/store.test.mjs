import { test } from "node:test";
import assert from "node:assert/strict";
import { openStore } from "../apps/web/app/store.ts";
test("isolamento entre organizações, versões e sessão", async (t) => {
  const s = openStore();
  t.after(() => s.close());
  const register = (email) =>
    s.act("", { action: "register", email, password: "senha-sintetica" });
  const a = await register("a@example.org"),
    b = await register("b@example.org");
  await s.act(a, { action: "create", title: "A" });
  const upload = {
    action: "upload",
    project: 1,
    title: "teste",
    body: "Texto sintético",
    authorized: true,
  };
  const save = { action: "save", project: 1, version: 0, note: "nota" };
  await assert.rejects(s.act(a, { ...upload, authorized: false }));
  await s.act(a, upload);
  await s.act(a, save);
  assert.deepEqual(s.state(b).projects, []);
  for (const op of [upload, save])
    await assert.rejects(s.act(b, op), { status: 404 });
  await assert.rejects(s.act(a, save), { status: 409 });
  const rename = {
    action: "rename",
    project: 1,
    previous: "A",
    title: "Revisão",
  };
  await assert.rejects(s.act(b, rename), { status: 404 });
  await s.act(a, rename);
  await assert.rejects(s.act(a, rename), { status: 409 });
  assert.equal(s.state(a).projects[0].title, "Revisão");
  assert.equal(s.state(a).projects[0].note, "nota");
  assert.equal(s.state(a).projects[0].docs[0].body, upload.body);
  await s.act(a, { action: "logout" });
  assert.throws(() => s.state(a), { status: 401 });
});
test("a cópia de uma revisão em projeto exige confirmação e não inclui anexos", async (t) => {
  const s = openStore();
  t.after(() => s.close());
  const key = await s.act("", {
    action: "register",
    email: "projetos@example.org",
    password: "cadastro-sintetico",
  });
  const draft = {
    action: "create",
    title: "Revisão de teste",
    note: "Exemplo de revisão",
    docs: [{ title: "somente local" }],
  };
  await assert.rejects(s.act(key, draft));
  assert.equal(s.state(key).projects.length, 0);
  await s.act(key, { ...draft, authorized: true });
  const [project] = s.state(key).projects;
  assert.deepEqual(project.docs, []);
  assert.equal(project.note, draft.note);
});

test("perfil e agenda isolados por conta, ordenação e validação", async (t) => {
  const s = openStore();
  t.after(() => s.close());
  const register = (email) =>
    s.act("", { action: "register", email, password: "senha-sintetica" });
  const a = await register("casos@example.org"),
    b = await register("outro@example.org");
  await s.act(a, { action: "profile", name: "Teste", tone: 2 });
  assert.equal(s.state(a).tone, 2);
  assert.equal(s.state(b).tone, 0);
  await assert.rejects(
    s.act(a, { action: "profile", name: "Outro nome", tone: 8 }),
  );
  assert.equal(s.state(a).tone, 2);
  await s.act(a, { action: "deadline", title: "Enviar", due: "2027-04-05" });
  await s.act(a, { action: "deadline", title: "Revisar", due: "2027-04-01" });
  const entry = { action: "case", title: "Exemplo", cnj: "1".repeat(20) };
  await s.act(a, entry);
  await assert.rejects(s.act(a, entry));
  await assert.rejects(s.act(a, { ...entry, cnj: "123" }));
  await assert.rejects(
    s.act(a, { action: "deadline", title: "Inválido", due: "2027-02-29" }),
  );
  assert.equal(s.state(a).name, "Teste");
  assert.equal(s.state(b).name, "");
  assert.deepEqual(s.state(b).agenda, []);
  assert.deepEqual(
    s.state(a).agenda.map((r) => r.title),
    ["Exemplo", "Revisar", "Enviar"],
  );
  const id = s.state(a).agenda[1].id;
  for (const action of ["finishEntry", "removeEntry"])
    await assert.rejects(s.act(b, { action, id, done: true }));
  await s.act(a, { action: "finishEntry", id, done: true });
  assert.equal(s.state(a).agenda.at(-1).done, 1);
  await s.act(a, { action: "removeEntry", id });
  assert.equal(s.state(a).agenda.length, 2);
});

test("prazos ligados só a processos da mesma conta, sem perder datas ao excluir", async (t) => {
  const db = openStore();
  t.after(() => db.close());
  const register = (email) =>
    db.act("", { action: "register", email, password: "senha-sintetica" });
  const a = await register("agenda-a@example.org"),
    b = await register("agenda-b@example.org");
  const record = { action: "case", title: "Referência", cnj: "1".repeat(20) };
  await db.act(a, record);
  const caseId = db.state(a).agenda[0].id;
  const item = {
    action: "deadline",
    title: "Conferir",
    due: "2027-02-14",
    caseId,
  };
  await assert.rejects(db.act(b, item));
  await db.act(a, item);
  const id = db.state(a).agenda[1].id;
  await assert.rejects(db.act(a, { ...record, id, cnj: "2".repeat(20) }));
  await assert.rejects(db.act(a, { ...item, caseId: id }));
  await assert.rejects(db.act(b, { ...item, id, caseId: null }));
  await db.act(a, { ...item, id, due: "2027-02-15" });
  await db.act(a, { ...record, id: caseId, title: "Novo nome" });
  assert.equal(db.state(a).agenda[1].caseId, caseId);
  await db.act(a, { action: "removeEntry", id: caseId });
  const [remaining] = db.state(a).agenda;
  assert.equal(remaining.caseId, null);
  assert.equal(remaining.due, "2027-02-15");
});
