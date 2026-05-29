import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EventsGateway } from '../../gateways/events.gateway';
import { ListNotificationsDto } from './dto/list-notifications.dto';
import {
  AppNotification,
  AppNotificationDocument,
  NotificationSource,
  NotificationType,
} from './schemas/notification.schema';

export type CreateAppNotificationPayload = {
  type: NotificationType;
  source?: NotificationSource;
  title: string;
  message: string;
  resource?: string;
  resourceId?: string;
  payload?: Record<string, unknown>;
};

type NotificationWithId = AppNotification & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(AppNotification.name)
    private readonly notificationModel: Model<AppNotificationDocument>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async create(payload: CreateAppNotificationPayload) {
    const notification = await this.notificationModel.create({
      type: payload.type,
      source: payload.source ?? 'system',
      title: payload.title,
      message: payload.message,
      resource: payload.resource ?? '',
      resourceId: payload.resourceId ?? '',
      payload: payload.payload ?? {},
    });
    const response = this.toResponse(notification);
    this.eventsGateway.emit('notificationCreated', response);
    return response;
  }

  async findAll(query: ListNotificationsDto) {
    const filter: Record<string, unknown> = { status_delete: false };
    if (query.unreadOnly) filter.readAt = { $exists: false };

    const [items, unreadCount] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(20)
        .lean<NotificationWithId[]>(),
      this.notificationModel.countDocuments({
        status_delete: false,
        readAt: { $exists: false },
      }),
    ]);

    return {
      items: items.map((item) => this.toResponse(item)),
      unreadCount,
    };
  }

  async markRead(id: string) {
    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: id, status_delete: false },
        { $set: { readAt: new Date() } },
        { new: true },
      )
      .lean<NotificationWithId>();

    if (!notification) throw new NotFoundException('Notifikasi tidak ditemukan');
    return this.toResponse(notification);
  }

  async markAllRead() {
    await this.notificationModel.updateMany(
      { status_delete: false, readAt: { $exists: false } },
      { $set: { readAt: new Date() } },
    );
    return { unreadCount: 0 };
  }

  toResponse(notification: NotificationWithId) {
    return {
      id: notification.id ?? String(notification._id),
      type: notification.type,
      source: notification.source,
      title: notification.title,
      message: notification.message,
      resource: notification.resource,
      resourceId: notification.resourceId,
      payload: notification.payload ?? {},
      readAt: notification.readAt,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }
}
