import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { customProvider } from "ai";
import { isTestEnvironment } from "../constants";

export const myProvider = isTestEnvironment
  ? (() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const {
        artifactModel,
        chatModel,
        reasoningModel,
        titleModel,
      } = require("./models.mock");
      return customProvider({
        languageModels: {
          "chat-model": chatModel,
          "chat-model-reasoning": reasoningModel,
          "title-model": titleModel,
          "artifact-model": artifactModel,
        },
      });
    })()
  : customProvider({
      languageModels: {
        // OpenAI Models
        "gpt-5": openai("gpt-5-2025-08-07"),  // Placeholder, uncomment when available
        "gpt-5-codex": openai("gpt-5-codex-2025-08-07"),  // Placeholder, uncomment when available
        "gpt-4o": openai("gpt-4o"),
        "gpt-4o-mini": openai("gpt-4o-mini"),
        "o1": openai("o1"),
        "o1-mini": openai("o1-mini"),
        "o1-preview": openai("o1-preview"),



        // Anthropic Models
        "claude-sonnet-4-5": anthropic("claude-sonnet-4-20250514"),  // Latest Sonnet 4.5
        "claude-3-5-sonnet": anthropic("claude-3-5-sonnet-20241022"),
        "claude-3-5-haiku": anthropic("claude-3-5-haiku-20241022"),
        "claude-3-opus": anthropic("claude-3-opus-20240229"),

        // Utility Models
        "title-model": openai("gpt-4o-mini"),  // Fast for titles
        "artifact-model": anthropic("claude-sonnet-4-20250514"),  // Best for generation
      },
    });
