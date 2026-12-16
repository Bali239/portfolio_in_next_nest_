import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { AdminAuthGuard } from '../auth/auth.guard.js';

@Controller('api/admin/uploads')
@UseGuards(AdminAuthGuard)
export class UploadsController {
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 }, storage: diskStorage({ destination: './uploads', filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`) }), fileFilter: (_req, file, cb) => cb(null, /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/.test(file.mimetype)) }))
  upload(@UploadedFile() file?: Express.Multer.File) { if (!file) throw new BadRequestException('Only JPG, PNG, WEBP, GIF, and PDF files up to 10MB are allowed'); return { url: `/uploads/${file.filename}`, provider: 'local', providerId: file.filename, mimeType: file.mimetype, size: file.size }; }
}
