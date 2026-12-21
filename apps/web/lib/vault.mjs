import {
  createPrivateKey,
  decapsulate,
  encapsulate,
  generateKeyPairSync,
  hkdfSync,
  randomUUID,
} from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3-multiple-ciphers";

const format = "atlas-sqlite-ml-kem-768-v1";
const exclusive = { flag: "wx", mode: 0o600 };
export function databasePath() {
  return (
    process.env.ATLAS_DB ||
    process.env.ASTRA_DB ||
    (existsSync(".data/astra.sqlite")
      ? ".data/astra.sqlite"
      : ".data/atlas.sqlite")
  );
}
function derive(secret) {
  try {
    return Buffer.from(hkdfSync("sha256", secret, Buffer.alloc(0), format, 32));
  } finally {
    secret.fill(0);
  }
}
function keyDirectory() {
  return process.env.ATLAS_KEY_DIR || join(homedir(), ".atlas", "keys");
}
export function createEnvelope(file) {
  const dir = keyDirectory();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const id = randomUUID();
  const { privateKey, publicKey } = generateKeyPairSync("ml-kem-768");
  const { sharedKey, ciphertext } = encapsulate(publicKey);
  const pkcs8 = privateKey.export({ format: "der", type: "pkcs8" });
  try {
    writeFileSync(join(dir, id + ".der"), pkcs8, exclusive);
    writeFileSync(
      file + ".kem.json",
      JSON.stringify({ format, id, kem: ciphertext.toString("base64") }),
      exclusive,
    );
    return derive(sharedKey);
  } finally {
    pkcs8.fill(0);
    sharedKey.fill(0);
  }
}
function unlock(file) {
  const {
    format: version,
    id,
    kem,
  } = JSON.parse(readFileSync(file + ".kem.json", "utf8"));
  if (
    version !== format ||
    typeof id !== "string" ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
    typeof kem !== "string" ||
    kem.length !== 1452
  )
    throw Error("Metadados inválidos.");
  const ciphertext = Buffer.from(kem, "base64");
  if (ciphertext.length !== 1088 || ciphertext.toString("base64") !== kem)
    throw Error("Encapsulamento inválido.");
  const der = readFileSync(join(keyDirectory(), id + ".der"));
  try {
    const key = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
    if (key.asymmetricKeyType !== "ml-kem-768")
      throw Error("Chave incompatível.");
    return derive(decapsulate(key, ciphertext));
  } finally {
    der.fill(0);
  }
}
export function setCipher(db) {
  db.pragma("cipher='chacha20'");
  if (db.pragma("cipher", { simple: true }) !== "chacha20")
    throw Error("Cifra indisponível.");
}
export function openVault(file) {
  if (file === ":memory:") return new Database(file);
  const existing = existsSync(file);
  if (
    existing !== existsSync(file + ".kem.json") ||
    (existing && !statSync(file).size)
  )
    throw Error(
      "Banco incompleto ou antigo. Verifique o backup e a migração offline.",
    );
  const key = existing ? unlock(file) : createEnvelope(file);
  let db;
  try {
    db = new Database(file, { fileMustExist: existing });
    setCipher(db);
    if (db.key(key) !== 0) throw Error("Erro ao aplicar a chave.");
    db.exec(
      "PRAGMA temp_store=MEMORY; PRAGMA trusted_schema=OFF; PRAGMA secure_delete=ON; SELECT count(*) FROM sqlite_schema;",
    );
    if (!existing) db.exec("PRAGMA user_version=0;");
    return db;
  } catch (error) {
    db?.close();
    throw error;
  } finally {
    key.fill(0);
  }
}
