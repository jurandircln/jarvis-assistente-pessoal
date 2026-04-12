import db from './db';
import { Message } from '../types';

export class MessageRepository {
  public add(conversationId: string, message: Message): void {
    const stmt = db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)');
    stmt.run(conversationId, message.role, message.content);
  }

  public getByConversationId(conversationId: string, limit: number = 50): Message[] {
    const stmt = db.prepare(`
      SELECT role, content 
      FROM messages 
      WHERE conversation_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    // Reverse because we queried DESC to get latest `limit`
    const rows = stmt.all(conversationId, limit) as any[];
    return rows.reverse().map(r => ({ role: r.role, content: r.content }));
  }
}
