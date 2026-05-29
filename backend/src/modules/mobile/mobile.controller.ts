import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { extname, resolve } from 'path';
import { randomUUID } from 'crypto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { MobileAddressDto } from './dto/mobile-address.dto';
import { MobileBookingDto } from './dto/mobile-booking.dto';
import { MobileCheckoutDto } from './dto/mobile-checkout.dto';
import { ListPesananDto } from '../pesanan/dto/list-pesanan.dto';
import { PesananService } from '../pesanan/pesanan.service';
import { MobilePetDto } from './dto/mobile-pet.dto';
import { UpdateMobileAddressDto } from './dto/update-mobile-address.dto';
import { UpdateMobileProfileDto } from './dto/update-mobile-profile.dto';
import { MobileService } from './mobile.service';

const MAX_UPLOAD_SIZE = 2 * 1024 * 1024;
const UPLOAD_DESTINATION = process.env.UPLOAD_DESTINATION ?? 'storage/uploads';

interface UploadedFileData {
  filename: string;
  mimetype: string;
  size: number;
}

@Controller('mobile')
export class MobileController {
  constructor(
    private readonly mobileService: MobileService,
    private readonly pesananService: PesananService,
  ) {}

  @Get('home')
  async home() {
    return {
      success: true,
      message: 'Mobile home data',
      data: await this.mobileService.getHome(),
    };
  }

  @Get('categories')
  async categories() {
    return {
      success: true,
      message: 'Mobile categories data',
      data: await this.mobileService.getCategories(),
    };
  }

