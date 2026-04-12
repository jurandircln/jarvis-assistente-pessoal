import { Bot } from 'grammy';
import { env } from './config/env';
import { TelegramInputHandler } from './handlers/TelegramInputHandler';
import { AgentController } from './core/AgentController';
import { MediaHandler } from './handlers/MediaHandler';

async function bootstrap() {
    console.log('Starting Jarvis Agent...');
    
    const bot = new Bot(env.BOT_TOKEN);
    const controller = new AgentController();

    // Whitelist guard middleware
    bot.use(TelegramInputHandler.validateWhitelist);

    // Handle incoming text 
    bot.on('message:text', async (ctx) => {
        controller.processTelegramMessage(ctx).catch(console.error);
    });

    bot.on('message:document', async (ctx) => {
        try {
            const text = await MediaHandler.handleDocument(ctx);
            if (text) {
                await controller.processMediaMessage(ctx, text, false);
            }
        } catch (e: any) {
            console.error('Error handling document:', e);
            await ctx.reply(`⚠️ Falha ao processar arquivo: ${e.message}`);
        }
    });

    bot.on(['message:voice', 'message:audio'], async (ctx) => {
        const typingInterval = setInterval(() => {
            ctx.replyWithChatAction('record_voice').catch(() => {});
        }, 4000);
        
        try {
            await ctx.replyWithChatAction('record_voice').catch(() => {});
            const audioData = await MediaHandler.handleAudio(ctx);
            if (audioData) {
               await controller.processMediaMessage(ctx, audioData.text, audioData.requires_audio_reply);
            }
        } catch (e: any) {
            console.error('Error handling audio:', e);
            await ctx.reply(`⚠️ Falha ao processar o áudio: ${e.message}`);
        } finally {
            clearInterval(typingInterval);
        }
    });

    bot.catch((err) => {
        console.error(`Error for ${err.ctx.update.update_id}:`, err.error);
    });

    bot.start({
        onStart: (botInfo) => {
            console.log(`Jarvis Polling Started as @${botInfo.username}...`);
        }
    });

    // Graceful stop
    process.once('SIGINT', () => bot.stop());
    process.once('SIGTERM', () => bot.stop());
}

bootstrap().catch(console.error);
