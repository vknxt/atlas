import { databasePath, openVault } from "../lib/vault.mjs";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import { z } from "zod";
import { Secret, TOTP } from "otpauth";

function derive(password: string, salt: string, legacy = false) {
  const options = legacy
    ? { N: 16384, r: 8, p: 1 }
    : { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, options, (err, result) =>
      err ? reject(err) : resolve(result),
    ),
  );
}
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const token = () => randomBytes(32).toString("hex");
const title = z.string().trim().min(1).max(120);
const id = z.number().int().positive();
const credentials = z.object({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(10).max(128),
});
export class Problem extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function openStore(file = ":memory:") {
  const db = openVault(file);
  const sql = (q: string) =>
    db.prepare<unknown[], Record<string, string | number | null>>(q);
  db.exec(`PRAGMA foreign_keys=ON;
 PRAGMA journal_mode=WAL;
 PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT,password TEXT);
 CREATE TABLE IF NOT EXISTS organizations(id INTEGER PRIMARY KEY,owner INTEGER UNIQUE REFERENCES users);
 CREATE TABLE IF NOT EXISTS sessions(digest TEXT PRIMARY KEY,uid INTEGER REFERENCES users,expires INTEGER);
 CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);
 CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
 CREATE TABLE IF NOT EXISTS request_window(bucket TEXT NOT NULL, seen INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS request_window_seen ON request_window(seen);
 CREATE INDEX IF NOT EXISTS request_window_bucket ON request_window(bucket,seen);
 CREATE TABLE IF NOT EXISTS second_factor(uid INTEGER PRIMARY KEY REFERENCES users ON DELETE CASCADE,secret TEXT NOT NULL,lastStep INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS enrollment(uid INTEGER PRIMARY KEY REFERENCES users ON DELETE CASCADE,session TEXT NOT NULL REFERENCES sessions(digest) ON DELETE CASCADE,secret TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS recovery(uid INTEGER NOT NULL REFERENCES second_factor ON DELETE CASCADE,digest TEXT NOT NULL,PRIMARY KEY(uid,digest));
 CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY,org INTEGER REFERENCES organizations,title TEXT,note TEXT DEFAULT '',version INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS documents(id INTEGER PRIMARY KEY,project INTEGER REFERENCES projects,title TEXT,body TEXT);
 CREATE INDEX IF NOT EXISTS projects_org ON projects(org,id);
 CREATE INDEX IF NOT EXISTS documents_project ON documents(project,id);
 CREATE TABLE IF NOT EXISTS audit(org INTEGER,action TEXT,resource INTEGER,created TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS threads(id TEXT PRIMARY KEY,org INTEGER NOT NULL REFERENCES organizations,title TEXT,mode INTEGER,messages TEXT,draft TEXT,version INTEGER,updated INTEGER);
 CREATE INDEX IF NOT EXISTS threads_org ON threads(org,updated);
 CREATE TABLE IF NOT EXISTS profiles(org INTEGER PRIMARY KEY REFERENCES organizations,name TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS agenda(id INTEGER PRIMARY KEY AUTOINCREMENT,org INTEGER NOT NULL REFERENCES organizations,title TEXT NOT NULL,due TEXT,cnj TEXT,done INTEGER NOT NULL DEFAULT 0, UNIQUE(org,cnj));
 CREATE INDEX IF NOT EXISTS agenda_org ON agenda(org,done,due);
 `);
  if (
    !sql("PRAGMA table_info(agenda)")
      .all()
      .some((c) => c.name === "caseId")
  ) {
    db.exec(
      "ALTER TABLE agenda ADD COLUMN caseId INTEGER REFERENCES agenda(id) ON DELETE SET NULL",
    );
  }
  if (
    !sql("PRAGMA table_info(profiles)")
      .all()
      .some((c) => c.name === "tone")
  ) {
    db.exec("ALTER TABLE profiles ADD COLUMN tone INTEGER NOT NULL DEFAULT 0");
  }
  if (
    !sql("PRAGMA table_info(threads)")
      .all()
      .some((c) => c.name === "pinned")
  ) {
    db.exec("ALTER TABLE threads ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0");
  }
  db.exec("PRAGMA user_version=8;");

