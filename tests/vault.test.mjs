import { test } from "node:test";
import assert from "node:assert/strict";
import { scryptSync } from "node:crypto";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  copyFileSync,
  renameSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import Database from "better-sqlite3-multiple-ciphers";
import { openStore } from "../apps/web/app/store.ts";
import { openVault } from "../apps/web/lib/vault.mjs";
import { migrate } from "../apps/web/migrate-vault.mjs";

function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(), "atlas-vault-"));
  process.env.ATLAS_KEY_DIR = join(folder, "keys");
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return join(folder, "data.sqlite");
}
const email = "private@example.org",
  password = "senha-sintetica";
test("limites compartilhados entre conexões, com reinício e expiração", (t) => {
  const file = fixture(t);
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const first = openStore(file);
  const other = openStore(file);
  try {
    for (let n = 0; n < 8; n++) {
      assert.equal((n % 2 ? first : other).allowRequest("access", email), true);
    }
    assert.equal(first.allowRequest("access", email.toUpperCase()), false);
    assert.equal(other.allowRequest("access", "outra@example.org"), true);
  } finally {
    first.close();
    other.close();
  }
  const current = openStore(file);
  try {
    assert.equal(current.allowRequest("access", email), false);
    now += 60_000;
    assert.equal(current.allowRequest("access", email), true);
  } finally {
    current.close();
  }
});
test("protege arquivo e WAL, reabre com a chave e recusa perdas ou adulteração", async (t) => {
  const file = fixture(t);
  const db = openStore(file);
  const key = await db.act("", { action: "register", email, password });
  await db.act(key, { action: "create", title: "Confidencial-Teste" });
  assert.ok(!readFileSync(file + "-wal").includes(email));
  db.close();
  assert.ok(!readFileSync(file).includes("Confidencial-Teste"));
  const plain = new Database(file, { readonly: true });
  try {
    assert.throws(() => plain.prepare("SELECT * FROM users").all());
  } finally {
    plain.close();
  }
  const current = openStore(file);
  assert.equal(current.state(key).projects[0].title, "Confidencial-Teste");
  const session = await current.act(key, { action: "login", email, password });
  assert.throws(() => current.state(key), { status: 401 });
  assert.equal(current.state(session).email, email);
  current.close();
  const side = file + ".kem.json",
    env = JSON.parse(readFileSync(side));
  const secret = join(process.env.ATLAS_KEY_DIR, env.id + ".der");
  renameSync(secret, secret + ".moved");
  assert.throws(() => openStore(file));
  renameSync(secret + ".moved", secret);
  const kem = Buffer.from(env.kem, "base64");
  kem[0] ^= 1;
  writeFileSync(side, JSON.stringify({ ...env, kem: kem.toString("base64") }));
  assert.throws(() => openStore(file));
  rmSync(side);
  assert.throws(() => openStore(file));
});
test("migração offline inclui WAL, preserva login, atualiza scrypt e permite restaurar backup", async (t) => {
  const password = "antiga-teste";
  const file = fixture(t);
  const db = new Database(file);
  db.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT,password TEXT);CREATE TABLE organizations(id INTEGER PRIMARY KEY,owner INTEGER UNIQUE REFERENCES users);",
  );
  db.prepare("INSERT INTO users VALUES(1,?,?,?)").run(
    email,
    "old",
    scryptSync(password, "old", 64).toString("hex"),
  );
  db.exec("INSERT INTO organizations VALUES(1,1)");
  const snapshot = file + ".source";
  copyFileSync(file, snapshot);
  copyFileSync(file + "-wal", snapshot + "-wal");
  db.close();
  assert.throws(() => openStore(snapshot));
  assert.equal(migrate(snapshot), true);
  assert.equal(migrate(snapshot), false);
  for (const src of [snapshot, snapshot + ".backup"]) {
    assert.ok(!readFileSync(src).includes(email));
    const s = openStore(src);
    try {
      await assert.rejects(
        s.act("", { action: "login", email, password: password + "X" }),
        { status: 401 },
      );
      const key = await s.act("", { action: "login", email, password });
      assert.equal(s.state(key).email, email);
    } finally {
      s.close();
    }
    const vault = openVault(src);
    assert.ok(
      vault
        .prepare("SELECT password FROM users")
        .get()
        .password.startsWith("s2$"),
    );
    vault.close();
  }
});
