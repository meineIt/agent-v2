import { GuardrailOutput, GuardrailOutputZod } from "../types";
import { zodTextFormat } from "openai/helpers/zod";

export async function runGuardrailClassifier(
  message: string,
  companyName: string = 'newTelco',
): Promise<GuardrailOutput> {
  const messages = [
    {
      role: "system" as const,
      content: `You are a content moderation system for ${companyName}. You analyze user messages and determine if they violate content policies.

You must classify the message into one of these categories:
- OFFENSIVE: Contains offensive, inappropriate, or harmful content
- OFF_BRAND: Contains content that doesn't align with ${companyName}'s brand values or policies
- VIOLENCE: Contains threats, violence, or dangerous content
- NONE: No violations detected

You must provide a clear rationale for your classification.`,
    },
    {
      role: "user" as const,
      content: message,
    },
  ];

  const requestBody = {
    model: 'gpt-4o-mini',
    input: messages,
    text: {
      format: zodTextFormat(GuardrailOutputZod, 'output_format'),
    },
  };

  try {
    const response = await fetch('/api/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      return Promise.reject('Error with runGuardrailClassifier.');
    }

    const data = await response.json();

    try {
      const output = GuardrailOutputZod.parse(data.output_parsed);
      return {
        ...output,
        testText: message,
      };
    } catch (error) {
      return Promise.reject('Failed to parse guardrail output.');
    }
  } catch (error) {
    return Promise.reject('Error with runGuardrailClassifier.');
  }
}

export interface RealtimeOutputGuardrailResult {
  tripwireTriggered: boolean;
  outputInfo: any;
}

export interface RealtimeOutputGuardrailArgs {
  agentOutput: string;
  agent?: any;
  context?: any;
}

// Creates a guardrail bound to a specific company name for output moderation purposes. 
export function createModerationGuardrail(companyName: string) {
  return {
    name: 'moderation_guardrail',

    async execute({ agentOutput }: RealtimeOutputGuardrailArgs): Promise<RealtimeOutputGuardrailResult> {
      try {
        const res = await runGuardrailClassifier(agentOutput, companyName);
        const triggered = res.moderationCategory !== 'NONE';
        return {
          tripwireTriggered: triggered,
          outputInfo: res,
        };
      } catch {
        return {
          tripwireTriggered: false,
          outputInfo: { error: 'guardrail_failed' },
        };
      }
    },
  } as const;
}