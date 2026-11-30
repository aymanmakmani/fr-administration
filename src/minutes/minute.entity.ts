import { Association } from '../associations/association.entity.js';
import { User } from '../users/user.entity.js';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Minute {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  date: string;

  @Column()
  content: string;

  @ManyToMany(() => User, { eager: true })
  @JoinTable()
  voters: User[];

  @ManyToOne(() => Association, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idAssociation', referencedColumnName: 'id' })
  association: Association;
}
