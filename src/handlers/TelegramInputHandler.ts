import { Context, NextFunction } from 'grammy';
import { env } from '../config/env';

export class TelegramInputHandler {
    public static async validateWhitelist(ctx: Context, next: NextFunction) {
        if (!ctx.from) return;
        const userId = String(ctx.from.id);
        
        if (env.TELEGRAM_ALLOWED_USER_IDS.includes(userId)) {
            await next();
        } else {
            console.warn(`[Security] Unauthorized access attempt from user ID: ${userId}`);
        }
    }
}
