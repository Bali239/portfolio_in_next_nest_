import { Controller, Get, Param } from '@nestjs/common';
import { projectSlugSchema } from './project.schemas.js';
import { ProjectsService } from './projects.service.js';

@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug', { schema: projectSlugSchema }) slug: string) {
    return this.projectsService.findBySlug(slug);
  }
}
