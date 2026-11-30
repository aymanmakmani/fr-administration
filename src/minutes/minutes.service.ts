import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Equal, Repository } from 'typeorm';
import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import { Minute } from './minute.entity.js';
import { MinuteUpdate } from './minute.update.js';

@Injectable()
export class MinutesService {
  constructor(
    @InjectRepository(Minute)
    private readonly minuteRepository: Repository<Minute>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Association)
    private readonly associationRepository: Repository<Association>,
  ) {}

  async getAll(): Promise<Minute[]> {
    return this.minuteRepository.find();
  }

  async getById(id: number): Promise<Minute> {
    const minute = await this.minuteRepository.findOne({ where: { id: Equal(id) } });

    if (!minute) {
      throw new HttpException(`Could not find a minute with the id ${id}`, HttpStatus.NOT_FOUND);
    }

    return minute;
  }

  async create(
    content: string,
    idVoters: number[],
    date: string,
    idAssociation: number,
  ): Promise<Minute> {
    const association = await this.getAssociation(idAssociation);
    const voters = await this.getVoters(idVoters);
    this.ensureVotersAreMembers(voters, association);

    const minute = this.minuteRepository.create({ content, date, association, voters });
    return this.minuteRepository.save(minute);
  }

  async update(id: number, input: MinuteUpdate): Promise<Minute> {
    const minute = await this.getById(id);

    if (input.content !== undefined) {
      minute.content = input.content;
    }
    if (input.date !== undefined) {
      minute.date = input.date;
    }
    if (input.idAssociation !== undefined || input.idVoters !== undefined) {
      const association = input.idAssociation === undefined
        ? await this.getAssociation(minute.association.id)
        : await this.getAssociation(input.idAssociation);
      const voters = input.idVoters === undefined
        ? minute.voters
        : await this.getVoters(input.idVoters);
      this.ensureVotersAreMembers(voters, association);
      minute.association = association;
      minute.voters = voters;
    }

    return this.minuteRepository.save(minute);
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.minuteRepository.delete(id);

    if (result.affected) {
      return true;
    }

    throw new HttpException(`Could not find a minute with the id ${id}`, HttpStatus.NOT_FOUND);
  }

  private async getAssociation(id: number): Promise<Association> {
    const association = await this.associationRepository.findOne({
      where: { id: Equal(id) },
      relations: { users: true },
    });

    if (!association) {
      throw new HttpException(`Could not find an association with the id ${id}`, HttpStatus.NOT_FOUND);
    }

    return association;
  }

  private async getVoters(ids: number[]): Promise<User[]> {
    const voters = await Promise.all(
      [...new Set(ids ?? [])].map(async (id) => {
        const user = await this.userRepository.findOne({
          where: { id: Equal(id) },
          select: { id: true, firstname: true, lastname: true, age: true },
        });
        if (!user) {
          throw new HttpException(`Could not find a user with the id ${id}`, HttpStatus.NOT_FOUND);
        }
        return user;
      }),
    );

    return voters;
  }

  private ensureVotersAreMembers(voters: User[], association: Association): void {
    const memberIds = new Set(association.users.map((user) => user.id));
    if (voters.some((voter) => !memberIds.has(voter.id))) {
      throw new BadRequestException('All voters must be members of the association');
    }
  }
}
