import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service';
import { DeliveryQuoteDto } from './dto/delivery-quote.dto';
import {
  DeliveryCalculationMode,
  UpdateBusinessSettingsDto,
} from './dto/update-business-settings.dto';
import { UpdateGeneralSettingsDto } from './dto/update-general-settings.dto';
import {
  AppSetting,
  AppSettingDocument,
  SettingKey,
} from './schemas/app-setting.schema';

export interface GeneralSettings {
  storeName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  openingHours: string;
  logoUrl: string;
}

export interface BusinessSettings {
  enablePickupDelivery: boolean;
  freeDeliveryRadiusKm: number;
  deliveryCalculationMode: DeliveryCalculationMode;
  flatDeliveryFee: number;
  deliveryFeePerKm: number;
  minimumDeliveryFee: number;
}

type SettingsValue = GeneralSettings | BusinessSettings;

const defaultGeneralSettings: GeneralSettings = {
  storeName: 'PawCare Petshop & Grooming',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  city: '',
  province: '',
  postalCode: '',
  latitude: null,
  longitude: null,
  openingHours: '',
  logoUrl: '',
};

const defaultBusinessSettings: BusinessSettings = {
  enablePickupDelivery: true,
  freeDeliveryRadiusKm: 5,
  deliveryCalculationMode: 'flat_over_radius',
  flatDeliveryFee: 0,
  deliveryFeePerKm: 0,
  minimumDeliveryFee: 0,
};

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(AppSetting.name)
    private readonly settingModel: Model<AppSettingDocument>,
    private readonly auditService: AuditService,
  ) {}

  async getGeneral() {
    return this.getSetting<GeneralSettings>('general', defaultGeneralSettings);
  }

  async updateGeneral(dto: UpdateGeneralSettingsDto, actorId?: string) {
    const current = await this.getGeneral();
    const value: GeneralSettings = {
      ...current,
      ...this.cleanUndefined(dto),
      latitude: dto.latitude ?? current.latitude,
      longitude: dto.longitude ?? current.longitude,
    };
    const saved = await this.upsertSetting('general', value);
    await this.auditService.log({
      actorId,
      action: 'settings.general.updated',
      resource: 'mst_settings',
      resourceId: saved.id,
      meta: { storeName: value.storeName },
    });
    return saved.value;
  }

  async getBusiness() {
    return this.getSetting<BusinessSettings>(
      'business',
      defaultBusinessSettings,
    );
  }

  async updateBusiness(dto: UpdateBusinessSettingsDto, actorId?: string) {
    const current = await this.getBusiness();
    const value: BusinessSettings = {
      ...current,
      ...this.cleanUndefined(dto),
      freeDeliveryRadiusKm: this.nonNegative(
        dto.freeDeliveryRadiusKm ?? current.freeDeliveryRadiusKm,
      ),
      flatDeliveryFee: this.nonNegative(
        dto.flatDeliveryFee ?? current.flatDeliveryFee,
      ),
      deliveryFeePerKm: this.nonNegative(
        dto.deliveryFeePerKm ?? current.deliveryFeePerKm,
      ),
      minimumDeliveryFee: this.nonNegative(
        dto.minimumDeliveryFee ?? current.minimumDeliveryFee,
      ),
    };
    const saved = await this.upsertSetting('business', value);
    await this.auditService.log({
      actorId,
      action: 'settings.business.updated',
      resource: 'mst_settings',
      resourceId: saved.id,
      meta: {
        freeDeliveryRadiusKm: value.freeDeliveryRadiusKm,
        deliveryCalculationMode: value.deliveryCalculationMode,
      },
    });
    return saved.value;
  }

  async getMobileSettings() {
    const [general, business] = await Promise.all([
      this.getGeneral(),
      this.getBusiness(),
    ]);
    return { general, business };
  }

  async quoteDelivery(dto: DeliveryQuoteDto) {
    const settings = await this.getBusiness();
    return this.calculateDeliveryQuote(dto.distanceKm, settings);
  }

  calculateDeliveryQuote(distanceKm: number, settings: BusinessSettings) {
    const distance = Math.max(0, Number(distanceKm) || 0);
    const freeRadius = Math.max(0, settings.freeDeliveryRadiusKm || 0);
    const chargeableDistanceKm = Math.max(0, distance - freeRadius);
    const isFree = !settings.enablePickupDelivery || chargeableDistanceKm <= 0;
    let fee = 0;

    if (!isFree) {
      if (settings.deliveryCalculationMode === 'per_km_over_radius') {
        fee = Math.ceil(chargeableDistanceKm * settings.deliveryFeePerKm);
        fee = Math.max(fee, settings.minimumDeliveryFee || 0);
      } else {
        fee = settings.flatDeliveryFee || 0;
      }
    }

    return {
      enabled: settings.enablePickupDelivery,
      distanceKm: distance,
      freeDeliveryRadiusKm: freeRadius,
      chargeableDistanceKm,
      isFree,
      fee,
      currency: 'IDR',
      calculationMode: settings.deliveryCalculationMode,
    };
  }

  private async getSetting<T extends SettingsValue>(
    key: SettingKey,
    fallback: T,
  ) {
    const setting = await this.settingModel.findOne({ key }).lean();
    return { ...fallback, ...((setting?.value as Partial<T>) ?? {}) } as T;
  }

  private async upsertSetting(key: SettingKey, value: SettingsValue) {
    return this.settingModel.findOneAndUpdate(
      { key },
      { $set: { value } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  }

  private cleanUndefined<T extends object>(value: T) {
    return Object.fromEntries(
      Object.entries(value).filter(([, item]) => item !== undefined),
    ) as Partial<T>;
  }

  private nonNegative(value: number) {
    return Math.max(0, Number(value) || 0);
  }
}
