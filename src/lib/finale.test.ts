import { describe, expect, it } from "vitest";
import { addDays, isPeriodDone, periodNumber, periodSummary, startNewPeriod, type AppState } from "./challenge";
import { dailyMotivation } from "./motivation";
import { quoteFor, QUOTES } from "./quotes";
import { buildPepSummary, pepStage } from "./pep";
import { jpegPdf } from "./diploma";
import { victoryPlan, soundPlan } from "./check-feedback";

const start = "2026-10-01";
const state: AppState = { startDate: start, challenges: [{ id: "a", name: "Read" }, { id: "b", name: "Walk" }], log: {} };
const day45 = addDays(start, 44);
const allDays = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(start, i), ["a", "b"]]));

describe("period finish", () => {
  it("is done when day 45 is fully checked, or once day 45 has passed", () => {
    expect(isPeriodDone({ ...state, log: { [day45]: ["a", "b"] } }, day45)).toBe(true);
    expect(isPeriodDone({ ...state, log: { [day45]: ["a"] } }, day45)).toBe(false);
    expect(isPeriodDone({ ...state, log: allDays(44) }, addDays(start, 43))).toBe(false);
    expect(isPeriodDone(state, addDays(start, 45))).toBe(true);
  });
  it("sums up the whole period for the diploma", () => {
    const log = { ...allDays(45), [addDays(start, 9)]: ["a"] }; // day 10 only half done
    const s = periodSummary({ ...state, log }, addDays(start, 50))!;
    expect(s).toMatchObject({ start, end: day45, completedDays: 44, totalChecks: 89, bestStreak: 35, percent: 99 });
    expect(s.challenges.map((c) => c.checkedDays)).toEqual([45, 44]);
  });
});

describe("starting a new period", () => {
  it("keeps challenges, name and reflections, clears checks and skips, and counts the period up", () => {
    const old: AppState = { ...state, firstName: "Mahmud", log: allDays(45), na: { [start]: ["a"] }, reflections: { [start]: "Day one" } };
    const next = startNewPeriod(old, "2026-12-06");
    expect(next).toEqual({ ...old, startDate: "2026-12-06", log: {}, na: {}, period: 2 });
    expect(periodNumber(state)).toBe(1);
    expect(periodNumber(startNewPeriod(next, "2027-02-01"))).toBe(3);
  });
});

describe("quotes per period", () => {
  it("shows entirely new quotes in the second and third period", () => {
    const set = (period: number) => Array.from({ length: 45 }, (_, day) => quoteFor(period, day)!.en);
    const all = new Set([...set(1), ...set(2), ...set(3)]);
    expect(all.size).toBe(135);
    expect(set(1)).toEqual(QUOTES.slice(0, 45).map((q) => q.en));
  });
  it("shows the same quote on the same day whatever the language", () => {
    const second = startNewPeriod(state, start);
    for (let day = 0; day < 45; day++) {
      const quote = quoteFor(2, day)!;
      const date = addDays(start, day);
      for (const language of ["en", "sv", "fr"] as const) expect(dailyMotivation(second, date, 7, language)?.inspiration).toBe(quote[language]);
    }
  });
});

describe("pep talk stage", () => {
  it("switches to the finished mood when the last day is completed, even after recent misses", () => {
    const before = buildPepSummary({ ...state, log: { [day45]: ["a"] } }, day45)!;
    const after = buildPepSummary({ ...state, log: { [day45]: ["a", "b"] } }, day45)!;
    expect(before.mood).toBe("struggling");
    expect(after).toMatchObject({ mood: "finished", todayComplete: true });
    expect(pepStage(before)).not.toBe(pepStage(after));
    expect(buildPepSummary(state, addDays(start, 60))!.mood).toBe("finished");
  });
  it("gets a new stage when today is completed mid-period", () => {
    const open = buildPepSummary({ ...state, log: allDays(4) }, addDays(start, 4))!;
    const done = buildPepSummary({ ...state, log: allDays(5) }, addDays(start, 4))!;
    expect(open.todayComplete).toBe(false);
    expect(done.todayComplete).toBe(true);
    expect(pepStage(open)).not.toBe(pepStage(done));
  });
});

describe("finish fanfare", () => {
  it("is much longer and fuller than a day's last-check sound", () => {
    const end = (notes: { at: number; length: number }[]) => Math.max(...notes.map((n) => n.at + n.length));
    expect(end(victoryPlan())).toBeGreaterThan(4);
    expect(end(victoryPlan())).toBeGreaterThan(end(soundPlan("harmonic", true)) * 3);
    expect(victoryPlan().length).toBeGreaterThan(soundPlan("harmonic", true).length * 3);
  });
});

describe("diploma pdf", () => {
  it("wraps the image in a valid single-page PDF with correct object offsets", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]);
    const pdf = jpegPdf(jpeg, 10, 20);
    const text = Array.from(pdf, (b) => String.fromCharCode(b)).join("");
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    const xref = Number(/startxref\n(\d+)/.exec(text)![1]);
    expect(text.slice(xref, xref + 4)).toBe("xref");
    const offsets = [...text.matchAll(/(\d{10}) 00000 n /g)].map((m) => Number(m[1]));
    expect(offsets).toHaveLength(5);
    offsets.forEach((offset, i) => expect(text.slice(offset, offset + 7)).toBe(`${i + 1} 0 obj`));
    expect(text).toContain("/Width 10 /Height 20");
    expect(text).toContain(`/Length ${jpeg.length} >>`);
  });
});
