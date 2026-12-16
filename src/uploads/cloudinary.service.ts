import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  private configured = false;

  constructor(private readonly config: ConfigService) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
      this.configured = true;
    }
  }

  upload(buffer: Buffer, resourceType: 'image' | 'raw', originalName: string): Promise<UploadApiResponse> {
    if (!this.configured) throw new ServiceUnavailableException('Cloudinary storage is not configured');
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: this.config.get<string>('CLOUDINARY_FOLDER') ?? 'portfolio', resource_type: resourceType, public_id: originalName.replace(/[^a-z0-9-_]/gi, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '') || undefined, use_filename: false, unique_filename: true, overwrite: false }, (error, result) => error || !result ? reject(error ?? new Error('Cloudinary upload failed')) : resolve(result));
      stream.end(buffer);
    });
  }
}
