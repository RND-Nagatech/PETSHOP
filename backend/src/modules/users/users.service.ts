import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { AuditService } from '../audit/audit.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole, UserRoleDocument } from './schemas/user-role.schema';

export const menuPermissions = [
  { key: 'dashboard', label: 'Dashboard', group: 'Dashboard' },
  { key: 'bookings', label: 'Booking Grooming', group: 'Operasional' },
  { key: 'groomings', label: 'Grooming (Layanan)', group: 'Master Data' },
  { key: 'groomers', label: 'Groomer', group: 'Master Data' },
  { key: 'customers', label: 'Hewan & Customer', group: 'Master Data' },
  { key: 'orders', label: 'Penjualan (POS)', group: 'Penjualan' },
  { key: 'products', label: 'Produk', group: 'Produk & Stok' },
  { key: 'suppliers', label: 'Supplier', group: 'Produk & Stok' },
  { key: 'purchases', label: 'Pembelian', group: 'Pembelian' },
  { key: 'reports', label: 'Laporan', group: 'Laporan & Keuangan' },
  { key: 'finance', label: 'Keuangan', group: 'Laporan & Keuangan' },
  { key: 'promotions', label: 'Promo & Diskon', group: 'Marketing' },
  { key: 'notifications', label: 'Notifikasi', group: 'Operasional' },
  { key: 'reminders', label: 'Pengingat', group: 'Operasional' },
  { key: 'settings', label: 'Pengaturan', group: 'Pengaturan' },
] as const;

const allAccess = Object.fromEntries(
  menuPermissions.map((menu) => [menu.key, true]),
);
const noSettingsAccess = Object.fromEntries(
  menuPermissions.map((menu) => [menu.key, menu.key !== 'settings']),
);

const defaultRoles = [
  {
    name: 'Owner',
    description: 'Akses penuh ke semua menu dan pengaturan sistem.',
    permissions: allAccess,
  },
  {
    name: 'Kasir',
    description: 'Mengelola transaksi penjualan, booking, dan data customer.',
    permissions: { ...noSettingsAccess, reports: false, finance: false },
  },
  {
    name: 'Groomer',
    description: 'Mengelola layanan grooming dan jadwal booking.',
    permissions: {
      dashboard: true,
      bookings: true,
      groomings: true,
      customers: true,
      reminders: true,
    },
  },
  {
    name: 'Staf Stok',
    description: 'Mengelola data produk dan stok.',
    permissions: { dashboard: true, products: true, reports: true },
  },
  {
    name: 'Marketing',
    description: 'Mengelola promo, banner, dan diskon.',
    permissions: { dashboard: true, promotions: true, reports: true },
  },
  {
    name: 'Viewer',
    description: 'Hanya dapat melihat data sesuai izin yang diberikan.',
    permissions: { dashboard: true },
  },
];

