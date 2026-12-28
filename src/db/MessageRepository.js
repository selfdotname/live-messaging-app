import { ObjectId } from "mongodb";
class MessageRepositoryError extends Error {
    name = "MessageRepositoryError";
    constructor(message) {
        super(message);
    }
}
export default class MessageRepository {
    static db_;
    static messages;
    static bindToDB(db) {
        this.db_ = db;
        this.messages = db.collection("messages");
    }
    static async findByChatId(chatId) {
        if (!this.messages)
            throw new MessageRepositoryError("Message repo not bound to db!");
        return await this.messages.findOne({ chatId: new ObjectId(chatId) });
    }
    static async findByChatIdOrderedByTimestampAscending(chatId) {
        if (!this.messages)
            throw new MessageRepositoryError("Message repo not bound to db!");
        return await this.messages.aggregate([
            { $match: { chatId: new ObjectId(chatId) } },
            { $sort: { timestamp: 1 } }
        ]).toArray();
    }
    static async save(message) {
        if (!this.messages)
            throw new MessageRepositoryError("Message repo not bound to db!");
        return await this.messages.insertOne(message);
    }
}
//# sourceMappingURL=MessageRepository.js.map