  function principal(key: string) {
    const who = sql(
      "SELECT email,uid,organizations.id org FROM sessions JOIN users ON uid=users.id JOIN organizations ON owner=uid WHERE digest=? AND expires>?",
    ).get(hash(key), Date.now());
    if (!who) throw new Problem("Entre para continuar.", 401);
    return who;
  }
  // Shared by processes opening this encrypted database. Never persist raw
  // e-mail addresses, session IDs or secrets in the rate-limit table.
  function allowRequest(
    scope: "access" | "security" | "chat",
    subject: string,
  ) {
    const limit = { access: 8, security: 10, chat: 6 }[scope];
    const bucket = hash(scope + "\0" + subject.toLowerCase());
    return transaction(() => {
      const now = Date.now();
      sql("DELETE FROM request_window WHERE seen<=?").run(now - 60_000);
      const count = sql(
        "SELECT count(*) n FROM request_window WHERE bucket=?",
      ).get(bucket);
      if (Number(count?.n) >= limit) return false;
      if (
        Number(sql("SELECT count(*) n FROM request_window").get()?.n) >= 40960
      )
        return false;
      sql("INSERT INTO request_window(bucket,seen) VALUES(?,?)").run(
        bucket,
        now,
      );
      return true;
    });
  }
  function state(key: string, compact = false) {
    const { email, org, uid } = principal(key);
    const profile = sql("SELECT name,tone FROM profiles WHERE org=?").get(org);
    const security = securityStatus(Number(uid), key);
    const account = {
      email,
      name: profile?.name ?? "",
      tone: profile?.tone ?? 0,
      security,
    };
    if (compact) return { ...account, agenda: [], threads: [], projects: [] };
    const projects = sql(
      "SELECT id,title,note,version FROM projects WHERE org=? ORDER BY id DESC",
    )
      .all(org)
      .map((p) => ({
        ...p,
        id: Number(p.id),
        docs: [] as { id: number; title: string; body: string }[],
      }));
    const byId = new Map(projects.map((p) => [p.id, p]));
    if (projects.length)
      for (const doc of sql(
        "SELECT d.project,d.id,d.title,d.body FROM projects p JOIN documents d ON d.project=p.id WHERE p.org=? ORDER BY p.id DESC,d.id DESC",
      ).iterate(org)) {
        byId.get(Number(doc.project))?.docs.push({
          id: Number(doc.id),
          title: String(doc.title),
          body: String(doc.body),
        });
      }
    return {
      ...account,
      agenda: sql(
        "SELECT id,title,due,cnj,done,caseId FROM agenda WHERE org=? ORDER BY done,due,id DESC",
      ).all(org),
      threads: sql(
        "SELECT id,title,mode,messages,draft,version,updated,pinned FROM threads WHERE org=? ORDER BY pinned DESC,updated DESC",
      )
        .all(org)
        .map((row) => ({ ...row, messages: JSON.parse(String(row.messages)) })),
      projects,
    };
  }
  function transaction<T>(fn: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  function securityStatus(uid: number, key: string) {
    const row =
      sql(`SELECT EXISTS(SELECT 1 FROM second_factor WHERE uid=?) enabled,
       (SELECT count(*) FROM recovery WHERE uid=?) remaining,
       (SELECT count(*) FROM sessions WHERE uid=? AND digest<>? AND expires>?) others`).get(
        uid,
        uid,
        uid,
        hash(key),
        Date.now(),
      )!;
    return {
      enabled: !!row.enabled,
      remaining: Number(row.remaining),
      others: Number(row.others),
    };
  }
  function authenticator(secret: string, label = "Atlas") {
    return new TOTP({
      issuer: "Atlas",
      label,
      secret: Secret.fromBase32(secret),
      digits: 6,
      period: 30,
      algorithm: "SHA1",
    });
  }
  function verifyStep(secret: string, code: string, lastStep: number) {
    const timestamp = Date.now();
    const delta = authenticator(secret).validate({
      token: code,
      timestamp,
      window: 1,
    });
    if (delta === null)
      throw new Problem(
        "Código inválido. Confira o horário do autenticador e tente novamente.",
        403,
      );
    const step = Math.floor(timestamp / 30000) + delta;
    if (step <= lastStep)
      throw new Problem("Código já usado. Aguarde o próximo código.", 403);
    return step;
  }
  // Must run inside the same write transaction as the protected operation.
  function verifyFactor(uid: number, input: unknown) {
    const factor = sql(
      "SELECT secret,lastStep FROM second_factor WHERE uid=?",
    ).get(uid);
    if (!factor) return;
    const code =
      z
        .string()
        .max(40)
        .optional()
        .parse(input)
        ?.trim()
        .replace(/[ -]/g, "")
        .toLowerCase() || "";
    if (!code)
      throw new Problem(
        "Informe o código do autenticador ou um código de recuperação.",
        428,
      );
    if (/^[0-9a-f]{20}$/.test(code)) {
      if (
        !sql("DELETE FROM recovery WHERE uid=? AND digest=?").run(
          uid,
          hash(code),
        ).changes
      )
        throw new Problem(
          "Código de recuperação inválido ou já utilizado.",
          403,
        );
      return;
    }
    const step = verifyStep(
      String(factor.secret),
      code,
      Number(factor.lastStep),
    );
    sql("UPDATE second_factor SET lastStep=? WHERE uid=?").run(step, uid);
  }

  async function security(key: string, input: unknown) {
    const data = z
      .object({
        operation: z.enum([
          "begin",
          "confirm",
          "disable",
          "codes",
          "sessions",
          "export",
          "delete",
        ]),
        password: z.string().min(10).max(128).optional(),
        code: z.string().max(40).optional(),
        confirmation: z.string().max(16).optional(),
      })
      .parse(input);
    const { operation } = data;
    const who = principal(key);
    const uid = Number(who.uid);
    if (operation !== "confirm") {
      const record = sql("SELECT salt,password FROM users WHERE id=?").get(
        uid,
      )!;
      const stored = String(record.password);
      const legacy = !stored.startsWith("s2$");
      const check = await derive(
        data.password ?? "",
        String(record.salt),
        legacy,
      );
      const expected = Buffer.from(legacy ? stored : stored.slice(3), "hex");
      if (
        !data.password ||
        check.length !== expected.length ||
        !timingSafeEqual(check, expected)
      )
        throw new Problem("Senha incorreta.", 403);
    }
    return transaction(() => {
      // A session may have been revoked while scrypt was running.
      const { org, email } = principal(key);
      const status = securityStatus(uid, key);
      if (operation === "begin") {
        if (status.enabled)
          throw new Problem("A verificação já está ativa.", 409);
        const secret = new Secret({ size: 20 }).base32;
        sql("DELETE FROM enrollment WHERE expires<=? OR uid=?").run(
          Date.now(),
          uid,
        );
        sql("INSERT INTO enrollment VALUES(?,?,?,?)").run(
          uid,
          hash(key),
          secret,
          Date.now() + 600000,
        );
        return {
          key,
          body: {
            uri: authenticator(secret, String(email)).toString(),
            secret,
          },
        };
      }
      if (operation === "confirm") {
        const setup = sql(
          "SELECT secret FROM enrollment WHERE uid=? AND session=? AND expires>?",
        ).get(uid, hash(key), Date.now());
        if (!setup || status.enabled)
          throw new Problem("Configuração expirada. Inicie novamente.", 409);
        const step = verifyStep(
          String(setup.secret),
          data.code?.trim() ?? "",
          -1,
        );
        sql("INSERT INTO second_factor VALUES(?,?,?)").run(
          uid,
          setup.secret,
          step,
        );
        sql("DELETE FROM enrollment WHERE uid=?").run(uid);
      } else {
        verifyFactor(uid, data.code);
      }
      if (operation === "delete") {
        if (data.confirmation !== "EXCLUIR")
          throw new Problem("Digite EXCLUIR para confirmar.");
        sql(
          "DELETE FROM documents WHERE project IN (SELECT id FROM projects WHERE org=?)",
        ).run(org);
        for (const table of [
          "threads",
          "agenda",
          "profiles",
          "projects",
          "audit",
        ])
          sql("DELETE FROM " + table + " WHERE org=?").run(org);
        sql("DELETE FROM sessions WHERE uid=?").run(uid);
        sql("DELETE FROM organizations WHERE owner=?").run(uid);
        sql("DELETE FROM users WHERE id=?").run(uid);
        return { key: "", body: { deleted: true } };
      }
      if (operation === "export") {
        return {
          key,
          body: {
            account: state(key),
            activity: sql(
              "SELECT action,resource,created FROM audit WHERE org=? ORDER BY created",
            ).all(org),
          },
        };
      }
      if ((operation === "codes" || operation === "disable") && !status.enabled)
        throw new Problem("Ative a verificação primeiro.", 409);
      if (operation === "disable")
        sql("DELETE FROM second_factor WHERE uid=?").run(uid);
      let codes: string[] | undefined;
      if (operation === "confirm" || operation === "codes") {
        sql("DELETE FROM recovery WHERE uid=?").run(uid);
        codes = Array.from({ length: 8 }, () => {
          const code = randomBytes(10).toString("hex");
          sql("INSERT INTO recovery VALUES(?,?)").run(uid, hash(code));
          return code.match(/.{5}/g)!.join("-").toUpperCase();
        });
      }
      // Rotate the current cookie without extending its original lifetime.
      const next = token();
      const expiry = sql("SELECT expires FROM sessions WHERE digest=?").get(
        hash(key),
      )!.expires;
      sql("DELETE FROM sessions WHERE uid=?").run(uid);
      sql("INSERT INTO sessions VALUES(?,?,?)").run(hash(next), uid, expiry);
      sql("INSERT INTO audit(org,action) VALUES(?,?)").run(
        org,
        "security." + operation,
      );
      return {
        key: next,
        body: { codes, security: securityStatus(uid, next) },
      };
    });
  }

  async function act(key: string, input: unknown) {
    const data = z.record(z.string(), z.unknown()).parse(input);
    const action = z.string().parse(data.action);
    if (action === "logout") {
      sql("DELETE FROM sessions WHERE digest=?").run(hash(key));
      return "";
    }
    if (action === "register" || action === "login") {
      const { email, password } = credentials.parse(data);
      if (action === "register") {
        if (Array.from(password).length < 15)
          throw new Problem("Escolha uma senha de pelo menos 15 caracteres.");
        const plain = password.trim().toLowerCase();
        if (
          plain === email ||
          plain === email.split("@")[0] ||
          new Set(plain).size < 2 ||
          /^(?:1234567890?|senha|password|qwerty|atlas)+$/.test(plain)
        )
          throw new Problem(
            "Escolha uma senha menos previsível. Experimente uma frase exclusiva.",
          );
      }
      const user = sql("SELECT * FROM users WHERE email=?").get(email);
      const salt = String(user?.salt ?? token());
      const stored = String(user?.password ?? "");
      const legacy = !!user && !stored.startsWith("s2$");
      const derived = await derive(password, salt, legacy);
      const expected = Buffer.from(legacy ? stored : stored.slice(3), "hex");
      if (
        action === "login" &&
        (!user ||
          expected.length !== derived.length ||
          !timingSafeEqual(derived, expected))
      )
        throw new Problem("E-mail ou senha incorretos.", 401);
      const encoded =
        "s2$" +
        (legacy ? await derive(password, salt) : derived).toString("hex");
      const previous = hash(key);
      key = token();
      transaction(() => {
        let uid: number | bigint | null = user ? Number(user.id) : null;
        if (action === "register") {
          if (sql("SELECT id FROM users WHERE email=?").get(email))
            throw new Problem("Este e-mail já tem uma conta.", 409);
          uid = sql("INSERT INTO users(email,salt,password) VALUES(?,?,?)").run(
            email,
            salt,
            encoded,
          ).lastInsertRowid;
          sql("INSERT INTO organizations(owner) VALUES(?)").run(uid);
        }
        if (action === "login") {
          if (
            !sql(
              "SELECT 1 FROM users WHERE id=? AND salt=? AND password=?",
            ).get(uid, salt, stored)
          )
            throw new Problem("Entre novamente.", 401);
          verifyFactor(Number(uid), data.code);
        }
        if (legacy)
          sql("UPDATE users SET password=? WHERE id=?").run(encoded, uid);
        sql("DELETE FROM sessions WHERE expires<=? OR digest=?").run(
          Date.now(),
          previous,
        );
        sql("INSERT INTO sessions VALUES(?,?,?)").run(
          hash(key),
          uid,
          Date.now() + 86400000,
        );
      });
      return key;
    }
    transaction(() => {
      const { org } = principal(key);
      let resource;
      if (action === "profile") {
        resource = org;
        sql(
          "INSERT INTO profiles(org,name,tone) VALUES(?,?,?) ON CONFLICT(org) DO UPDATE SET name=excluded.name,tone=excluded.tone",
        ).run(
          org,
          z.string().trim().min(1).max(60).parse(data.name),
          z.number().int().min(0).max(4).default(0).parse(data.tone),
        );
      } else if (action === "deadline" || action === "case") {
        const editing = data.id == null ? null : id.parse(data.id);
        if (
          !editing &&
          Number(
            sql("SELECT count(*) n FROM agenda WHERE org=?").get(org)?.n,
          ) >= 500
        )
          throw new Problem("Limite de 500 registros na agenda.");
        const due = action === "deadline" ? z.iso.date().parse(data.due) : null;
        const cnj =
          action === "case"
            ? z
                .string()
                .regex(/^\d{20}$/)
                .parse(data.cnj)
            : null;
        if (
          cnj &&
          sql("SELECT id FROM agenda WHERE org=? AND cnj=? AND id<>?").get(
            org,
            cnj,
            editing ?? 0,
          )
        )
          throw new Problem("Este número já está na lista.", 409);
        const linked =
          due && data.caseId != null ? id.parse(data.caseId) : null;
        if (
          linked &&
          !sql(
            "SELECT id FROM agenda WHERE id=? AND org=? AND cnj IS NOT NULL",
          ).get(linked, org)
        )
          throw new Problem("Processo não encontrado.", 404);
        const label = title.parse(data.title);
        if (editing) {
          resource = editing;
          if (
            !sql(
              "UPDATE agenda SET title=?,due=?,cnj=?,caseId=? WHERE org=? AND id=? AND (due IS NULL)=?",
            ).run(label, due, cnj, linked, org, editing, Number(!due)).changes
          )
            throw new Problem("Registro não encontrado.", 404);
        } else {
          resource = sql(
            "INSERT INTO agenda(org,title,due,cnj,caseId) VALUES(?,?,?,?,?)",
          ).run(org, label, due, cnj, linked).lastInsertRowid;
        }
      } else if (action === "removeEntry" || action === "finishEntry") {
        resource = id.parse(data.id);
        const result =
          action === "removeEntry"
            ? sql("DELETE FROM agenda WHERE org=? AND id=?").run(org, resource)
            : sql("UPDATE agenda SET done=? WHERE org=? AND id=?").run(
                Number(z.boolean().parse(data.done)),
                org,
                resource,
              );
        if (!result.changes) throw new Problem("Registro não encontrado.", 404);
      } else if (action === "pinThread") {
        const tid = z.uuid().parse(data.id);
        const result = sql(
          "UPDATE threads SET pinned=? WHERE org=? AND id=?",
        ).run(Number(z.boolean().parse(data.pinned)), org, tid);
        if (!result.changes) throw new Problem("Conversa não encontrada.", 404);
        resource = tid;
      } else if (action === "thread" || action === "removeThread") {
        const tid = z.uuid().parse(data.id);
        const old = sql("SELECT version FROM threads WHERE id=? AND org=?").get(
          tid,
          org,
        );
        if (action === "removeThread") {
          if (!old) throw new Problem("Conversa não encontrada.", 404);
          sql("DELETE FROM threads WHERE org=? AND id=?").run(org, tid);
        } else {
          const mode = z.number().int().min(0).max(2).parse(data.mode);
          const draft = z.string().max(6000).parse(data.draft);
          const messages = z
            .array(
              z.object({
                role: z.enum(["user", "assistant"]),
                content: z.string().max(16000),
                file: z.string().max(160).optional(),
                context: z.string().max(6500).optional(),
              }),
            )
            .max(80)
            .parse(data.messages);
          const content = JSON.stringify(messages);
          if (
            Number(old?.version ?? 0) !== data.version ||
            (!old && sql("SELECT id FROM threads WHERE id=?").get(tid))
          )
            throw new Problem("Conversa alterada. Recarregue a página.", 409);
          const used = sql(
            "SELECT count(*) n,coalesce(sum(length(messages)+length(draft)),0) used FROM threads WHERE org=? AND id<>?",
          ).get(org, tid);
          if (
            Number(used?.n) >= 60 ||
            Number(used?.used) + content.length + draft.length > 2000000
          )
            throw new Problem(
              "Limite do histórico atingido. Remova uma conversa.",
            );
          const heading = title.parse(data.title);
          if (old)
            sql(
              "UPDATE threads SET title=?,mode=?,messages=?,draft=?,version=version+1,updated=? WHERE org=? AND id=?",
            ).run(heading, mode, content, draft, Date.now(), org, tid);
          else
            sql(
              "INSERT INTO threads(id,org,title,mode,messages,draft,version,updated) VALUES(?,?,?,?,?,?,1,?)",
            ).run(tid, org, heading, mode, content, draft, Date.now());
        }
        resource = tid;
      } else if (action === "create") {
        if (
          Number(
            sql("SELECT count(*) n FROM projects WHERE org=?").get(org)?.n,
          ) >= 50
        )
          throw new Problem("Limite de 50 projetos.");
        const initialNote = z.string().max(100000).default("").parse(data.note);
        if (initialNote && data.authorized !== true)
          throw new Problem("Confirme o salvamento da revisão.");
        resource = sql(
          "INSERT INTO projects(org,title,note) VALUES(?,?,?)",
        ).run(org, title.parse(data.title), initialNote).lastInsertRowid;
      } else {
        const project = id.parse(data.project);
        if (
          !sql("SELECT id FROM projects WHERE org=? AND id=?").get(org, project)
        )
          throw new Problem("Projeto não encontrado.", 404);
        resource = project;
        if (action === "rename") {
          const renamed = sql(
            "UPDATE projects SET title=? WHERE id=? AND org=? AND title=?",
          ).run(
            title.parse(data.title),
            project,
            org,
            title.parse(data.previous),
          );
          if (!renamed.changes)
            throw new Problem(
              "O nome mudou em outra aba. Recarregue os projetos.",
              409,
            );
        } else if (action === "upload") {
          if (data.authorized !== true)
            throw new Problem("Confirme a autorização do documento.");
          const body = z
            .string()
            .max(500000)
            .refine((v) => !!v.trim())
            .parse(data.body);
          if (body.includes("\u0000"))
            throw new Problem("Use um documento de texto.");
          const used = sql(
            "SELECT count(*) total, coalesce(sum(length(body)),0) n FROM documents d JOIN projects p ON p.id=d.project WHERE org=?",
          ).get(org);
          if (Number(used?.total) >= 500)
            throw new Problem("Limite de 500 documentos por conta.");
          if (Number(used?.n) + body.length > 3000000)
            throw new Problem(
              "Limite local de 3 milhões de caracteres atingido.",
            );
          resource = sql(
            "INSERT INTO documents(project,title,body) VALUES(?,?,?)",
          ).run(project, title.parse(data.title), body).lastInsertRowid;
        } else if (action === "save") {
          if (
            !sql(
              "UPDATE projects SET note=?,version=version+1 WHERE id=? AND version=?",
            ).run(
              z.string().max(100000).parse(data.note),
              project,
              z.number().int().parse(data.version),
            ).changes
          )
            throw new Problem(
              "Outra aba alterou a revisão. Exporte sua cópia antes de recarregar.",
              409,
            );
        } else throw new Problem("Ação desconhecida.");
      }
      sql("INSERT INTO audit(org,action,resource) VALUES(?,?,?)").run(
        org,
        action,
        resource,
      );
    });
    return key;
  }
  return {
    act,
    state,
    principal,
    security,
    allowRequest,
    close: () => db.close(),
  };
}
let local: ReturnType<typeof openStore> | undefined;
export function storage() {
  if (local) return local;
  const file = databasePath();
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  return (local = openStore(file));
}
