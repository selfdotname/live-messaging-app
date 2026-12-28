import { type Collection, type Db } from "mongodb";
import type { Message } from "../types.js";
export default class MessageRepository {
    static db_: Db | undefined;
    static messages: Collection<Message> | undefined;
    static bindToDB(db: Db): void;
    static findByChatId(chatId: string): Promise<import("mongodb").WithId<Message> | null>;
    static findByChatIdOrderedByTimestampAscending(chatId: string): Promise<Message[]>;
    static save(message: Message): Promise<import("mongodb").InsertOneResult<Message>>;
}
//# sourceMappingURL=MessageRepository.d.ts.map