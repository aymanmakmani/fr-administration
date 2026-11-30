import { ApiProperty } from '@nestjs/swagger';

export class MinuteUpdate {
  @ApiProperty({
    description: 'The updated content of the minute',
    example: 'The members accepted the updated annual budget.',
    required: false,
    type: String,
  })
  content?: string;

  @ApiProperty({
    description: 'The updated ids of the voters',
    example: [1, 2, 3],
    required: false,
    type: [Number],
  })
  idVoters?: number[];

  @ApiProperty({
    description: 'The updated date of the general assembly',
    example: '12/12/2021',
    required: false,
    type: String,
  })
  date?: string;

  @ApiProperty({
    description: 'The id of the association',
    example: 1,
    required: false,
    type: Number,
  })
  idAssociation?: number;
}
