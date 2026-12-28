import { ObjectId } from "mongodb";
class UserRepositoryError extends Error {
    name = "UserRepositoryError";
    constructor(message) {
        super(message);
    }
}
export default class UserRepository {
    static db_;
    static users;
    static bindToDB(db) {
        this.db_ = db;
        this.users = db.collection("users");
    }
    static async findByEmail(email) {
        if (!this.users)
            throw new UserRepositoryError("User repo not bound to db!");
        return await this.users.findOne({ email });
    }
    static async findByGoogleId(googleId) {
        if (!this.users)
            throw new UserRepositoryError("User repo not bound to db!");
        return await this.users.findOne({ googleId });
    }
    static async findById(id) {
        if (!this.users)
            throw new UserRepositoryError("User repo not bound to db!");
        return await this.users.findOne({ _id: new ObjectId(id) });
    }
    static async save(user) {
        if (!this.users)
            throw new UserRepositoryError("User repo not bound to db!");
        const { name, email, pictureUrl, googleId } = user;
        const result = await this.users.insertOne({ name, email, pictureUrl, googleId });
        return result.insertedId;
    }
}
//# sourceMappingURL=UserRepository.js.map