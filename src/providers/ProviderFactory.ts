// @ts-nocheck
import { ILlmProvider, InferenceResult } from './ILlmProvider';
import { BaseTool } from '../core/BaseTool';
import { Message } from '../types';
import { generateText, CoreMessage, tool } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { env } from '../config/env';

export class AiSdkProvider implements ILlmProvider {
    constructor(
        public name: string,
        private modelInstance: any
    ) {}

    public async infer(systemPrompt: string, history: Message[], tools: BaseTool[]): Promise<InferenceResult> {
        const rawCoreMessages: any[] = [];
        
        for (const h of history) {
            if (h.role === 'assistant' && h.content.startsWith('__THOUGHT__')) {
                const parts = h.content.split('__TOOL_CALLS__');
                const thought = parts[0].replace('__THOUGHT__', '');
                const tcs = JSON.parse(parts[1]);
                const content: any[] = tcs.map((tc: any) => ({
                    type: 'tool-call',
                    toolCallId: tc.id,
                    toolName: tc.name,
                    args: tc.args
                }));
                if (thought.trim()) {
                    content.unshift({ type: 'text', text: thought });
                }
                rawCoreMessages.push({
                    role: 'assistant',
                    content
                });
            } else if (h.role === 'system' && h.content.startsWith('---TOOL_RESULT---')) {
                const data = JSON.parse(h.content.replace('---TOOL_RESULT---', ''));
                rawCoreMessages.push({
                    role: 'tool',
                    content: [
                        {
                            type: 'tool-result',
                            toolCallId: data.toolCallId,
                            toolName: data.toolName,
                            result: data.result
                        }
                    ]
                });
            } else {
                rawCoreMessages.push({
                    role: h.role === 'assistant' ? 'assistant' : (h.role === 'system' ? 'system' : 'user'),
                    content: h.content,
                });
            }
        }

        const coreMessages: any[] = [];
        for (const msg of rawCoreMessages) {
            if (msg.role === 'tool' && coreMessages.length > 0 && coreMessages[coreMessages.length - 1].role === 'tool') {
                coreMessages[coreMessages.length - 1].content.push(...msg.content);
            } else {
                coreMessages.push(msg);
            }
        }

        console.log("MESSAGES SENT:", JSON.stringify(coreMessages, null, 2));

        const aiTools: Record<string, any> = {};
        tools.forEach(t => {
            aiTools[t.name] = tool({
                description: t.description,
                parameters: t.schema as any,
                // We don't execute here, AgentLoop does it
            });
        });

        // We use tools only if there are some
        const result = await generateText({
            model: this.modelInstance,
            system: systemPrompt,
            messages: coreMessages,
            tools: tools.length > 0 ? aiTools : undefined,
        });

        const toolCalls = result.toolCalls && result.toolCalls.length > 0 
           ? result.toolCalls.map((tc: any) => ({
                id: tc.toolCallId,
                name: tc.toolName,
                args: tc.args
            })) 
           : undefined;

        return {
            text: result.text || '',
            toolCalls
        };
    }
}

export class ProviderFactory {
    public static create(): ILlmProvider {
        const providerName = env.PRIMARY_PROVIDER;

        if (providerName === 'gemini') {
            if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");
            const google = createGoogleGenerativeAI({
                apiKey: env.GEMINI_API_KEY,
            });
            return new AiSdkProvider('gemini', google('gemini-2.5-pro'));
        } 
        
        if (providerName === 'deepseek') {
            if (!env.DEEPSEEK_API_KEY) throw new Error("DEEPSEEK_API_KEY not set");
            // Deepseek can be accessed via openai compatible endpoint
            const deepseek = createOpenAI({
                baseURL: 'https://api.deepseek.com/v1',
                apiKey: env.DEEPSEEK_API_KEY
            });
            return new AiSdkProvider('deepseek', deepseek('deepseek-chat'));
        }

        if (providerName === 'openai') {
            if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not set");
            const openaiClient = createOpenAI({
                apiKey: env.OPENAI_API_KEY
            });
            return new AiSdkProvider('openai', openaiClient('gpt-4o'));
        }

        throw new Error(`Unsupported provider: ${providerName}`);
    }
}
