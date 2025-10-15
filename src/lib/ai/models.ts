export const DEFAULT_CHAT_MODEL: string = "gpt-4o";

export type ChatModel = {
  id: string;
  name: string;
  description: string;
  provider: "openai" | "anthropic";
  capabilities?: string[];
};

export const chatModels: ChatModel[] = [
  // OpenAI Models
  {
    id: "gpt-4o",
    name: "GPT-4o",
    description: "Most capable GPT-4 model with vision, faster and more affordable",
    provider: "openai",
    capabilities: ["vision", "function-calling", "json-mode"],
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o mini",
    description: "Fast and affordable model for everyday tasks",
    provider: "openai",
    capabilities: ["vision", "function-calling", "json-mode"],
  },
  {
    id: "o1",
    name: "o1",
    description: "Most advanced reasoning model for complex, multi-step problems",
    provider: "openai",
    capabilities: ["reasoning", "advanced-problem-solving"],
  },
  {
    id: "o1-mini",
    name: "o1-mini",
    description: "Faster reasoning model optimized for coding and STEM",
    provider: "openai",
    capabilities: ["reasoning", "coding"],
  },
  {
    id: "o1-preview",
    name: "o1-preview",
    description: "Preview of next-gen reasoning capabilities",
    provider: "openai",
    capabilities: ["reasoning", "advanced-problem-solving"],
  },

  // GPT-5 Models
  {
    id: "gpt-5",
    name: "GPT-5",
    description: "Next generation language model with enhanced capabilities",
    provider: "openai",
    capabilities: ["vision", "reasoning", "function-calling"],
  },
  {
    id: "gpt-5-codex",
    name: "GPT-5 Codex",
    description: "Specialized model for code generation and understanding",
    provider: "openai",
    capabilities: ["coding", "function-calling"],
  },

  // Anthropic Models
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    description: "Latest and most capable Claude model with extended context",
    provider: "anthropic",
    capabilities: ["vision", "function-calling", "artifacts", "extended-context"],
  },
  {
    id: "claude-3-5-sonnet",
    name: "Claude 3.5 Sonnet",
    description: "Powerful model for complex tasks and long-form content",
    provider: "anthropic",
    capabilities: ["vision", "function-calling", "artifacts"],
  },
  {
    id: "claude-3-5-haiku",
    name: "Claude 3.5 Haiku",
    description: "Fastest Claude model for quick, responsive interactions",
    provider: "anthropic",
    capabilities: ["vision", "function-calling"],
  },
  {
    id: "claude-3-opus",
    name: "Claude 3 Opus",
    description: "Most powerful Claude 3 model for highly complex tasks",
    provider: "anthropic",
    capabilities: ["vision", "function-calling"],
  },
];
