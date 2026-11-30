import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Minute } from './minute.entity.js';
import { MinuteInput } from './minute.input.js';
import { MinuteUpdate } from './minute.update.js';
import { MinutesService } from './minutes.service.js';

@ApiTags('minutes')
@Controller('minutes')
@UseGuards(AuthGuard('jwt'))
export class MinutesController {
  constructor(private readonly minutesService: MinutesService) {}

  @Get()
  @ApiOkResponse({ description: 'List of all minutes retrieved successfully.' })
  getAll(): Promise<Minute[]> {
    return this.minutesService.getAll();
  }

  @Get(':id')
  @ApiOkResponse({ description: 'The minute has been successfully retrieved.' })
  getById(@Param('id') id: string): Promise<Minute> {
    return this.minutesService.getById(Number(id));
  }

  @Post()
  @ApiCreatedResponse({ description: 'The minute has been successfully created.' })
  create(@Body() input: MinuteInput): Promise<Minute> {
    return this.minutesService.create(
      input.content,
      input.idVoters,
      input.date,
      input.idAssociation,
    );
  }

  @Put(':id')
  @ApiOkResponse({ description: 'The minute has been successfully updated.' })
  update(@Param('id') id: string, @Body() input: MinuteUpdate): Promise<Minute> {
    return this.minutesService.update(Number(id), input);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'The minute has been successfully deleted.' })
  remove(@Param('id') id: string): Promise<boolean> {
    return this.minutesService.remove(Number(id));
  }
}
