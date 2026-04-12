import { Context } from 'grammy';

export class TelegramOutputHandler {
    public async sendTyping(ctx: Context) {
        await ctx.replyWithChatAction('typing').catch(e => console.error("Typing action failed:", e));
    }
    
    public async sendResponse(ctx: Context, text: string) {
        if (text.length > 4000) {
           const chunks = text.match(/[\s\S]{1,4000}/g) || [];
           for (const chunk of chunks) {
               await ctx.reply(chunk, { parse_mode: 'Markdown' }).catch(e => {
                  console.error("Failed to send markdown, retrying without parse_mode", e);
                  ctx.reply(chunk).catch(console.error);
               });
           }
        } else {
            await ctx.reply(text, { parse_mode: 'Markdown' }).catch(e => {
                console.error("Failed to send markdown, retrying without parse_mode", e);
                ctx.reply(text).catch(console.error);
            });
        }
    }
}
