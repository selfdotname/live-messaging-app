import type { UserProfile } from "@openauth/google";
import type { Request, Response } from "express";
import type { Message } from "../types.js";
export declare function handleNoUser(_: Request, res: Response, profile: UserProfile): Promise<void>;
export declare function handleServeHtmlSkeleton(res: Response): void;
export declare function handlePushConversationsToRecipient(id: string): Promise<void>;
export declare function handlePushMessageToUsers(chatId: string, newMessage: Message): Promise<void>;
export declare function safeRedirectForReactProject(res: Response, path: string): Promise<void>;
//# sourceMappingURL=handlers.d.ts.map