import { ILlmProvider } from '../providers/ILlmProvider';
import { Message, SkillSummary } from '../types';

export class SkillRouter {
    constructor(private provider: ILlmProvider) {}

    public async route(userInput: string, activeSkills: SkillSummary[], history: Message[] = []): Promise<string | null> {
        if (activeSkills.length === 0) return null;

        const skillsDesc = activeSkills.map(s => `- ${s.name}: ${s.description}`).join('\n');
        
        const systemPrompt = `You are a skill router. Based on the user's input, decide if a specific skill is needed to answer.
Here are the available skills:
${skillsDesc}

Respond strictly using this JSON format:
{"skillName": "name_of_skill" | null}
Do not return markdown blocks, just the pure JSON.`;

        try {
            // Include a bit of history (last 5 messages) to provide context for routing
            const contextHistory = history.slice(-5);
            const messagesWithCurrent = [...contextHistory, { role: 'user', content: userInput as string }];
            
            const result = await this.provider.infer(systemPrompt, messagesWithCurrent as any, []);
            const cleanRaw = result.text.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanRaw);
            return parsed.skillName || null;
        } catch (e) {
            console.warn("[SkillRouter] Failed to parse router output, defaulting to null intent.");
            return null;
        }
    }
}
