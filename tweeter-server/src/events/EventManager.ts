
export interface FanOutWriteEvent extends CreatePostEvent {
  followerAliases: string[]
}

export interface CreatePostEvent {
  authorAlias: string,
  post: string,
  timestamp: number
}

export abstract class EventManager {
  private static instance: EventManager;

  static getInstance(): EventManager {
    if (!EventManager.instance) {
      const { AWSEventManager } = require("./aws/AWSEventManager");
      this.instance = new AWSEventManager();
    }
    return EventManager.instance;
  }

  abstract sendCreatePostEvent(event: CreatePostEvent): Promise<void>;
  abstract sendFanOutWriteEvent(event: FanOutWriteEvent): Promise<void>;
}
