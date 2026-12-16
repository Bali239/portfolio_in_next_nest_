import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller.js';
import { AdminAuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { Session, SessionSchema } from './session.schema.js';
import { User, UserSchema } from './user.schema.js';

@Module({ imports: [JwtModule.register({}), MongooseModule.forFeature([{ name: User.name, schema: UserSchema }, { name: Session.name, schema: SessionSchema }])], controllers: [AuthController], providers: [AuthService, AdminAuthGuard], exports: [AuthService, AdminAuthGuard, MongooseModule] })
export class AuthModule {}
