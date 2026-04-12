import db from './db';
import { Conversation } from '../types';

export class ConversationRepository {
  public create(conversation: Conversation): void {
    const stmt = db.prepare('INSERT OR IGNORE INTO conversations (id, user_id, provider) VALUES (?, ?, ?)');
    stmt.run(conversation.id, conversation.userId, conversation.provider);
  }

  public getById(id: string): Conversation | undefined {
    const stmt = db.prepare('SELECT id, user_id as userId, provider FROM conversations WHERE id = ?');
    return stmt.get(id) as Conversation | undefined;
  }
}
