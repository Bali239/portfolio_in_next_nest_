import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AdminAuthGuard } from '../auth/auth.guard.js';
import { ContentService } from './content.service.js';

type AdminRequest = Request & { user?: { _id: { toString(): string } } };

@Controller('api')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('content/:type') publicList(@Param('type') type: string) { return this.content.publicList(type); }

  @Get('admin/skills/categories') @UseGuards(AdminAuthGuard) skillCategories() { return this.content.listSkillCategories(); }
  @Get('admin/content/:type') @UseGuards(AdminAuthGuard) list(@Param('type') type: string, @Query() query: { search?: string; page?: number; limit?: number; published?: string; status?: string; category?: string; proficiency?: string; sortBy?: string; sortOrder?: string }) { return this.content.list(type, query); }
  @Get('admin/content/:type/:id') @UseGuards(AdminAuthGuard) get(@Param('type') type: string, @Param('id') id: string) { return this.content.get(type, id); }
  @Post('admin/content/:type') @UseGuards(AdminAuthGuard) create(@Req() req: AdminRequest, @Param('type') type: string, @Body() body: unknown) { return this.content.create(type, body, req.user!._id.toString()); }
  @Patch('admin/content/:type/:id') @UseGuards(AdminAuthGuard) update(@Req() req: AdminRequest, @Param('type') type: string, @Param('id') id: string, @Body() body: unknown) { return this.content.update(type, id, body, req.user!._id.toString()); }
  @Delete('admin/content/:type/:id') @UseGuards(AdminAuthGuard) remove(@Req() req: AdminRequest, @Param('type') type: string, @Param('id') id: string) { return this.content.remove(type, id, req.user!._id.toString()); }
}
