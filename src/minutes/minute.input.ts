import { ApiProperty } from '@nestjs/swagger';

export class MinuteInput {
  @ApiProperty({
    description: 'The content of the minute, including the accepted motions',
    example: 'The members accepted the annual budget.',
    type: String,
  })
  content: string;

  @ApiProperty({
    description: 'The ids of the voters who are members of the association',
    example: [1, 2, 3],
    type: [Number],
  })
  idVoters: number[];

  @ApiProperty({
    description: 'The date of the general assembly',
    example: '12/12/2021',
    type: String,
  })
  date: string;

  @ApiProperty({
    description: 'The id of the association',
    example: 1,
    type: Number,
  })
  idAssociation: number;
}
