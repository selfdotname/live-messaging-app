import path from "node:path";
import { ENV, REACT } from "../constants.js";
import ChatRepository from "../db/ChatRepository.js";
import UserRepository from "../db/UserRepository.js";
import { initPusher } from "./init.js";
const pusher = initPusher();
export async function handleNoUser(_, res, profile) {
    const user = { name: profile.name, email: profile.email, pictureUrl: profile.picture, googleId: profile.id };
    const userId = await UserRepository.save(user);
    if (!userId)
        return;
    res.cookie("session", userId.toString(), { httpOnly: true });
    safeRedirectForReactProject(res, "/chats");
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
export async function safeRedirectForReactProject(res, path) {
    if (ENV === "dev")
        return res.redirect(REACT + "/chats");
    res.redirect("/chats");
}
//# sourceMappingURL=handlers.js.map