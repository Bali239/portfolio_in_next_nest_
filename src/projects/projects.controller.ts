import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { projectInputSchema, projectSlugSchema, type ProjectInput } from './project.schemas.js';
import { ProjectsService } from './projects.service.js';

@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get('admin/all')
  findAllForAdmin(@Headers('x-admin-token') token: string) {
    this.authorize(token);
    return this.projectsService.findAllForAdmin();
  }

  @Post('admin')
  create(@Headers('x-admin-token') token: string, @Body({ schema: projectInputSchema }) project: ProjectInput) {
    this.authorize(token);
    return this.projectsService.create(project);
  }

  @Patch('admin/:id')
  update(@Headers('x-admin-token') token: string, @Param('id') id: string, @Body({ schema: projectInputSchema }) project: ProjectInput) {
    this.authorize(token);
    return this.projectsService.update(id, project);
  }

  @Delete('admin/:id')
  delete(@Headers('x-admin-token') token: string, @Param('id') id: string) {
    this.authorize(token);
    return this.projectsService.delete(id);
  }

  @Get(':slug')
  findOne(@Param('slug', { schema: projectSlugSchema }) slug: string) {
    return this.projectsService.findBySlug(slug);
  }

  private authorize(token?: string) {
    const configuredToken = process.env.ADMIN_API_TOKEN;
    if (!configuredToken || !token || token !== configuredToken) {
      throw new UnauthorizedException('A valid admin token is required');
    }
  }
}
