import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AdminAuthGuard } from '../auth/auth.guard.js';
import { ActivityService } from '../activity/activity.service.js';
import { projectInputSchema, projectSlugSchema, type ProjectInput } from './project.schemas.js';
import { ProjectsService } from './projects.service.js';

@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService, private readonly activity: ActivityService) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get('admin/all')
  @UseGuards(AdminAuthGuard)
  findAllForAdmin() {
    return this.projectsService.findAllForAdmin();
  }

  @Post('admin')
  @UseGuards(AdminAuthGuard)
  async create(@Req() request: Request & { user?: { _id: { toString(): string } } }, @Body({ schema: projectInputSchema }) project: ProjectInput) {
    const created = await this.projectsService.create(project);
    await this.activity.record('created', 'project', request.user!._id.toString(), created.id);
    return created;
  }

  @Patch('admin/:id')
  @UseGuards(AdminAuthGuard)
  async update(@Req() request: Request & { user?: { _id: { toString(): string } } }, @Param('id') id: string, @Body({ schema: projectInputSchema }) project: ProjectInput) {
    const updated = await this.projectsService.update(id, project);
    await this.activity.record('updated', 'project', request.user!._id.toString(), updated.id);
    return updated;
  }

  @Delete('admin/:id')
  @UseGuards(AdminAuthGuard)
  async delete(@Req() request: Request & { user?: { _id: { toString(): string } } }, @Param('id') id: string) {
    const result = await this.projectsService.delete(id);
    await this.activity.record('deleted', 'project', request.user!._id.toString(), id);
    return result;
  }

  @Get(':slug')
  findOne(@Param('slug', { schema: projectSlugSchema }) slug: string) {
    return this.projectsService.findBySlug(slug);
  }
}
