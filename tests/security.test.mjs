import { test } from "node:test";
import assert from "node:assert/strict";
import { URI } from "otpauth";
import { openStore } from "../apps/web/app/store.ts";

test("Segundo fator, recuperação, revogação, exportação e exclusão por conta", async (t) => {
  const db = openStore();
  t.after(() => db.close());
  const credentials = {
    email: "seguranca@example.org",
    password: "exclusiva-sintetica",
  };
  const login = (code) => db.act("", { ...credentials, action: "login", code });
  const a = await db.act("", { ...credentials, action: "register" });
  const b = await db.act("", {
    ...credentials,
    email: "outra@example.org",
    action: "register",
  });
  const session = await login();
  const password = credentials.password;
  const secure = (key, operation, extra = {}) =>
    db.security(key, { password, operation, ...extra });
  await db.act(a, { action: "create", title: "Projeto particular" });
  await db.act(a, {
    action: "upload",
    project: 1,
    title: "Contrato",
    body: "Conteúdo privado",
    authorized: true,
  });
  await db.act(b, { action: "create", title: "Outro titular" });
  assert.deepEqual(db.state(a, true).projects, []);
  assert.equal(db.state(a).projects[0].docs.length, 1);
  await assert.rejects(secure(a, "begin", { password: "senha-incorreta" }), {
    status: 403,
  });
  const { body: setup } = await secure(a, "begin");
  const code = URI.parse(setup.uri).generate();
  await assert.rejects(secure(b, "confirm", { code }), { status: 409 });
  await assert.rejects(secure(session, "confirm", { code }), { status: 409 });
  await assert.rejects(secure(a, "confirm", { code: "x" }), { status: 403 });
  const { key, body } = await secure(a, "confirm", { code });
  assert.equal(body.codes.length, 8);
  assert.throws(() => db.state(a), { status: 401 });
  assert.throws(() => db.state(session), { status: 401 });
  await assert.rejects(login(), { status: 428 });
  await assert.rejects(login(code), { status: 403 });
  await assert.rejects(login("abc"), { status: 403 });
  const recovered = await login(body.codes[0]);
  await assert.rejects(login(body.codes[0]), { status: 403 });
  assert.equal(db.state(key).security.remaining, 7);
  await assert.rejects(secure(recovered, "export"), { status: 428 });
  const exported = (await secure(key, "export", { code: body.codes[1] })).body;
  assert.equal(exported.account.projects[0].docs[0].body, "Conteúdo privado");
  for (const value of [
    "Outro titular",
    credentials.password,
    setup.secret,
    body.codes[2],
    "s2$",
  ])
    assert.ok(!JSON.stringify(exported).includes(value));
  const next = await secure(key, "codes", { code: body.codes[2] });
  assert.throws(() => db.state(recovered), { status: 401 });
  await assert.rejects(login(body.codes[3]), { status: 403 });
  const disabled = await secure(next.key, "disable", {
    code: next.body.codes[0],
  });
  assert.equal(disabled.body.security.enabled, false);
  const current = await login();
  const revoked = await secure(current, "sessions");
  assert.throws(() => db.state(disabled.key), { status: 401 });
  await assert.rejects(secure(revoked.key, "delete"), { status: 400 });
  await assert.rejects(
    secure(revoked.key, "delete", {
      password: "senha-errada",
      confirmation: "EXCLUIR",
    }),
    { status: 403 },
  );
  const removed = await secure(revoked.key, "delete", {
    confirmation: "EXCLUIR",
  });
  assert.equal(removed.key, "");
  assert.throws(() => db.state(revoked.key), { status: 401 });
  await assert.rejects(login(), { status: 401 });
  assert.equal(db.state(b).projects[0].title, "Outro titular");
  const fresh = await db.act("", { ...credentials, action: "register" });
  assert.deepEqual(db.state(fresh).projects, []);
});
