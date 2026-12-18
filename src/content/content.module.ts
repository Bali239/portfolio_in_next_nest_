import { Module } from '@nestjs/common';
import { ActivityModule } from '../activity/activity.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ContentController } from './content.controller.js';
import { ContentService } from './content.service.js';

@Module({ imports: [ActivityModule, AuthModule], controllers: [ContentController], providers: [ContentService], exports: [ContentService] })
export class ContentModule {}
