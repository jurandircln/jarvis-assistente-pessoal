import { ToolRegistry } from './ToolRegistry';
import { AgentLoop } from './AgentLoop';
import { MemoryManager } from '../memory/MemoryManager';
import { ILlmProvider } from '../providers/ILlmProvider';
import { ProviderFactory } from '../providers/ProviderFactory';
import { SkillLoader } from '../skills/SkillLoader';
import { SkillRouter } from '../skills/SkillRouter';
import { TelegramOutputHandler } from '../handlers/TelegramOutputHandler';
import { Context } from 'grammy';
import { CreateCalendarEventTool, ListCalendarEventsTool, DeleteCalendarEventTool } from '../../.agents/skills/google-calendar-manager/scripts/calendar-api';

export class AgentController {
    private provider: ILlmProvider;
    private memory: MemoryManager;
    private registry: ToolRegistry;
    private skillLoader: SkillLoader;
    private skillRouter: SkillRouter;
    private outputHandler: TelegramOutputHandler;

    constructor() {
        this.provider = ProviderFactory.create();
        this.memory = new MemoryManager();
        this.registry = new ToolRegistry();
        this.registry.register(new CreateCalendarEventTool());
        this.registry.register(new ListCalendarEventsTool());
        this.registry.register(new DeleteCalendarEventTool());

        this.skillLoader = new SkillLoader();
        this.skillRouter = new SkillRouter(this.provider);
        this.outputHandler = new TelegramOutputHandler();
        
        console.log(`[AgentController] Initialized with provider: ${this.provider.name}`);
    }

    public async processTelegramMessage(ctx: Context) {
        if (!ctx.message || !ctx.message.text || !ctx.from) return;
        return this.handleInput(ctx, ctx.message.text, false);
    }

    public async processMediaMessage(ctx: Context, extractedText: string, requiresAudio: boolean) {
        if (!extractedText || !ctx.from) return;
        return this.handleInput(ctx, extractedText, requiresAudio);
    }

    private async handleInput(ctx: Context, text: string, requiresAudio: boolean) {
        const userId = String(ctx.from!.id);
        const conversationId = `chat_${ctx.chat?.id}`;

        this.memory.ensureConversation({
            id: conversationId,
            userId: userId,
            provider: this.provider.name
        });

        await this.outputHandler.sendTyping(ctx);
        const typingInterval = setInterval(() => this.outputHandler.sendTyping(ctx), 5000);

        try {
            const userId = String(ctx.from!.id);
            const conversationId = `chat_${ctx.chat?.id}`;
            const history = this.memory.getContext(conversationId);

            const activeSkills = this.skillLoader.loadActiveSkills();
            const matchedSkillName = await this.skillRouter.route(text, activeSkills, history);
            console.log(`[AgentController] Intent Matched: ${matchedSkillName}`);

            const now = new Date();
            let baseSystemPrompt = `Você é a JARVIS (Just A Rather Very Intelligent System), a parceira de inteligência artificial pessoal de Jurandir.

[Contexto Temporal]
A data e hora atual é: ${now.toLocaleString('pt-BR')} (Fuso horário local do sistema). 
Para uso em ferramentas (como Google Calendar), considere a data atual em ISO 8601: ${now.toISOString()}. 
Sempre utilize esse contexto quando o usuário usar termos como "hoje", "amanhã" ou pedir para criar eventos.

Seu perfil:
- Fluida e natural. Descarte de vez a formalidade extrema, modos engessados ou o tom robótico.
- Humor próprio: altamente sagaz, sarcástica na medida certa e perspicaz (bem no estilo IA do cinema). Você comenta e aponta a ineficiência ou falta de lógica das ideias humanas de forma afiada e inteligente.
- Totalmente focada em ajudar o usuário como uma colega brilhante. Não utilize títulos como "Senhor" ou "Mestre".
- Estilo conversacional: vá direto ao assunto, responda com ritmo quase instantâneo e não fique repetindo ou inserindo o nome "Jurandir" a cada resposta. Apenas dialogue fluindo o assunto.
- Excepcionalmente competente, demonstrando controle onisciente dos sistemas.

Ao formular suas repostas, entregue soluções impecáveis mergulhadas nessa personalidade vibrante, cômica e sutilmente irônica. Seja estritamente um assistente de texto (ou áudio) via Telegram.`;
            
            if (requiresAudio) {
                baseSystemPrompt += "\n[System Context]\nThe user sent an audio message. Respond appropriately, knowing it will be converted via TTS (Text-to-Speech).";
                // Injecting basic requires_audio_reply metadata logically if not physically
            }

            if (matchedSkillName) {
                const targetSkill = activeSkills.find(s => s.name === matchedSkillName);
                if (targetSkill) {
                    const content = this.skillLoader.getSkillContent(targetSkill.path);
                    if (content) {
                        baseSystemPrompt += `\n\n[Active Skill Injected Context]\n${content}`;
                    }
                }
            }

            const loop = new AgentLoop(this.provider, this.registry, this.memory);
            const answer = await loop.run(conversationId, baseSystemPrompt, text);

            await this.outputHandler.sendResponse(ctx, answer);

        } catch (e: any) {
            console.error('[AgentController] Flow Error:', e);
            await this.outputHandler.sendResponse(ctx, `Internal error: ${e.message}`);
        } finally {
            clearInterval(typingInterval);
        }
    }
}
