import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { extname, resolve } from 'path';
import { randomUUID } from 'crypto';
import { UploadsService } from './uploads.service';

const MAX_UPLOAD_SIZE = 2 * 1024 * 1024;
const UPLOAD_DESTINATION = process.env.UPLOAD_DESTINATION ?? 'storage/uploads';

interface UploadedFileData {
  filename: string;
  mimetype: string;
  size: number;
}

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_UPLOAD_SIZE },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(new BadRequestException('File harus berupa gambar'), false);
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
          const fileData = file as { originalname?: unknown };
          const originalName =
            typeof fileData.originalname === 'string'
              ? fileData.originalname
              : '';
          cb(null, `${randomUUID()}${extname(originalName)}`);
        },
      }),
    }),
  )
  upload(@UploadedFile() file?: UploadedFileData) {
    if (!file) {
      throw new BadRequestException('Foto produk wajib diunggah');
    }

    return {
      success: true,
      message: 'Upload success',
      data: {
        fileName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
        path: this.uploadsService.toPublicPath(file.filename),
        url: this.uploadsService.toPublicUrl(file.filename),
      },
    };
  }
}
