import { ApiProperty } from '@nestjs/swagger';

export class Member {
  @ApiProperty({ example: 'Doe', type: String })
  name: string;

  @ApiProperty({ example: 'Jane', type: String })
  firstname: string;

  @ApiProperty({ example: 23, type: Number })
  age: number;

  @ApiProperty({ example: 'President', type: String })
  role: string;
}
