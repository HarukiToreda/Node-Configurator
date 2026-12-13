import ts from "@typescript/typescript6";
import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const resources = Object.fromEntries(
  fs
    .readdirSync(root + "/public/i18n/locales/en")
    .map((f) => [
      f.replace(".json", ""),
      JSON.parse(
        fs.readFileSync(root + "/public/i18n/locales/en/" + f, "utf8"),
      ),
    ]),
);
const look = (ns, key) => {
  let value = resources[ns];
  const parts = key.split(".");
  for (let i = 0; i < parts.length; i++) {
    if (value && Object.hasOwn(value, parts.slice(i).join(".")))
      return value[parts.slice(i).join(".")];
    value = value?.[parts[i]];
  }
  return value;
};
const exists = (ns, key) =>
  look(ns, key) !== undefined ||
  ["zero", "one", "two", "few", "many", "other"].some(
    (s) => look(ns, key + "_" + s) !== undefined,
  );
const isFn = (n) => ts.isFunctionLike(n) || ts.isSourceFile(n);
const scope = (n) => {
  for (let p = n.parent; p; p = p.parent) if (isFn(p)) return p;
};
const literal = (n) =>
  n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
    ? n.text
    : undefined;
let checked = 0,
  dynamic = 0;
const issues = [];
const walkFiles = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? walkFiles(path.join(dir, e.name))
        : /\.(tsx?|jsx?)$/.test(e.name) &&
            !/(?:test|spec|\.d)\.[^.]+$/.test(e.name)
          ? [path.join(dir, e.name)]
          : [],
    );
for (const file of walkFiles(root + "/src")) {
  const sf = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const bindings = new Map();
  const visitBindings = (n) => {
    if (
      ts.isVariableDeclaration(n) &&
      ts.isObjectBindingPattern(n.name) &&
      n.initializer &&
      ts.isCallExpression(n.initializer) &&
      n.initializer.expression.getText(sf) === "useTranslation"
    ) {
      const arg = n.initializer.arguments[0];
      const ns =
        literal(arg) ||
        (arg && ts.isArrayLiteralExpression(arg)
          ? literal(arg.elements[0])
          : "common");
      for (const b of n.name.elements)
        if ((b.propertyName?.getText(sf) || b.name.getText(sf)) === "t") {
          const sc = scope(n);
          if (!bindings.has(sc)) bindings.set(sc, new Map());
          bindings.get(sc).set(b.name.getText(sf), ns);
        }
    }
    ts.forEachChild(n, visitBindings);
  };
  visitBindings(sf);
  const visit = (n) => {
    if (
      ts.isCallExpression(n) &&
      ["t", "i18n.t", "i18next.t"].includes(n.expression.getText(sf))
    ) {
      let ns;
      for (let s = scope(n); s; s = scope(s))
        if (bindings.get(s)?.has(n.expression.getText(sf))) {
          ns = bindings.get(s).get(n.expression.getText(sf));
          break;
        }
      if (ns === undefined && n.expression.getText(sf) !== "t") ns = "common";
      if (ns !== undefined) {
        const opts = n.arguments[1];
        let objects = false;
        if (opts && ts.isObjectLiteralExpression(opts))
          for (const p of opts.properties)
            if (ts.isPropertyAssignment(p)) {
              if (p.name.getText(sf) === "ns" && literal(p.initializer))
                ns = literal(p.initializer);
              if (
                p.name.getText(sf) === "returnObjects" &&
                p.initializer.kind === ts.SyntaxKind.TrueKeyword
              )
                objects = true;
            }
        const keys = ts.isArrayLiteralExpression(n.arguments[0] || {})
          ? n.arguments[0].elements.map(literal)
          : [literal(n.arguments[0])];
        if (keys.some((k) => k === undefined)) dynamic++;
        else {
          checked++;
          let found = false;
          for (let k of keys) {
            let candidates = [ns, "common", "ui", "dialog"];
            if (k.includes(":")) {
              const parts = k.split(":");
              candidates = [parts.shift()];
              k = parts.join(":");
            }
            if (candidates.some((c) => exists(c, k))) {
              found = true;
              break;
            }
          }
          if (!found) {
            const pos = sf.getLineAndCharacterOfPosition(n.getStart(sf));
            issues.push({
              file: path.relative(root, file).replaceAll("\\", "/"),
              line: pos.line + 1,
              ns,
              keys,
              objects,
            });
          }
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
describe("production translation catalog", () => {
  it("covers every literal UI translation reference", () => {
    expect(checked).toBeGreaterThan(1800);
    expect(dynamic).toBeGreaterThan(0);
    expect(issues, JSON.stringify(issues, null, 2)).toEqual([]);
  });
});
