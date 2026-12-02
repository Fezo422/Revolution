import assert from "node:assert/strict";
import test from "node:test";
import { generateStudyMaterial } from "./study-generation.mjs";

const source = {
  name: "lecture-notes.txt",
  mimeType: "text/plain",
  dataUrl: "data:text/plain;base64,SGVsbG8gZnJvbSB0aGUgc291cmNlLg==",
};

function openAIResponse(material, usage = { input_tokens: 12, output_tokens: 8 }) {
  return new Response(JSON.stringify({
    output: [{
      type: "message",
      content: [{ type: "output_text", text: JSON.stringify(material) }],
    }],
    usage,
  }), { status: 200, headers: { "Content-Type": "application/json" } });
}

test("requires a server-side OpenAI key", async () => {
  await assert.rejects(
    generateStudyMaterial({ mode: "summary", notebookName: "Biology", sources: [source] }, {
      apiKey: "",
      fetchImpl: () => assert.fail("OpenAI must not be called without a key"),
    }),
    (error) => error.status === 503 && /OPENAI_API_KEY/.test(error.message)
  );
});

test("rejects empty or unsupported source selections before making an API call", async () => {
  await assert.rejects(
    generateStudyMaterial({ mode: "summary", notebookName: "Biology", sources: [] }, {
      apiKey: "test-key",
      fetchImpl: () => assert.fail("Invalid sources must not be sent to OpenAI"),
    }),
    (error) => error.status === 400 && /at least one source/.test(error.message)
  );
});

test("rejects source selections larger than the generation limit", async () => {
  const largeSource = {
    ...source,
    dataUrl: `data:text/plain;base64,${Buffer.alloc(4 * 1024 * 1024 + 1).toString("base64")}`,
  };
  await assert.rejects(
    generateStudyMaterial({ mode: "summary", notebookName: "Biology", sources: [largeSource] }, {
      apiKey: "test-key",
      fetchImpl: () => assert.fail("Oversized sources must not be sent to OpenAI"),
    }),
    (error) => error.status === 400 && /larger than 4 MB/.test(error.message)
  );
});

test("generates structured study material and reports usage", async () => {
  const material = {
    title: "Cell biology",
    sections: [{ heading: "Cells", body: "Cells are the basic units of life." }],
    keyTakeaways: ["Cells are organized systems."],
  };
  let requestBody;
  const result = await generateStudyMaterial({
    mode: "summary",
    notebookName: "Biology",
    instructions: "Focus on definitions",
    sources: [source],
  }, {
    apiKey: "test-key",
    now: (() => {
      let value = 100;
      return () => (value += 250);
    })(),
    fetchImpl: async (url, options) => {
      assert.equal(url, "https://api.openai.com/v1/responses");
      requestBody = JSON.parse(options.body);
      return openAIResponse(material);
    },
  });

  assert.equal(requestBody.text.format.type, "json_schema");
  assert.equal(requestBody.model, "gpt-6.1-terra");
  assert.equal(requestBody.reasoning.effort, "none");
  assert.equal(requestBody.input[0].role, "developer");
  assert.equal(result.material.title, "Cell biology");
  assert.deepEqual(result.sourceNames, ["lecture-notes.txt"]);
  assert.deepEqual(result.usage, { inputTokens: 12, outputTokens: 8 });
  assert.equal(result.durationMs, 250);
});

test("returns narrated audio as an audio data URL", async () => {
  const material = { title: "Quick review", script: "Let's review the key ideas." };
  const calls = [];
  const result = await generateStudyMaterial({
    mode: "audio",
    notebookName: "Biology",
    sources: [source],
  }, {
    apiKey: "test-key",
    fetchImpl: async (url) => {
      calls.push(url);
      if (url.endsWith("/responses")) return openAIResponse(material);
      return new Response(Uint8Array.from([1, 2, 3]), { status: 200 });
    },
  });

  assert.deepEqual(calls, [
    "https://api.openai.com/v1/responses",
    "https://api.openai.com/v1/audio/speech",
  ]);
  assert.equal(result.audioDataUrl, "data:audio/mpeg;base64,AQID");
});

test("does not call speech generation for scripts over the speech character limit", async () => {
  let requests = 0;
  await assert.rejects(
    generateStudyMaterial({
      mode: "audio",
      notebookName: "Biology",
      sources: [source],
    }, {
      apiKey: "test-key",
      fetchImpl: async () => {
        requests += 1;
        return openAIResponse({ title: "Long review", script: "x".repeat(4097) });
      },
    }),
    (error) => error.status === 422 && /4,096-character limit/.test(error.message)
  );
  assert.equal(requests, 1);
});

test("rejects malformed quiz output rather than showing an unusable quiz", async () => {
  await assert.rejects(
    generateStudyMaterial({
      mode: "quiz",
      notebookName: "Biology",
      sources: [source],
    }, {
      apiKey: "test-key",
      fetchImpl: async () => openAIResponse({
        title: "Quiz",
        questions: [{
          prompt: "Question?",
          options: ["Only one option"],
          correctIndex: 0,
          explanation: "Because.",
        }],
      }),
    }),
    (error) => error.status === 502 && /incomplete quiz/.test(error.message)
  );
});
