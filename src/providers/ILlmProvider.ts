import { Message } from '../types';
import { BaseTool } from '../core/BaseTool';

export interface ToolCallResult {
    id: string;
    name: string;
    args: any;
}

export interface InferenceResult {
    text: string;
    toolCalls?: ToolCallResult[];
}

export interface ILlmProvider {
    name: string;
    infer(systemPrompt: string, history: Message[], tools: BaseTool[]): Promise<InferenceResult>;
}
