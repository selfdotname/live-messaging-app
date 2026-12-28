import { ObjectId, type Collection, type Db } from "mongodb";
import type { User } from "../types.js";
export default class UserRepository {
    static db_: Db | undefined;
    static users: Collection<User> | undefined;
    static bindToDB(db: Db): void;
    static findByEmail(email: string | undefined): Promise<import("mongodb").WithId<User> | null>;
    static findByGoogleId(googleId: string): Promise<import("mongodb").WithId<User> | null>;
    static findById(id: string): Promise<import("mongodb").WithId<User> | null>;
    static save(user: User): Promise<ObjectId>;
}
//# sourceMappingURL=UserRepository.d.ts.map