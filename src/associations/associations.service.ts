import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Equal, In, Repository } from 'typeorm';
import { Role } from '../roles/role.entity.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Association } from './association.entity.js';
import { AssociationDTO } from './association.dto.js';
import { Member } from './association.member.js';
import { Minute } from '../minutes/minute.entity.js';

@Injectable()
export class AssociationsService {
  constructor(
    @InjectRepository(Association)
    private readonly repository: Repository<Association>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Minute)
    private readonly minuteRepository: Repository<Minute>,
    private readonly usersService: UsersService,
  ) {}

  async getAll(): Promise<AssociationDTO[]> {
    const associations = await this.repository.find();
    return this.toDTOs(associations);
  }

  async getById(id: number): Promise<AssociationDTO> {
    const association = await this.getEntityById(id);
    return (await this.toDTOs([association]))[0];
  }

  private async getEntityById(id: number): Promise<Association> {
    const association = await this.repository.findOneBy({ id: Equal(id) });

    if (!association) {
      throw new HttpException(
        `Could not find an association with the id ${id}`,
        HttpStatus.NOT_FOUND,
      );
    }

    return association;
  }

  async getMembers(id: number): Promise<User[]> {
    return (await this.getEntityById(id)).users;
  }

  async getMinutes(
    id: number,
    sort?: string,
    order?: string,
  ): Promise<Minute[]> {
    await this.getEntityById(id);

    if (sort !== undefined && sort !== 'date') {
      throw new BadRequestException('The only supported sort field is date');
    }

    const direction = order?.toUpperCase() ?? 'ASC';
    if (direction !== 'ASC' && direction !== 'DESC') {
      throw new BadRequestException('The order must be ASC or DESC');
    }

    const minutes = await this.minuteRepository.find({
      where: { association: { id: Equal(id) } },
    });

    if (sort === 'date') {
      const factor = direction === 'ASC' ? 1 : -1;
      minutes.sort((left, right) => factor * (this.dateValue(left.date) - this.dateValue(right.date)));
    }

    return minutes;
  }

  async create(name: string, idUsers: number[] = []): Promise<AssociationDTO> {
    const users = await Promise.all(
      idUsers.map((userId) => this.usersService.getById(userId)),
    );
    const association = this.repository.create({ name, users });
    const savedAssociation = await this.repository.save(association);
    return (await this.toDTOs([savedAssociation]))[0];
  }

  async update(
    id: number,
    input: { name?: string; idUsers?: number[] },
  ): Promise<AssociationDTO> {
    const association = await this.getEntityById(id);

    if (input.name !== undefined) {
      association.name = input.name;
    }
    if (input.idUsers !== undefined) {
      association.users = await Promise.all(
        input.idUsers.map((userId) => this.usersService.getById(userId)),
      );
    }

    const savedAssociation = await this.repository.save(association);
    return (await this.toDTOs([savedAssociation]))[0];
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);

    if (result.affected) {
      return true;
    }

    throw new HttpException(
      `Could not find an association with the id ${id}`,
      HttpStatus.NOT_FOUND,
    );
  }

  private async toDTOs(associations: Association[]): Promise<AssociationDTO[]> {
    if (associations.length === 0) {
      return [];
    }

    const roles = await this.roleRepository.find({
      where: { idAssociation: In(associations.map((association) => association.id)) },
    });
    const roleByMember = new Map(
      roles.map((role) => [`${role.idAssociation}:${role.idUser}`, role.name]),
    );

        return associations.map((association) => ({
      id: association.id,
      name: association.name,
      members: association.users.map((user): Member => ({
        name: user.lastname,
        firstname: user.firstname,
        age: user.age,
        role: roleByMember.get(`${association.id}:${user.id}`) ?? '',
      })),
    }));

  }

  private dateValue(value: string): number {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
    if (match) {
      return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1])).getTime();
    }

    return Date.parse(value);
  }
}
