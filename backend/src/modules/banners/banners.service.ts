import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { Banner, BannerDocument } from './schemas/banner.schema';

type BannerWithId = Banner & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

@Injectable()
export class BannersService {
  constructor(
    @InjectModel(Banner.name)
    private readonly bannerModel: Model<BannerDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll() {
    const banners = await this.bannerModel
      .find({ status_delete: false })
      .sort({ sort_order: 1, createdAt: -1 })
      .lean<BannerWithId[]>();
    return banners.map((banner) => this.toResponse(banner));
  }

  async findActive(limit = 5) {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const banners = await this.bannerModel
      .find({
        status_delete: false,
        status: 'active',
        $and: [
          {
            $or: [
              { starts_at: { $exists: false } },
              { starts_at: null },
              { starts_at: { $lte: now } },
            ],
          },
          {
            $or: [
              { ends_at: { $exists: false } },
              { ends_at: null },
              // Date inputs from admin are stored at 00:00; keep banners
              // visible for the whole selected end date.
              { ends_at: { $gte: startOfToday } },
            ],
          },
        ],
      })
      .sort({ sort_order: 1, createdAt: -1 })
      .limit(limit)
      .lean<BannerWithId[]>();
    return banners.map((banner) => this.toResponse(banner));
  }

  async create(dto: CreateBannerDto, actorId?: string) {
    const banner = await this.bannerModel.create(this.toWritePayload(dto));
    await this.auditService.log({
      actorId,
      action: 'banner.created',
      resource: 'mst_banners',
      resourceId: banner.id,
      meta: { title: banner.title },
    });
    return this.toResponse(banner);
  }

  async update(id: string, dto: UpdateBannerDto, actorId?: string) {
    const banner = await this.bannerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: this.toWritePayload(dto) },
      { new: true },
    );
    if (!banner) throw new NotFoundException('Banner tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'banner.updated',
      resource: 'mst_banners',
      resourceId: banner.id,
      meta: { title: banner.title },
    });
    return this.toResponse(banner);
  }

  async softDelete(id: string, actorId?: string) {
    const banner = await this.bannerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      {
        $set: {
          status_delete: true,
          status: 'inactive',
          deletedAt: new Date(),
        },
      },
      { new: true },
    );
    if (!banner) throw new NotFoundException('Banner tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'banner.deleted',
      resource: 'mst_banners',
      resourceId: banner.id,
      meta: { title: banner.title },
    });
    return this.toResponse(banner);
  }

  private toWritePayload(dto: CreateBannerDto | UpdateBannerDto) {
    return {
      ...dto,
      subtitle: dto.subtitle ?? '',
      cta_text: dto.cta_text ?? '',
      cta_type: dto.cta_type ?? 'none',
      cta_target: dto.cta_target ?? '',
      sort_order: dto.sort_order ?? 0,
      starts_at: this.toStartOfDay(dto.starts_at),
      ends_at: this.toEndOfDay(dto.ends_at),
      status: dto.status ?? 'active',
    };
  }

  private toStartOfDay(value?: string | Date) {
    if (!value) return undefined;
    const date = new Date(value);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private toEndOfDay(value?: string | Date) {
    if (!value) return undefined;
    const date = new Date(value);
    date.setHours(23, 59, 59, 999);
    return date;
  }

  private toResponse(banner: BannerWithId) {
    return {
      id: banner.id ?? String(banner._id),
      title: banner.title,
      subtitle: banner.subtitle,
      image_path: banner.image_path,
      cta_text: banner.cta_text,
      cta_type: banner.cta_type,
      cta_target: banner.cta_target,
      sort_order: banner.sort_order,
      starts_at: banner.starts_at,
      ends_at: banner.ends_at,
      status: banner.status,
      status_delete: banner.status_delete,
      createdAt: banner.createdAt,
      updatedAt: banner.updatedAt,
    };
  }
}
