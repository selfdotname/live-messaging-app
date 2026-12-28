import cookieParser from "cookie-parser";
import express from "express";
import { ObjectId } from "mongodb";
import { REACT } from "./constants.js";
import ChatRepository from "./db/ChatRepository.js";
import MessageRepository from "./db/MessageRepository.js";
import UserRepository from "./db/UserRepository.js";
import { handleNoUser, handlePushConversationsToRecipient, handlePushMessageToUsers, handleServeHtmlSkeleton } from "./lib/handlers.js";
import { initMongoDB, initOAuth } from "./lib/init.js";
import path from "node:path";
const app = express();
const oauth = initOAuth();
const client = initMongoDB();
const db = client.db("chat_app");
const devMetric = { numOfHits: 0 };
UserRepository.bindToDB(db);
ChatRepository.bindToDB(db);
MessageRepository.bindToDB(db);
app.use((req, _, next) => {
    devMetric.numOfHits++;
    console.log("(" + devMetric.numOfHits + ") " + req.method + " -> " + req.url + " -> " + new Date().toISOString());
    next();
});
app.use(express.static(path.join(process.cwd(), "public")));
app.get("/auth/google", async (_, res) => {
    const authUrl = await oauth.getAuthRequestUri();
    res.redirect(authUrl);
});
app.get("/auth/google/callback", async (req, res) => {
    const code = req.query.code;
    if (typeof code != "string")
        return; // requires a handler
    const { accessToken } = await oauth.getAccessTokenResponse(code);
    const profile = await oauth.getUserProfile(accessToken);
    const user = await UserRepository.findByGoogleId(profile.id);
    if (!user)
        return await handleNoUser(req, res, profile);
    res.cookie("session", user._id.toString(), { httpOnly: true });
    if (REACT == "/")
        return res.redirect("/chats");
    res.redirect(REACT + "/chats");
});
app.get("/logout", (_, res) => {
    res.cookie("session", null, { httpOnly: true, maxAge: 1000 * 60 * 60 * -1 });
    res.redirect(REACT);
});
app.get("/", (_, res) => {
    if (REACT == "/")
        return handleServeHtmlSkeleton(res);
    res.redirect(REACT);
});
// GUARD! ------------------------------------------------------------------------------------
app.use(cookieParser(), async (req, res, next) => {
    const _id = req.cookies.session;
    if (typeof _id != "string")
        return res.redirect(REACT);
    const user = await UserRepository.findById(_id);
    if (!user)
        return res.redirect(REACT);
    next();
});
app.get("/api/is-user", cookieParser(), async (req, res) => {
    const recipientEmail = req.query.email;
    if (typeof recipientEmail != "string")
        return; // email is wrong type
    const _id = req.cookies.session;
    const user = await UserRepository.findById(_id);
    if (user.email == recipientEmail)
        return res.json({ isUser: false });
    const recipient = await UserRepository.findByEmail(recipientEmail);
    if (!recipient)
        return res.json({ isUser: false });
    res.json({ isUser: true, recipientId: recipient._id });
});
app.get("/api/user", async (req, res) => {
    const _id = req.cookies.session;
    const user = await UserRepository.findById(_id);
    res.json(user);
});
app.post("/api/chat", express.json(), cookieParser(), async (req, res) => {
    const recipientId = req.body.recipientId;
    if (typeof recipientId != "string")
        return res.json({ chatId: null });
    const _id = req.cookies.session;
    const chat = await ChatRepository.findByParticipants(recipientId, _id);
    if (chat)
        return res.json({ chatId: chat._id });
    const newChat = await ChatRepository.save({ participants: [new ObjectId(recipientId), new ObjectId(_id)] });
    res.json({ chatId: newChat.insertedId });
});
app.get("/api/conversation", async (req, res) => {
    const chatId = req.query.chatId;
    if (typeof chatId != "string")
        return; // unhandled
    const _id = req.cookies.session;
    const conversation = await ChatRepository.findConversation(chatId, _id);
    res.json(conversation);
});
app.get("/api/conversations", async (req, res) => {
    const _id = req.cookies.session;
    const conversations = await ChatRepository.findConversations(_id);
    res.json(conversations);
});
app.post("/api/message", express.json(), async (req, res) => {
    const { message, chatId } = req.body;
    if (typeof message != "string" || typeof chatId != "string")
        return res.json({ isSuccess: false }); // unhandled
    const _id = req.cookies.session;
    const newMessage = { message, timestamp: Date.now(), chatId: new ObjectId(chatId), senderId: new ObjectId(_id) };
    await MessageRepository.save(newMessage);
    handlePushMessageToUsers(chatId, newMessage);
    const result = await ChatRepository.findOtherRecipient(chatId, _id);
    if (result)
        handlePushConversationsToRecipient(result.recipientId);
    res.json({ isSuccess: true });
});
// REACT FALLBACK
app.use((_, res) => {
    if (REACT == "/")
        return handleServeHtmlSkeleton(res);
    res.redirect(REACT);
});
app.listen(3000, () => console.log("http://localhost:3000"));
//# sourceMappingURL=app.js.map