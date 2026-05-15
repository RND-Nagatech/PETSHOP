import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateGroomerDto } from './dto/create-groomer.dto';
import { ListGroomersDto } from './dto/list-groomers.dto';
import { UpdateGroomerDto } from './dto/update-groomer.dto';
import { Groomer, GroomerDocument } from './schemas/groomer.schema';

@Injectable()
export class GroomersService {
  constructor(
    @InjectModel(Groomer.name)
    private readonly groomerModel: Model<GroomerDocument>,
  ) {}

  async findAll(query: ListGroomersDto) {
    const filter: Record<string, unknown> = { status_delete: false };
    if (query.search) {
      const re = new RegExp(query.search, 'i');
      filter.$or = [{ kode_groomer: re }, { nama_groomer: re }];
    }
    return this.groomerModel.find(filter).sort({ kode_groomer: 1 }).lean();
  }

  async create(dto: CreateGroomerDto) {
    const existing = await this.groomerModel
      .findOne({ kode_groomer: dto.kode_groomer, status_delete: false })
      .lean();
    if (existing) {
      throw new ConflictException(
        `Kode groomer '${dto.kode_groomer}' sudah digunakan`,
      );
    }

    // Check if there's a soft-deleted groomer with same kode — surface its id so FE can offer reactivation
    const deleted = await this.groomerModel
      .findOne({ kode_groomer: dto.kode_groomer, status_delete: true })
      .lean();
    if (deleted) {
      throw new ConflictException(
        JSON.stringify({
          type: 'SOFT_DELETED',
          id: String(deleted._id),
          kode: dto.kode_groomer,
        }),
      );
    }

    const groomer = await this.groomerModel.create(dto);
    return groomer.toObject();
  }

  async reactivate(id: string, nama_groomer: string) {
    const groomer = await this.groomerModel.findOneAndUpdate(
      { _id: id, status_delete: true },
      { $set: { status_delete: false, nama_groomer } },
      { new: true },
    );
    if (!groomer)
      throw new NotFoundException('Groomer tidak ditemukan atau sudah aktif');
    return groomer.toObject();
  }

  async update(id: string, dto: UpdateGroomerDto) {
    if (dto.kode_groomer) {
      const conflict = await this.groomerModel
        .findOne({
          _id: { $ne: id },
          kode_groomer: dto.kode_groomer,
          status_delete: false,
        })
        .lean();
      if (conflict) {
        throw new ConflictException(
          `Kode groomer '${dto.kode_groomer}' sudah digunakan`,
        );
      }
    }
    const groomer = await this.groomerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: dto },
      { new: true },
    );
    if (!groomer) throw new NotFoundException('Groomer tidak ditemukan');
    return groomer.toObject();
  }

  async softDelete(id: string) {
    const groomer = await this.groomerModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: { status_delete: true } },
      { new: true },
    );
    if (!groomer) throw new NotFoundException('Groomer tidak ditemukan');
    return groomer.toObject();
  }
}
