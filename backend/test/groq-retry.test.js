import assert from "node:assert/strict";
import test from "node:test";
import { invokeChatModel } from "../utils/llm.js";

test("Groq rate limits wait for Retry-After and retry once", async () => {
  let calls = 0;
  const model = {
    async invoke() {
      calls += 1;
      if (calls === 1) {
        const error = new Error("Rate limited");
        error.status = 429;
        error.headers = new Headers({ "retry-after": "0" });
        throw error;
      }
      return "retried";
    },
  };

  assert.equal(await invokeChatModel(model, []), "retried");
  assert.equal(calls, 2);
});

test("Groq invocation does not retry non-rate-limit failures", async () => {
  const failure = new Error("Invalid request");
  failure.status = 400;
  let calls = 0;
  const model = {
    async invoke() {
      calls += 1;
      throw failure;
    },
  };

  await assert.rejects(invokeChatModel(model, []), failure);
  assert.equal(calls, 1);
});
