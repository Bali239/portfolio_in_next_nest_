import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AdminAuthGuard } from '../auth/auth.guard.js';
import { CloudinaryService } from './cloudinary.service.js';

@Controller('api/admin/uploads')
@UseGuards(AdminAuthGuard)
export class UploadsController {
  constructor(private readonly cloudinary: CloudinaryService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 }, storage: memoryStorage(), fileFilter: (_req, file, cb) => cb(null, /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/.test(file.mimetype)) }))
  async upload(@UploadedFile() file?: Express.Multer.File) { if (!file) throw new BadRequestException('Only JPG, PNG, WEBP, GIF, and PDF files up to 10MB are allowed'); const result = await this.cloudinary.upload(file.buffer, file.mimetype === 'application/pdf' ? 'raw' : 'image', file.originalname.replace(/\.[^.]+$/, '')); return { url: result.secure_url, provider: 'cloudinary', providerId: result.public_id, mimeType: file.mimetype, size: file.size }; }
}
