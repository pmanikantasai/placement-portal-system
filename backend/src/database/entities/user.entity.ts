import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToOne,
} from 'typeorm';
import { Profile } from './profile.entity';

export enum UserRole {
  STUDENT = 'student',
  OFFICER = 'officer',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', default: UserRole.STUDENT })
  role: UserRole;

  @OneToOne(() => Profile, (profile) => profile.user, {
    cascade: true,
    eager: true,
    nullable: true,
  })
  profile: Profile;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
