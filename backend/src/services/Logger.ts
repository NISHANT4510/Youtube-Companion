import { EventLog } from '../models/EventLog';

export class Logger {
  static async logEvent(
    userId: string,
    eventType: 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE' | 'COMMENT' | 'REPLY' | 'AUTH',
    resource: 'VIDEO' | 'COMMENT' | 'NOTE' | 'USER',
    action: string,
    details: Record<string, any> = {}
  ): Promise<void> {
    try {
      await EventLog.create({
        userId,
        eventType,
        resource,
        action,
        details,
      });
    } catch (error) {
      console.error('Error logging event:', error);
    }
  }

  static async getEventLogs(userId: string, limit: number = 50): Promise<any[]> {
    try {
      return await EventLog.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();
    } catch (error) {
      console.error('Error fetching event logs:', error);
      return [];
    }
  }
}
