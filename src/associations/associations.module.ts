import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { Association } from './association.entity.js';
import { AssociationsController } from './associations.controller.js';
import { AssociationsService } from './associations.service.js';
import { Role } from '../roles/role.entity.js';
import { Minute } from '../minutes/minute.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Association, Role, Minute]), UsersModule],
  controllers: [AssociationsController],
  providers: [AssociationsService],
})
export class AssociationsModule {}