type UserLike = User & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};
type RoleLike = UserRole & {
  _id?: unknown;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

function documentId(value: { _id?: unknown; id?: string }) {
  if (typeof value.id === 'string') return value.id;
  const maybeObjectId = value._id as { toString?: () => string } | undefined;
  return maybeObjectId?.toString?.() ?? '';
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(UserRole.name)
    private readonly roleModel: Model<UserRoleDocument>,
    private readonly auditService: AuditService,
  ) { }

  async findAll(search?: string) {
    const filter: Record<string, unknown> = {
      status_delete: false,
      roles: { $ne: 'Customer' },
    };
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [
        { username: re },
        { email: re },
        { fullName: re },
        { roles: re },
      ];
    }

    const users = await this.userModel
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean<UserLike[]>();
    return users.map((user) => this.toUserResponse(user));
  }

  async create(dto: CreateUserDto, actorId?: string) {
    await this.ensureRoleExists(dto.role);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      fullName: dto.fullName?.trim() || dto.username,
      username: dto.username.trim(),
      email: dto.email.trim().toLowerCase(),
      passwordHash,
      roles: [dto.role],
      permissions: dto.permissions ?? {},
      isActive: dto.isActive ?? true,
      status_delete: false,
    });
    await this.auditService.log({
      actorId,
      action: 'user.created',
      resource: 'users',
      resourceId: user.id,
      meta: { username: user.username, role: dto.role },
    });
    return this.toUserResponse(user.toObject());
  }

  async update(id: string, dto: UpdateUserDto, actorId?: string) {
    const user = await this.userModel
      .findOne({ _id: id, status_delete: false })
      .select('+passwordHash');
    if (!user) throw new NotFoundException('User tidak ditemukan');
    if (dto.role) await this.ensureRoleExists(dto.role);

    if (dto.username !== undefined) user.username = dto.username.trim();
    if (dto.email !== undefined) user.email = dto.email.trim().toLowerCase();
    if (dto.fullName !== undefined)
      user.fullName = dto.fullName.trim() || user.username;
    if (dto.role !== undefined) user.roles = [dto.role];
    if (dto.permissions !== undefined) user.permissions = dto.permissions;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 10);
    await user.save();

    await this.auditService.log({
      actorId,
      action: 'user.updated',
      resource: 'users',
      resourceId: user.id,
      meta: { username: user.username },
    });
    return this.toUserResponse(user.toObject());
  }

  async softDelete(id: string, actorId?: string) {
    const user = await this.userModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: { status_delete: true, isActive: false, deletedAt: new Date() } },
      { new: true },
    );
    if (!user) throw new NotFoundException('User tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'user.deleted',
      resource: 'users',
      resourceId: user.id,
      meta: { username: user.username },
    });
    return this.toUserResponse(user.toObject());
  }

  async findRoles() {
    await this.ensureDefaultRoles();
    const roles = await this.roleModel
      .find({ status_delete: false })
      .sort({ createdAt: 1 })
      .lean<RoleLike[]>();
    return roles.map((role) => this.toRoleResponse(role));
  }

  async createRole(dto: CreateRoleDto, actorId?: string) {
    const exists = await this.roleModel.exists({
      name: dto.name.trim(),
      status_delete: false,
    });
    if (exists) throw new BadRequestException('Role sudah ada');
    const role = await this.roleModel.create({
      name: dto.name.trim(),
      description: dto.description ?? '',
      permissions: this.normalizePermissions(dto.permissions ?? {}),
      isActive: dto.isActive ?? true,
      status_delete: false,
    });
    await this.auditService.log({
      actorId,
      action: 'role.created',
      resource: 'mst_user_roles',
      resourceId: role.id,
      meta: { role: role.name },
    });
    return this.toRoleResponse(role.toObject());
  }

  async updateRole(id: string, dto: UpdateRoleDto, actorId?: string) {
    const role = await this.roleModel.findOne({
      _id: id,
      status_delete: false,
    });
    if (!role) throw new NotFoundException('Role tidak ditemukan');
    if (dto.name !== undefined) role.name = dto.name.trim();
    if (dto.description !== undefined) role.description = dto.description;
    if (dto.permissions !== undefined)
      role.permissions = this.normalizePermissions(dto.permissions);
    if (dto.isActive !== undefined) role.isActive = dto.isActive;
    await role.save();
    await this.auditService.log({
      actorId,
      action: 'role.updated',
      resource: 'mst_user_roles',
      resourceId: role.id,
      meta: { role: role.name },
    });
    return this.toRoleResponse(role.toObject());
  }

  async softDeleteRole(id: string, actorId?: string) {
    const role = await this.roleModel.findOneAndUpdate(
      { _id: id, status_delete: false },
      { $set: { status_delete: true, isActive: false, deletedAt: new Date() } },
      { new: true },
    );
    if (!role) throw new NotFoundException('Role tidak ditemukan');
    await this.auditService.log({
      actorId,
      action: 'role.deleted',
      resource: 'mst_user_roles',
      resourceId: role.id,
      meta: { role: role.name },
    });
    return this.toRoleResponse(role.toObject());
  }

  getPermissionMenus() {
    return menuPermissions;
  }

  private async ensureRoleExists(name: string) {
    await this.ensureDefaultRoles();
    const role = await this.roleModel.exists({
      name,
      status_delete: false,
      isActive: true,
    });
    if (!role) throw new BadRequestException('Role tidak valid');
  }

  private async ensureDefaultRoles() {
    const count = await this.roleModel.countDocuments({ status_delete: false });
    if (count > 0) return;
    await this.roleModel.insertMany(
      defaultRoles.map((role) => ({
        ...role,
        isActive: true,
        status_delete: false,
      })),
    );
  }

  private normalizePermissions(value: Record<string, boolean>) {
    return Object.fromEntries(
      menuPermissions.map((menu) => [menu.key, Boolean(value[menu.key])]),
    );
  }

  private toUserResponse(user: UserLike) {
    return {
      id: documentId(user),
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.roles?.[0] ?? 'Viewer',
      roles: user.roles ?? [],
      permissions: this.normalizePermissions(user.permissions ?? {}),
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private toRoleResponse(role: RoleLike) {
    return {
      id: documentId(role),
      name: role.name,
      description: role.description,
      permissions: this.normalizePermissions(role.permissions ?? {}),
      isActive: role.isActive,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}
