import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { CreateGroomingServiceDto } from './dto/create-grooming-service.dto';
import { ListGroomingServicesDto } from './dto/list-grooming-services.dto';
import { UpdateGroomingServiceDto } from './dto/update-grooming-service.dto';
import {
  GroomingService,
  GroomingServiceDocument,
} from './schemas/grooming-service.schema';

@Injectable()
export class GroomingsService {
  constructor(
    @InjectModel(GroomingService.name)
    private readonly serviceModel: Model<GroomingServiceDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: ListGroomingServicesDto) {
    const filter = this.buildFilter(query);
    const services = await this.serviceModel
      .find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    return services.map((service) => this.toResponse(service));
  }

  async getSummary() {
    const [total, active, packages, inactive] = await Promise.all([
      this.serviceModel.countDocuments(),
      this.serviceModel.countDocuments({ status: 'active' }),
      this.serviceModel.countDocuments({ category: 'package' }),
      this.serviceModel.countDocuments({ status: 'inactive' }),
    ]);
    return { total, active, packages, inactive };
  }

  async create(dto: CreateGroomingServiceDto, actorId?: string) {
    const service = await this.serviceModel.create({
      ...dto,
      description: dto.description ?? '',
      status: dto.status ?? 'active',
      isPackageEligible: dto.isPackageEligible ?? false,
      isPromoEligible: dto.isPromoEligible ?? true,
      galleryUrls: dto.galleryUrls ?? [],
      foto_layanan: dto.foto_layanan ?? '',
      internalNote: dto.internalNote ?? '',
      sortOrder: dto.sortOrder ?? 0,
    });

    await this.auditService.log({
      actorId,
      action: 'grooming_service.created',
      resource: 'mst_grooming_services',
      resourceId: service.id,
      meta: { name: service.name, category: service.category },
    });

    return this.toResponse(service);
  }

  async update(id: string, dto: UpdateGroomingServiceDto, actorId?: string) {
    const service = await this.serviceModel.findByIdAndUpdate(
      id,
      { $set: dto },
      { new: true },
    );
    if (!service) throw new NotFoundException('Grooming service not found');

    await this.auditService.log({
      actorId,
      action: 'grooming_service.updated',
      resource: 'mst_grooming_services',
      resourceId: service.id,
      meta: { name: service.name, category: service.category },
    });

    return this.toResponse(service);
  }

  async deactivate(id: string, actorId?: string) {
    const service = await this.serviceModel.findByIdAndUpdate(
      id,
      { $set: { status: 'inactive' } },
      { new: true },
    );
    if (!service) throw new NotFoundException('Grooming service not found');

    await this.auditService.log({
      actorId,
      action: 'grooming_service.deactivated',
      resource: 'mst_grooming_services',
      resourceId: service.id,
      meta: { name: service.name },
    });

    return this.toResponse(service);
  }

  private buildFilter(query: ListGroomingServicesDto) {
    const filter: Record<string, unknown> = {};
    if (query.category) filter.category = query.category;
    if (query.petType) filter.petType = query.petType;
    if (query.status) filter.status = query.status;
    if (query.search) {
      const pattern = new RegExp(query.search, 'i');
      filter.$or = [
        { name: pattern },
        { shortDescription: pattern },
        { description: pattern },
      ];
    }
    return filter;
  }

  private toResponse(
    service:
      | GroomingServiceDocument
      | (GroomingService & {
          _id?: unknown;
          createdAt?: Date;
          updatedAt?: Date;
        }),
  ) {
    const withMeta = service as GroomingService & {
      _id?: unknown;
      id?: string;
      createdAt?: Date;
      updatedAt?: Date;
    };
    const prices = service.prices ?? [];
    const startingPrice = prices.length
      ? Math.min(...prices.map((price) => price.price))
      : 0;
    return {
      id: withMeta.id ?? String(withMeta._id),
      name: service.name,
      category: service.category,
      petType: service.petType,
      shortDescription: service.shortDescription,
      description: service.description,
      durationMinutes: service.durationMinutes,
      pricingType: service.pricingType,
      prices,
      startingPrice,
      status: service.status,
      isPackageEligible: service.isPackageEligible,
      isPromoEligible: service.isPromoEligible,
      galleryUrls: service.galleryUrls,
      foto_layanan: service.foto_layanan,
      internalNote: service.internalNote,
      sortOrder: service.sortOrder,
      createdAt: withMeta.createdAt,
      updatedAt: withMeta.updatedAt,
    };
  }
}
