import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import fs, { rmSync } from "node:fs";
import path from "node:path";
import { ClaudeAgentSDKManager } from "../../server/claude-agent-sdk-manager";
import { ClaudeLogParser } from "../../server/claude-log-parser";
import { Logger } from "../../server/utils";
import { createTestCodon } from "../utils/test-codon-factory";

describe("ClaudeAgentSDKManager writeToLog timestamps", () => {
  let tempDir: string;
  let logger: Logger;
  let mockLogParser: ClaudeLogParser;

  beforeEach(async () => {
    tempDir = path.resolve("tests", "test-area", `temp-test-sdk-${Date.now()}`);
    await fs.promises.mkdir(tempDir, { recursive: true });

    const logPath = path.join(tempDir, "test.log");
    logger = new Logger(logPath);

    mockLogParser = new ClaudeLogParser({
      logPath: path.join(tempDir, "mock.log"),
      codonId: "test-codon",
      parsingInterval: 100,
    });
  });

  afterEach(async () => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("writeToLog adds ISO 8601 timestamp to messages", async () => {
    const logFilePath = path.join(tempDir, "test-timestamps.jsonl");
    const logStream = fs.createWriteStream(logFilePath);

    const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);

    // Access private logStream and writeToLog via bracket notation
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).logStream = logStream;

    const message = { type: "assistant", message: { id: "msg_test", role: "assistant" } };
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).writeToLog(message);

    logStream.end();
    await new Promise<void>((resolve) => logStream.on("finish", resolve));

    const content = fs.readFileSync(logFilePath, "utf-8");
    const parsed = JSON.parse(content.trim());

    expect(parsed.timestamp).toBeDefined();
    expect(parsed.type).toBe("assistant");
    expect(parsed.message.id).toBe("msg_test");
    // Verify it's a valid ISO 8601 timestamp
    expect(new Date(parsed.timestamp).toISOString()).toBe(parsed.timestamp);
  });

  test("writeToLog does not mutate the original message object", async () => {
    const logFilePath = path.join(tempDir, "test-no-mutation.jsonl");
    const logStream = fs.createWriteStream(logFilePath);

    const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).logStream = logStream;

    const message: Record<string, unknown> = { type: "system", subtype: "init" };
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).writeToLog(message);

    // Original should not have timestamp added
    expect(message.timestamp).toBeUndefined();

    logStream.end();
    await new Promise<void>((resolve) => logStream.on("finish", resolve));
  });

  test("writeToLog writes multiple messages with distinct timestamps", async () => {
    const logFilePath = path.join(tempDir, "test-multi-timestamps.jsonl");
    const logStream = fs.createWriteStream(logFilePath);

    const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).logStream = logStream;

    const msg1 = { type: "system", subtype: "init" };
    const msg2 = { type: "assistant", message: { id: "msg_1" } };
    const msg3 = { type: "result", subtype: "success" };

    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).writeToLog(msg1);
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).writeToLog(msg2);
    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    (manager as any).writeToLog(msg3);

    logStream.end();
    await new Promise<void>((resolve) => logStream.on("finish", resolve));

    const lines = fs.readFileSync(logFilePath, "utf-8").trim().split("\n");
    expect(lines.length).toBe(3);

    for (const line of lines) {
      const parsed = JSON.parse(line);
      expect(parsed.timestamp).toBeDefined();
      expect(new Date(parsed.timestamp).toISOString()).toBe(parsed.timestamp);
    }
  });

  test("buildSDKOptions applies Opus XI runtime effort defaults", () => {
    const previousEffort = process.env.CLAUDE_CODE_EFFORT_LEVEL;
    delete process.env.CLAUDE_CODE_EFFORT_LEVEL;

    try {
      const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
      const codon = createTestCodon({
        id: "test-opus-xi",
        name: "Opus XI",
        model: "opus",
        continuationMode: "fresh",
        promptText: "Test prompt.",
      });

      // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
      const options = (manager as any).buildSDKOptions(codon, null);

      expect(options.model).toBe("claude-opus-4-8");
      expect(options.env.CLAUDE_CODE_EFFORT_LEVEL).toBe("xhigh");
    } finally {
      if (previousEffort === undefined) {
        delete process.env.CLAUDE_CODE_EFFORT_LEVEL;
      } else {
        process.env.CLAUDE_CODE_EFFORT_LEVEL = previousEffort;
      }
    }
  });

  test("buildSDKOptions lets codon env override model runtime defaults", () => {
    const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
    const codon = createTestCodon({
      id: "test-opus-override",
      name: "Opus Override",
      model: "opus",
      continuationMode: "fresh",
      promptText: "Test prompt.",
      env: {
        CLAUDE_CODE_EFFORT_LEVEL: "low",
      },
    });

    // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
    const options = (manager as any).buildSDKOptions(codon, null);

    expect(options.model).toBe("claude-opus-4-8");
    expect(options.env.CLAUDE_CODE_EFFORT_LEVEL).toBe("low");
  });

  test("buildSDKOptions lets Claude Code OAuth override ANTHROPIC_API_KEY", () => {
    const previousOAuth = process.env.CLAUDE_CODE_OAUTH_TOKEN;
    const previousApiKey = process.env.ANTHROPIC_API_KEY;
    process.env.CLAUDE_CODE_OAUTH_TOKEN = "test-oauth-token";
    process.env.ANTHROPIC_API_KEY = "test-api-key";

    try {
      const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
      const codon = createTestCodon({
        id: "test-oauth-auth",
        name: "OAuth Auth",
        model: "sonnet",
        continuationMode: "fresh",
        promptText: "Test prompt.",
      });

      // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
      const options = (manager as any).buildSDKOptions(codon, null);

      expect(options.env.CLAUDE_CODE_OAUTH_TOKEN).toBe("test-oauth-token");
      expect(options.env.ANTHROPIC_API_KEY).toBeUndefined();
    } finally {
      if (previousOAuth === undefined) {
        delete process.env.CLAUDE_CODE_OAUTH_TOKEN;
      } else {
        process.env.CLAUDE_CODE_OAUTH_TOKEN = previousOAuth;
      }

      if (previousApiKey === undefined) {
        delete process.env.ANTHROPIC_API_KEY;
      } else {
        process.env.ANTHROPIC_API_KEY = previousApiKey;
      }
    }
  });

  test("buildSDKOptions does not set Sonnet effort by default", () => {
    const previousEffort = process.env.CLAUDE_CODE_EFFORT_LEVEL;
    delete process.env.CLAUDE_CODE_EFFORT_LEVEL;

    try {
      const manager = new ClaudeAgentSDKManager(tempDir, tempDir, logger, mockLogParser);
      const codon = createTestCodon({
        id: "test-sonnet",
        name: "Sonnet",
        model: "sonnet",
        continuationMode: "fresh",
        promptText: "Test prompt.",
      });

      // biome-ignore lint/suspicious/noExplicitAny: accessing private method for unit test
      const options = (manager as any).buildSDKOptions(codon, null);

      expect(options.model).toBe("claude-sonnet-4-6");
      expect(options.env.CLAUDE_CODE_EFFORT_LEVEL).toBeUndefined();
    } finally {
      if (previousEffort === undefined) {
        delete process.env.CLAUDE_CODE_EFFORT_LEVEL;
      } else {
        process.env.CLAUDE_CODE_EFFORT_LEVEL = previousEffort;
      }
    }
  });
});
