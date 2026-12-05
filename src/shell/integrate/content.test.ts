import { describe, expect, it } from "vitest";
import { APP_TYPES, FLOW, OPTIONS, SECTIONS, SPECS, STATUS, STEPS } from "./content";

describe("integrate page content", () => {
  it("gives every app type the four steps, in order", () => {
    for (const t of APP_TYPES) expect(t.steps.map((s) => s.name)).toEqual([...STEPS]);
  });
  it("labels every step and technical item with a known status", () => {
    const statuses = [...APP_TYPES.flatMap((t) => t.steps), ...FLOW, ...OPTIONS, ...SPECS].map((x) => x.status);
    for (const s of statuses) expect(Object.keys(STATUS)).toContain(s);
  });
  it("keeps app type ids and section ids unique", () => {
    const ids = APP_TYPES.map((t) => t.id);
    const sections = SECTIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(sections).size).toBe(sections.length);
  });
  it("covers the four steps in the technical flow, in order", () => {
    expect(FLOW.slice(0, STEPS.length).map((f) => f.name)).toEqual([...STEPS]);
  });
  it("never shows a missing rule value", () => {
    const text = [
      ...APP_TYPES.flatMap((t) => t.steps.map((s) => s.d)),
      ...FLOW.flatMap((f) => [f.code, ...f.notes]),
      ...SPECS.map((x) => x.v),
    ].join(" ");
    expect(text).not.toMatch(/undefined|null/);
  });
});
