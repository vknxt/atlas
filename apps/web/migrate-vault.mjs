import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import nextEnv from "@next/env";
import Database from "better-sqlite3-multiple-ciphers";
import {
  createEnvelope,
  databasePath,
  openVault,
  setCipher,
} from "./lib/vault.mjs";

function check(db) {
  if (
    db.pragma("integrity_check", { simple: true }) !== "ok" ||
    db.pragma("foreign_key_check").length
  )
    throw Error("Falha na verificação de integridade.");
  return JSON.stringify(
    db
      .prepare(
        "SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name",
      )
      .all()
      .map(({ name }) => [
        name,
        db
          .prepare(
            'SELECT count(*) n FROM "' + name.replaceAll('"', '""') + '"',
          )
          .get().n,
      ]),
  );
}

// Run offline. Never open an encrypted file as plaintext, even after key loss.
export function migrate(file) {
  const folder = file + ".migration";
  const temp = join(folder, "snapshot.sqlite");
  const backup = file + ".backup";
  if (existsSync(file + ".kem.json")) {
    const db = openVault(file);
    try {
      check(db);
    } finally {
      db.close();
    }
    return false;
  }
  if (
    !existsSync(file) ||
    existsSync(backup) ||
    existsSync(backup + ".kem.json")
  )
    throw Error("Confira o arquivo de origem e o backup.");
  mkdirSync(folder, { mode: 0o700 });
  let source, copy, key;
  try {
    // Let the legacy SQLite driver checkpoint its own WAL and release shared memory.
    const original = new DatabaseSync(file);
    try {
      original.exec("PRAGMA busy_timeout=2000");
      if (
        original.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get().busy ||
        original.prepare("PRAGMA journal_mode=DELETE").get().journal_mode !==
          "delete"
      )
        throw Error("Pare os servidores antes de migrar.");
    } finally {
      original.close();
    }
    if (["-wal", "-shm", "-journal"].some((s) => existsSync(file + s)))
      throw Error("Há arquivos auxiliares em uso.");
    source = new Database(file, { fileMustExist: true, timeout: 2000 });
    source.pragma("locking_mode=EXCLUSIVE");
    if (source.pragma("journal_mode=DELETE", { simple: true }) !== "delete")
      throw Error("Pare os servidores antes de migrar.");
    source.exec("BEGIN EXCLUSIVE");
    if (
      !source
        .prepare(
          "SELECT name FROM sqlite_schema WHERE type='table' AND name='users'",
        )
        .get()
    )
      throw Error("Banco desconhecido.");
    const counts = check(source);
    key = createEnvelope(temp);
    writeFileSync(temp, source.serialize(), { flag: "wx", mode: 0o600 });
    copy = new Database(temp, { fileMustExist: true });
    setCipher(copy);
    if (copy.rekey(key) !== 0) throw Error("Erro na conversão.");
    copy.close();
    copy = openVault(temp);
    if (check(copy) !== counts) throw Error("Cópia divergente.");
    copy.close();
    copyFileSync(temp, backup, constants.COPYFILE_EXCL);
    copyFileSync(
      temp + ".kem.json",
      backup + ".kem.json",
      constants.COPYFILE_EXCL,
    );
    copy = openVault(backup);
    if (check(copy) !== counts) throw Error("Backup divergente.");
    copy.close();
    source.close();
    if (["-wal", "-shm", "-journal"].some((s) => existsSync(file + s)))
      throw Error("Há arquivos auxiliares em uso.");
    copyFileSync(
      temp + ".kem.json",
      file + ".kem.json",
      constants.COPYFILE_EXCL,
    );
    try {
      renameSync(temp, file);
    } catch (error) {
      rmSync(file + ".kem.json");
      throw error;
    }
    return true;
  } finally {
    if (copy?.open) copy.close();
    if (source?.open) source.close();
    key?.fill(0);
    rmSync(folder, { recursive: true, force: true });
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  nextEnv.loadEnvConfig(process.cwd());
  const file = databasePath();
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  if (!existsSync(file))
    console.log("Sem banco antigo. A criação já será criptografada.");
  else
    console.log(
      migrate(file)
        ? "Banco migrado e backup cifrado verificado."
        : "Banco cifrado verificado.",
    );
}
