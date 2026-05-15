import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WhatsappLog,
  WhatsappLogDocument,
} from './schemas/whatsapp-log.schema';
import type { WhatsappLogType } from './whatsapp.types';

export function normalizePhone(input?: string): string {
  if (!input) throw new Error('Invalid phone');
  let s = input.replace(/\s|\-|\(|\)/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  if (s.startsWith('0')) s = '62' + s.slice(1);
  return s;
}

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  constructor(
    private readonly config: ConfigService,
    @InjectModel(WhatsappLog.name)
    private readonly whatsappLogModel: Model<WhatsappLogDocument>,
  ) {}

  async sendText(
    target: string,
    message: string,
    meta?: { type?: WhatsappLogType; customerId?: string; petId?: string },
  ) {
    const token = this.config.get<string>('FONNTE_TOKEN');
    const base =
      this.config.get<string>('FONNTE_BASE_URL') || 'https://api.fonnte.com';
    if (!token) throw new Error('FONNTE_TOKEN not configured');
    if (!target) throw new Error('target phone is required');

    const phone = normalizePhone(target);
    const url = `${base.replace(/\/$/, '')}/send`;

    const body = new URLSearchParams();
    body.append('target', phone);
    body.append('message', message);

    const log = await this.whatsappLogModel.create({
      type: meta?.type ?? 'manual',
      customerId: meta?.customerId,
      petId: meta?.petId,
      phone,
      message,
      provider: 'fonnte',
      status: 'pending',
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: controller.signal,
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        this.logger.warn(`Fonnte error ${res.status} ${JSON.stringify(json)}`);
        await this.whatsappLogModel.updateOne(
          { _id: log._id },
          {
            $set: {
              providerResponse: json,
              status: 'failed',
              errorMessage: json?.message || `Fonnte API error ${res.status}`,
            },
          },
        );
        throw new Error(json?.message || `Fonnte API error ${res.status}`);
      }

      await this.whatsappLogModel.updateOne(
        { _id: log._id },
        {
          $set: {
            providerResponse: json,
            status: 'sent',
            sentAt: new Date(),
          },
        },
      );

      return { phone, providerResponse: json };
    } catch (err) {
      await this.whatsappLogModel.updateOne(
        { _id: log._id },
        {
          $set: {
            status: 'failed',
            errorMessage:
              err instanceof Error ? err.message : 'Unknown WhatsApp error',
          },
        },
      );
      this.logger.error('Failed to send WhatsApp', err as any);
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  normalizePhone(input?: string) {
    return normalizePhone(input);
  }
}
