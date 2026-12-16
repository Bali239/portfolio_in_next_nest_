import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivityLog, ActivityLogSchema } from './activity.schema.js';
import { ActivityService } from './activity.service.js';

@Module({ imports: [MongooseModule.forFeature([{ name: ActivityLog.name, schema: ActivityLogSchema }])], providers: [ActivityService], exports: [ActivityService] })
export class ActivityModule {}
