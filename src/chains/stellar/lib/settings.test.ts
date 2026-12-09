// The site's copy of the pool's key order and units, checked against the contract source in this repo.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BPS_DENOMINATOR, LEDGERS_PER_DAY } from "./network";
import { SETTING_KEYS } from "./settings";

const SRC = join(__dirname, "../../../../contracts/protection-pool/src");
const read = (file: string) => readFileSync(join(SRC, file), "utf8");

function settingKeys(): string[] {
  const body = read("settings.rs").split("pub enum SettingKey")[1].split("}")[0];
  const found = [...body.matchAll(/^\s*([A-Z]\w+)\s*=\s*(\d+),/gm)];
  found.forEach(([, , n], i) => expect(Number(n)).toBe(i));
  return found.map(([, name]) => name);
}

const constValue = (name: string) =>
  Number(new RegExp(`pub const ${name}: \\w+ = ([\\d_]+);`).exec(read("types.rs"))![1].replaceAll("_", ""));

describe("pool settings and units match the contract", () => {
  it("SettingKey order", () => expect([...SETTING_KEYS]).toEqual(settingKeys()));
  it("units", () => {
    expect(BPS_DENOMINATOR).toBe(constValue("BPS_DENOMINATOR"));
    expect(LEDGERS_PER_DAY).toBe(constValue("LEDGERS_PER_DAY"));
  });
});
