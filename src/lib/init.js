import { GoogleOAuth } from "@openauth/google";
import { MongoClient } from "mongodb";
import Pusher from "pusher";
import dotenv from 'dotenv';
import path from "node:path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
export function initOAuth() {
    try {
        return new GoogleOAuth({
            clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
            clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
            redirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
            scope: ["email", "profile", "openid"]
        });
    }
    catch {
        throw new Error("Failed to set up Google OAuth");
    }
}
export function initMongoDB() {
    try {
        return new MongoClient(process.env.MONGO_URI);
    }
    catch {
        throw new Error("Failed to connect to MongoDB");
    }
}
export function initPusher() {
    try {
        return new Pusher({
            appId: process.env.PUSHER_APP_ID,
            cluster: process.env.PUSHER_CLUSTER,
            key: process.env.PUSHER_KEY,
            secret: process.env.PUSHER_SECRET,
            // useTLS: true
        });
    }
    catch {
        throw new Error("Failed to set up Pusher");
    }
}
//# sourceMappingURL=init.js.map