import { type Collection, type Db } from "mongodb";
import type { Chat } from "../types.js";
export default class ChatRepository {
    static db_: Db | undefined;
    static chats: Collection<Chat> | undefined;
    static bindToDB(db: Db): void;
    static findByParticipants(...participants: string[]): Promise<import("mongodb").WithId<Chat> | null>;
    static save(chat: Chat): Promise<import("mongodb").InsertOneResult<Chat>>;
    static findOtherRecipient(chatId: string, yourId: string): Promise<import("bson").Document | undefined>;
    static findConversation(chatId: string, userId: string): Promise<Chat | undefined>;
    static findConversations(userId: string): Promise<import("bson").Document[]>;
}
//# sourceMappingURL=ChatRepository.d.ts.map