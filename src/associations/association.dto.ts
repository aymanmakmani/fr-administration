import { ApiProperty } from '@nestjs/swagger';
import { Member } from './association.member.js';

export class AssociationDTO {
  @ApiProperty({ example: 'Club Informatique', type: String })
  name: string;

  @ApiProperty({ type: [Member] })
  members: Member[];
}
