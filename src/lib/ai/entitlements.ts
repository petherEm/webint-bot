import type { UserType } from "@/app/(auth)/auth";
import type { ChatModel } from "./models";

type Entitlements = {
  maxMessagesPerDay: number;
  availableChatModelIds: ChatModel["id"][];
};

export const entitlementsByUserType: Record<UserType, Entitlements> = {
  /*
   * For users without an account - access to fast, affordable models
   */
  guest: {
    maxMessagesPerDay: 20,
    availableChatModelIds: [
      "gpt-4o-mini",
      "claude-3-5-haiku",
    ],
  },

  /*
   * For users with an account - access to all standard models
   */
  regular: {
    maxMessagesPerDay: 100,
    availableChatModelIds: [
      // OpenAI
      "gpt-4o",
      "gpt-4o-mini",
      "gpt-5",
      "gpt-5-codex",
      "o1-mini",
      "o1-preview",
      // Anthropic
      "claude-sonnet-4-5",
      "claude-3-5-sonnet",
      "claude-3-5-haiku",
      "claude-3-opus",
    ],
  },

  /*
   * TODO: For users with an account and a paid membership
   * premium: {
   *   maxMessagesPerDay: 1000,
   *   availableChatModelIds: [
   *     ...all models including "o1", "gpt-5", "gpt-5-codex" when available
   *   ],
   * },
   */
};
