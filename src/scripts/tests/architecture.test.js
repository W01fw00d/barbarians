import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

// The game rules (core/) have to work without a browser, so only browser/ and the files that start the game can use it
const SCRIPTS = resolve(import.meta.dirname, "..");
const CORE = join(SCRIPTS, "core");
const BROWSER_GLOBALS =
  /(?<![\w.$])(document|window|navigator|location|localStorage|sessionStorage|speechSynthesis|SpeechSynthesisUtterance|alert|confirm|prompt|requestAnimationFrame)\b(?!\s*:)/g;

const removeComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const findBrowserGlobals = (code) =>
  removeComments(code)
    // The content of the strings can be any text
    .replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""')
    .match(BROWSER_GLOBALS) || [];

const findImports = (code) =>
  [
    ...removeComments(code).matchAll(
      /(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g
    ),
  ].map(([, path]) => path);

const isCore = (path) => path.startsWith(CORE + sep);

const coreFiles = readdirSync(CORE, { recursive: true })
  .filter((file) => file.endsWith(".js"))
  .filter((file) => !file.split(sep).includes("tests"));

describe("Architecture", () => {
  it("there are core files to check", () => {
    expect(coreFiles).not.toEqual([]);
  });

  describe.each(coreFiles)("core file %s", (file) => {
    const path = join(CORE, file);
    const code = readFileSync(path, "utf8");

    it("only imports other core files", () => {
      const notCore = findImports(code).filter(
        (imported) => !isCore(resolve(dirname(path), imported))
      );

      expect(notCore).toEqual([]);
    });

    it("doesn't use the browser", () => {
      expect(findBrowserGlobals(code)).toEqual([]);
    });

    it("can be loaded without a DOM", async () => {
      expect(globalThis.document).toBe(undefined);
      await import(/* @vite-ignore */ path);
    });
  });

  it("the check detects the uses of the browser", () => {
    const code = `
      // document in a comment
      import Painter from "../browser/Painter.js";
      const text = "look at the window";
      document.getElementById("gold");
      window.location.href = "";
      const isSure = confirm("Sure?");
    `;

    expect(findImports(code)).toEqual(["../browser/Painter.js"]);
    expect(findBrowserGlobals(code)).toEqual(["document", "window", "confirm"]);
  });
});
