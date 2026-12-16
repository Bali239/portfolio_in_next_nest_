import { Module } from '@nestjs/common';
import { ActivityModule } from '../activity/activity.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { DashboardController } from './dashboard.controller.js';

@Module({ imports: [AuthModule, ActivityModule], controllers: [DashboardController] })
export class DashboardModule {}
