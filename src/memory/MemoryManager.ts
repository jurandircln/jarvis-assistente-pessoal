import { ConversationRepository } from './ConversationRepository';
import { MessageRepository } from './MessageRepository';
import { Conversation, Message } from '../types';

export class MemoryManager {
    private convRepo = new ConversationRepository();
    private msgRepo = new MessageRepository();

    public ensureConversation(conversation: Conversation) {
        this.convRepo.create(conversation);
    }

    public addMessage(conversationId: string, role: Message['role'], content: string) {
        this.msgRepo.add(conversationId, { role, content });
    }

    public getContext(conversationId: string, windowSize: number = 20): Message[] {
        return this.msgRepo.getByConversationId(conversationId, windowSize);
    }
}
