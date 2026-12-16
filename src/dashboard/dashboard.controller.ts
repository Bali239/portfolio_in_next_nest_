import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { AdminAuthGuard } from '../auth/auth.guard.js';
import { ActivityService } from '../activity/activity.service.js';

@Controller('api/admin/dashboard')
@UseGuards(AdminAuthGuard)
export class DashboardController {
  constructor(@InjectConnection() private readonly connection: Connection, private readonly activity: ActivityService) {}
  @Get()
  async overview() { const names = ['projects', 'skills', 'experience', 'education', 'certificates', 'achievements', 'services', 'testimonials']; const counts = await Promise.all(names.map(async (name) => [name, await this.connection.collection(name).countDocuments()] as const)); const projects = this.connection.collection('projects'); const [publishedProjects, activities] = await Promise.all([projects.countDocuments({ published: true }), this.activity.recent(8)]); return { counts: Object.fromEntries(counts), publishedProjects, recentActivities: activities }; }
}
