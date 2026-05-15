import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AuditLog,
  AuditLogDocument,
} from '../../database/schemas/audit-log.schema';

@Injectable()
export class AuditService {
  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditModel: Model<AuditLogDocument>,
  ) {}

  async log(params: {
    actorId?: string;
    action: string;
    resource: string;
    resourceId: string;
    meta?: Record<string, unknown>;
    ipAddress?: string;
  }) {
    return this.auditModel.create({
      actorId: params.actorId ? new Types.ObjectId(params.actorId) : undefined,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      meta: params.meta,
      ipAddress: params.ipAddress,
    });
  }
}
