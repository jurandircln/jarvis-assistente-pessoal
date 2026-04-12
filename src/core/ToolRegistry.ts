import { BaseTool } from './BaseTool';

export class ToolRegistry {
    private tools: Map<string, BaseTool> = new Map();

    public register(tool: BaseTool) {
        this.tools.set(tool.name, tool);
    }

    public get(name: string): BaseTool | undefined {
        return this.tools.get(name);
    }

    public getAll(): BaseTool[] {
        return Array.from(this.tools.values());
    }

    public getAiSdkToolsRecord(): Record<string, any> {
        // Convert to the exact format expected by 'ai' textGenerate `tools` prop later
        const record: Record<string, any> = {};
        for (const [name, t] of this.tools.entries()) {
            record[name] = {
                description: t.description,
                parameters: t.schema,
                // Notice we do NOT pass execute here. The AgentLoop manages the execution manually.
                // We just want thought/tool_call separation.
            };
        }
        return record;
    }

    public clear() {
        this.tools.clear();
    }
}
