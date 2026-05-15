import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadsService {
  constructor(private readonly configService: ConfigService) {}

  toPublicPath(fileName: string) {
    return `/uploads/${fileName}`;
  }

  toPublicUrl(fileName: string) {
    const baseUrl = this.configService.getOrThrow<string>('upload.baseUrl');
    return `${baseUrl}/${fileName}`;
  }
}
