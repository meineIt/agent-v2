import { avatarsScenario } from './avatars';

import type { RealtimeAgent } from '@openai/agents/realtime';

// Map of scenario key -> array of RealtimeAgent objects
export const allAgentSets: Record<string, RealtimeAgent[]> = {
  avatars: avatarsScenario,
};

export const defaultAgentSetKey = 'avatars';
