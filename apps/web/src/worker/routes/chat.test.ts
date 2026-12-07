/** @jest-environment node */
import { chat } from "./chat";
import type { Env, WorkerContext } from "../types";

describe("POST /api/chat request limits", () => {
  it("refuses an oversized body before parsing it", async () => {
    const req = new Request("https://w.dev/api/chat", {
      method: "POST",
      body: "{}",
      headers: { "Content-Type": "application/json", "Content-Length": "100000" },
    });
    const res = await chat(req, {} as Env, { waitUntil: () => undefined } as unknown as WorkerContext);
    expect(res.status).toBe(413);
  });
});
