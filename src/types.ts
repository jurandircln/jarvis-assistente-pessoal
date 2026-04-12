import { z } from 'zod';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface Conversation {
  id: string;
  userId: string;
  provider: string;
}

export interface SkillSummary {
    name: string;
    description: string;
    path: string;
}

export interface ToolExecutionResponse {
  name: string;
  result: string;
}
