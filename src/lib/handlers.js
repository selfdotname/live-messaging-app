import UserRepository from "../db/UserRepository.js";
import { REACT } from "../constants.js";
import path from "node:path";
import ChatRepository from "../db/ChatRepository.js";
import { initPusher } from "./init.js";
const pusher = initPusher();
export async function handleNoUser(_, res, profile) {
    const user = { name: profile.name, email: profile.email, pictureUrl: profile.picture, googleId: profile.id };
    const userId = await UserRepository.save(user);
    if (!userId)
        return;
    res.cookie("session", userId.toString(), { httpOnly: true });
    res.redirect(REACT + "/chats");
}
export function handleServeHtmlSkeleton(res) {
    const fPath = path.join(process.cwd(), "index.html");
    res.sendFile(fPath);
}
export async function handlePushConversationsToRecipient(id) {
    const conversation = await ChatRepository.findConversations(id);
    pusher.trigger("user-" + id, "new-conversation", conversation);
}
export async function handlePushMessageToUsers(chatId, newMessage) {
    pusher.trigger("chat-" + chatId, "new-message", newMessage);
}
//# sourceMappingURL=handlers.js.map