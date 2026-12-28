import { ObjectId } from "mongodb";
class ChatRepositoryError extends Error {
    name = "ChatRepositoryError";
    constructor(message) {
        super(message);
    }
}
export default class ChatRepository {
    static db_;
    static chats;
    static bindToDB(db) {
        this.db_ = db;
        this.chats = db.collection("chats");
    }
    static async findByParticipants(...participants) {
        if (!this.chats)
            throw new ChatRepositoryError("Chat repo not bound to db!");
        return await this.chats.findOne({ participants: { $all: participants.map(p => new ObjectId(p)) } });
    }
    static async save(chat) {
        if (!this.chats)
            throw new ChatRepositoryError("Chat repo not bound to db!");
        return await this.chats.insertOne(chat);
    }
    static async findOtherRecipient(chatId, yourId) {
        if (!this.chats)
            throw new ChatRepositoryError("Chat repo not bound to db!");
        return (await this.chats.aggregate([
            { $match: { _id: new ObjectId(chatId) } },
            { $unwind: "$participants" },
            { $match: { participants: { $ne: new ObjectId(yourId) } } },
            { $group: { _id: "$_id", recipientId: { $first: "$participants" } } }
        ]).toArray())[0];
    }
    static async findConversation(chatId, userId) {
        if (!this.chats)
            throw new ChatRepositoryError("Chat repo not bound to db!");
        return (await this.chats.aggregate([
            { $match: { _id: new ObjectId(chatId) } },
            {
                $lookup: {
                    from: "messages",
                    localField: "_id",
                    foreignField: "chatId",
                    as: "messages"
                }
            },
            { $set: { messages: { $sortArray: { input: "$messages", sortBy: { timestamp: 1 } } } } },
            { $unwind: "$participants" },
            { $match: { participants: { $ne: new ObjectId(userId) } } },
            {
                $lookup: {
                    from: "users",
                    localField: "participants",
                    foreignField: "_id",
                    as: "participants"
                }
            },
            { $unwind: "$participants" },
            { $set: { recipient: "$participants" } },
            { $unset: "participants" }
        ]).toArray())[0];
    }
    static async findConversations(userId) {
        if (!this.chats)
            throw new ChatRepositoryError("Chat repo not bound to db!");
        return await this.chats.aggregate([
            {
                $match: {
                    participants: {
                        $eq: new ObjectId(userId)
                    }
                }
            },
            {
                $unwind: "$participants"
            },
            {
                $match: {
                    participants: {
                        $ne: new ObjectId(userId)
                    }
                }
            },
            {
                $set: {
                    recipientId: "$participants"
                }
            },
            {
                $unset: "participants"
            },
            {
                $lookup: {
                    from: "users",
                    localField: "recipientId",
                    foreignField: "_id",
                    as: "recipient"
                }
            },
            {
                $unwind: "$recipient"
            },
            {
                $unset: "recipientId"
            },
            {
                $lookup: {
                    from: "messages",
                    foreignField: "chatId",
                    localField: "_id",
                    as: "messages"
                }
            },
            {
                $set: {
                    messages: {
                        $cond: [
                            { $lt: [{ $size: "$messages" }, 1] },
                            "$messages",
                            {
                                $sortArray: {
                                    input: "$messages",
                                    sortBy: {
                                        timestamp: -1
                                    }
                                }
                            }
                        ]
                    }
                }
            },
            {
                $set: {
                    messages: {
                        $cond: [
                            { $lt: [{ $size: "$messages" }, 1] },
                            null,
                            { $arrayElemAt: ["$messages", 0] }
                        ]
                    }
                }
            },
            {
                $set: {
                    lastMessage: "$messages"
                }
            },
            {
                $unset: "messages"
            }
        ]).toArray();
    }
}
//# sourceMappingURL=ChatRepository.js.map