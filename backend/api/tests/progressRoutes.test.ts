import jwt from "jsonwebtoken";
import request from "supertest";
import type pg from "pg";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";

const secret = "test-jwt-secret-at-least-32-characters-long";
const token = jwt.sign({ sub: "user-1", role: "authenticated" }, secret);
const winner = {
  book_id: "book-1",
  track_id: "track-server",
  position_ms: 500,
  updated_at: "2026-12-09T00:00:00Z",
  revision: 1,
};

describe("audiobook progress CAS routes", () => {
  const query = vi.fn();
  const release = vi.fn();
  const pool = { query: vi.fn(), connect: vi.fn() };
  const app = createApp(pool as unknown as pg.Pool, {
    jwtSecret: secret,
    storage: {
      storageUrl: "http://storage:5000",
      publicBaseUrl: "http://localhost:8000",
      bucket: "content",
      serviceRoleKey: "test-key",
      expiresIn: 900,
    },
  });

  beforeEach(() => {
    vi.resetAllMocks();
    pool.connect.mockResolvedValue({ query, release });
    pool.query
      .mockResolvedValueOnce({ rows: [{ content_type: "audiobook" }] })
      .mockResolvedValueOnce({ rows: [{ exists: true }] });
    query.mockResolvedValue({ rows: [] });
  });

  function put(baseRevision: number | undefined = 0) {
    return request(app)
      .put("/progress/audiobooks/book-1")
      .set("Authorization", `Bearer ${token}`)
      .send({ track_id: "track-local", position_ms: 100, base_revision: baseRevision });
  }

  it("creates the first revision and releases the transaction", async () => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [winner] });
    const response = await put();
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ progress: winner });
    expect(query).toHaveBeenLastCalledWith("COMMIT");
    expect(release).toHaveBeenCalledOnce();
  });

  it("returns 409 with the winner when another first write inserted concurrently", async () => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [winner] });
    const response = await put();
    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "cas_conflict", progress: winner });
    expect(query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(release).toHaveBeenCalledOnce();
  });

  it("rejects an outdated revision even if the client timestamp is newer", async () => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [winner] });
    const response = await put().send({ updated_at: "2099-01-01T00:00:00Z" });
    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "cas_conflict", progress: winner });
    expect(query).toHaveBeenCalledTimes(3);
  });

  it("updates a matching revision", async () => {
    const updated = { ...winner, track_id: "track-local", position_ms: 100, revision: 2 };
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [winner] })
      .mockResolvedValueOnce({ rows: [updated] });
    const response = await put(1);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ progress: updated });
    expect(query).toHaveBeenLastCalledWith("COMMIT");
  });

  it("requires base_revision before touching the database", async () => {
    const response = await request(app)
      .put("/progress/audiobooks/book-1")
      .set("Authorization", `Bearer ${token}`)
      .send({ track_id: "track-local", position_ms: 100 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("base_revision required");
    expect(pool.query).not.toHaveBeenCalled();
  });

  it("rejects music content", async () => {
    pool.query.mockReset().mockResolvedValueOnce({ rows: [{ content_type: "music" }] });
    const response = await put();
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Progress sync only for audiobooks");
    expect(pool.connect).not.toHaveBeenCalled();
  });

  it("rejects a track outside the book", async () => {
    pool.query.mockReset()
      .mockResolvedValueOnce({ rows: [{ content_type: "audiobook" }] })
      .mockResolvedValueOnce({ rows: [] });
    const response = await put();
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("track_id does not belong to book");
    expect(pool.connect).not.toHaveBeenCalled();
  });
});
