import { ILlmProvider } from '../providers/ILlmProvider';
import { MemoryManager } from '../memory/MemoryManager';
import { ToolRegistry } from './ToolRegistry';
import { env } from '../config/env';

export class AgentLoop {
    constructor(
        private provider: ILlmProvider,
        private registry: ToolRegistry,
        private memory: MemoryManager
    ) {}

    public async run(conversationId: string, systemPrompt: string, newMsgContent: string): Promise<string> {
        this.memory.addMessage(conversationId, 'user', newMsgContent);
        
        let currentIter = 0;
        const maxIter = env.MAX_ITERATIONS;

        while (currentIter < maxIter) {
            currentIter++;
            console.log(`[AgentLoop] Iteration ${currentIter}/${maxIter}`);

            const history = this.memory.getContext(conversationId);
            const result = await this.provider.infer(systemPrompt, history, this.registry.getAll());

            console.log(`[AgentLoop] Provider Result - Text: ${result.text ? 'yes' : 'no'}, Tools: ${result.toolCalls?.length || 0}`);

            if (result.text && (!result.toolCalls || result.toolCalls.length === 0)) {
                console.log(`[AgentLoop] Final Thought/Response: ${result.text}`);
                this.memory.addMessage(conversationId, 'assistant', result.text);
                return result.text;
            }

            if (result.toolCalls && result.toolCalls.length > 0) {
                console.log(`[AgentLoop] Tool Calls Requested:`, result.toolCalls.map(t => t.name));

                // For tools, we store the thought (if any) AND the tool call in a structured string for the provider
                const toolStorageContent = `__THOUGHT__${result.text || ''}__TOOL_CALLS__${JSON.stringify(result.toolCalls)}`;
                this.memory.addMessage(conversationId, 'assistant', toolStorageContent);

                for (const tc of result.toolCalls) {
                    const tool = this.registry.get(tc.name);
                    let obsResult = '';
                    if (!tool) {
                        obsResult = `Error: Tool ${tc.name} not found.`;
                    } else {
                        try {
                            obsResult = await tool.execute(tc.args);
                        } catch (e: any) {
                            obsResult = `Error executing ${tc.name}: ${e.message}`;
                        }
                    }
                    console.log(`[AgentLoop] Tool ${tc.name} Result:`, obsResult);
                    this.memory.addMessage(conversationId, 'system', `---TOOL_RESULT---{"toolCallId":"${tc.id}","toolName":"${tc.name}","result":${JSON.stringify(obsResult)}}`);
                }
                continue; // let LLM see observation
            }

            // No tool calls means final text response
            if (result.text) {
               return result.text;
            }
            return "Desculpe, ocorreu uma instabilidade na minha comunicação interna e não consegui formular uma resposta para isso no momento.";
        }

        const fallbackMsg = `Desculpe, desisti ou deu timeout no processamento pois falhei nas chamadas em ${maxIter} iteracoes.`;
        this.memory.addMessage(conversationId, 'assistant', fallbackMsg);
        console.warn(`[AgentLoop] Max Iterations reached: ${maxIter}`);
        return fallbackMsg;
    }
}