  @Get('account')
  @UseGuards(JwtAuthGuard)
  async account(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Mobile account data',
      data: await this.mobileService.getAccount(userId),
    };
  }

  @Patch('account/profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateMobileProfileDto,
  ) {
    return {
      success: true,
      message: 'Profil berhasil diperbarui',
      data: await this.mobileService.updateProfile(userId, dto),
    };
  }

  @Patch('account/address')
  @UseGuards(JwtAuthGuard)
  async updateAddress(
    @CurrentUser('sub') userId: string,
    @Body() dto: UpdateMobileAddressDto,
  ) {
    return {
      success: true,
      message: 'Alamat berhasil diperbarui',
      data: await this.mobileService.updateAddress(userId, dto),
    };
  }

  @Post('account/addresses')
  @UseGuards(JwtAuthGuard)
  async createAddress(
    @CurrentUser('sub') userId: string,
    @Body() dto: MobileAddressDto,
  ) {
    return {
      success: true,
      message: 'Alamat berhasil ditambahkan',
      data: await this.mobileService.createAddress(userId, dto),
    };
  }

  @Patch('account/addresses/:addressId')
  @UseGuards(JwtAuthGuard)
  async updateAddressBookItem(
    @CurrentUser('sub') userId: string,
    @Param('addressId') addressId: string,
    @Body() dto: Partial<MobileAddressDto>,
  ) {
    return {
      success: true,
      message: 'Alamat berhasil diperbarui',
      data: await this.mobileService.updateAddressBookItem(
        userId,
        addressId,
        dto,
      ),
    };
  }

  @Patch('account/addresses/:addressId/primary')
  @UseGuards(JwtAuthGuard)
  async setPrimaryAddress(
    @CurrentUser('sub') userId: string,
    @Param('addressId') addressId: string,
  ) {
    return {
      success: true,
      message: 'Alamat utama berhasil diperbarui',
      data: await this.mobileService.setPrimaryAddress(userId, addressId),
    };
  }

  @Delete('account/addresses/:addressId')
  @UseGuards(JwtAuthGuard)
  async deleteAddress(
    @CurrentUser('sub') userId: string,
    @Param('addressId') addressId: string,
  ) {
    return {
      success: true,
      message: 'Alamat berhasil dihapus',
      data: await this.mobileService.deleteAddress(userId, addressId),
    };
  }

  @Post('account/pets')
  @UseGuards(JwtAuthGuard)
  async createPet(
    @CurrentUser('sub') userId: string,
    @Body() dto: MobilePetDto,
  ) {
    return {
      success: true,
      message: 'Hewan berhasil ditambahkan',
      data: await this.mobileService.createPet(userId, dto),
    };
  }

  @Patch('account/pets/:petId')
  @UseGuards(JwtAuthGuard)
  async updatePet(
    @CurrentUser('sub') userId: string,
    @Param('petId') petId: string,
    @Body() dto: Partial<MobilePetDto>,
  ) {
    return {
      success: true,
      message: 'Hewan berhasil diperbarui',
      data: await this.mobileService.updatePet(userId, petId, dto),
    };
  }

  @Delete('account/pets/:petId')
  @UseGuards(JwtAuthGuard)
  async deletePet(
    @CurrentUser('sub') userId: string,
    @Param('petId') petId: string,
  ) {
    return {
      success: true,
      message: 'Hewan berhasil dihapus',
      data: await this.mobileService.deletePet(userId, petId),
    };
  }

  @Get('pesanan')
  @UseGuards(JwtAuthGuard)
  async pesanan(
    @CurrentUser('sub') userId: string,
    @Query() query: ListPesananDto,
  ) {
    return {
      success: true,
      message: 'Data pesanan saya',
      data: await this.pesananService.findMine(userId, query),
    };
  }

  @Get('pesanan/:id')
  @UseGuards(JwtAuthGuard)
  async pesananDetail(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ) {
    return {
      success: true,
      message: 'Detail pesanan',
      data: await this.pesananService.findMineById(userId, id),
    };
  }

  @Post('pesanan/:id/payment-proof')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('paymentProof', {
      limits: { fileSize: MAX_UPLOAD_SIZE },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(
            new BadRequestException('Bukti transfer harus berupa gambar'),
            false,
          );
          return;
        }
        cb(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = resolve(process.cwd(), UPLOAD_DESTINATION);
          mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${randomUUID()}${extname(file.originalname ?? '')}`);
        },
      }),
    }),
  )
  async uploadPesananPaymentProof(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @UploadedFile() file?: UploadedFileData,
  ) {
    return {
      success: true,
      message: 'Bukti pembayaran berhasil diunggah',
      data: await this.pesananService.uploadMinePaymentProof(
        userId,
        id,
        file?.filename ? `/uploads/${file.filename}` : '',
      ),
    };
  }

  @Get('booking-options')
  @UseGuards(JwtAuthGuard)
  async bookingOptions(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Mobile booking options',
      data: await this.mobileService.getBookingOptions(userId),
    };
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('paymentProof', {
      limits: { fileSize: MAX_UPLOAD_SIZE },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(
            new BadRequestException('Bukti transfer harus berupa gambar'),
            false,
          );
          return;
        }
        cb(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = resolve(process.cwd(), UPLOAD_DESTINATION);
          mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${randomUUID()}${extname(file.originalname ?? '')}`);
        },
      }),
    }),
  )
  async createBooking(
    @CurrentUser('sub') userId: string,
    @Body() dto: MobileBookingDto,
    @UploadedFile() file?: UploadedFileData,
  ) {
    const normalizedDto = this.normalizeBookingDto(dto);
    return {
      success: true,
      message: 'Booking berhasil dibuat',
      data: await this.mobileService.createBooking(
        userId,
        normalizedDto,
        file?.filename ? `/uploads/${file.filename}` : '',
      ),
    };
  }

  @Get('bookings')
  @UseGuards(JwtAuthGuard)
  async myBookings(@CurrentUser('sub') userId: string) {
    return {
      success: true,
      message: 'Data booking saya',
      data: await this.mobileService.getMyBookings(userId),
    };
  }

  @Get('bookings/:id')
  @UseGuards(JwtAuthGuard)
  async myBookingDetail(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ) {
    return {
      success: true,
      message: 'Detail booking',
      data: await this.mobileService.getMyBookingDetail(userId, id),
    };
  }

  @Post('bookings/:id/payment-proof')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('paymentProof', {
      limits: { fileSize: MAX_UPLOAD_SIZE },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(
            new BadRequestException('Bukti transfer harus berupa gambar'),
            false,
          );
          return;
        }
        cb(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = resolve(process.cwd(), UPLOAD_DESTINATION);
          mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${randomUUID()}${extname(file.originalname ?? '')}`);
        },
      }),
    }),
  )
  async uploadBookingPaymentProof(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @UploadedFile() file?: UploadedFileData,
  ) {
    return {
      success: true,
      message: 'Bukti pembayaran booking berhasil diunggah',
      data: await this.mobileService.uploadMyBookingPaymentProof(
        userId,
        id,
        file?.filename ? `/uploads/${file.filename}` : '',
      ),
    };
  }

  private normalizeBookingDto(dto: MobileBookingDto): MobileBookingDto {
    const rawServices = (dto as unknown as { services?: unknown }).services;
    if (typeof rawServices !== 'string') return dto;

    try {
      return {
        ...dto,
        services: JSON.parse(rawServices) as MobileBookingDto['services'],
      };
    } catch {
      throw new BadRequestException('Format layanan booking tidak valid');
    }
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('paymentProof', {
      limits: { fileSize: MAX_UPLOAD_SIZE },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(
            new BadRequestException('Bukti transfer harus berupa gambar'),
            false,
          );
          return;
        }
        cb(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = resolve(process.cwd(), UPLOAD_DESTINATION);
          mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          cb(null, `${randomUUID()}${extname(file.originalname ?? '')}`);
        },
      }),
    }),
  )
  async checkout(
    @CurrentUser('sub') userId: string,
    @Body() dto: MobileCheckoutDto,
    @UploadedFile() file?: UploadedFileData,
  ) {
    return {
      success: true,
      message: 'Pesanan berhasil dibuat',
      data: await this.mobileService.checkout(
        userId,
        dto,
        file?.filename ? `/uploads/${file.filename}` : '',
      ),
    };
  }
}
