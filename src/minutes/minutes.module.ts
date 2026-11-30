import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { Minute } from './minute.entity.js';
import { MinutesController } from './minutes.controller.js';
import { MinutesService } from './minutes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Minute, User, Association])],
  controllers: [MinutesController],
  providers: [MinutesService],
  exports: [MinutesService],
})
export class MinutesModule {}
