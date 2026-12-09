import { describe, expect, it } from "vitest";
import { maybeProgressCasConflict, parseBaseRevision } from "../src/lib/progressCas.js";

const progress = {
  book_id: "book-1",
  track_id: "track-1",
  position_ms: 1000,
  updated_at: "2026-12-09T00:00:00Z",
  revision: 3,
};

describe("progress revision CAS", () => {
  it("accepts a matching revision", () => {
    expect(maybeProgressCasConflict(3, progress)).toBeNull();
  });

  it.each([0, 2, 4])("rejects mismatched base revision %s with the server snapshot", (base) => {
    expect(maybeProgressCasConflict(base, progress)).toEqual({ conflict: true, progress });
  });

  it("allows creating the first row at revision zero", () => {
    expect(maybeProgressCasConflict(0, null)).toBeNull();
  });
});

describe("parseBaseRevision", () => {
  it.each([0, 3, "0", "3", " 3 "])("accepts integer revision %s", (value) => {
    expect(parseBaseRevision(value)).toBe(Number(value));
  });

  it.each([-1, 1.5, "-1", "1.5", "", " ", null, undefined, true, {}, Infinity, NaN])(
    "rejects invalid revision %s",
    (value) => {
      expect(parseBaseRevision(value)).toBeNull();
    },
  );
});
