import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum TagConfidence {
  HIGH = 'High',
  MED  = 'Med',
  LOW  = 'Low',
}

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user) => user.profile)
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  branch: string;         // e.g. "Computer Science"

  @Column({ nullable: true })
  graduationYear: number;

  @Column({ nullable: true })
  cgpa: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  resumeText: string;     // raw pasted or extracted PDF text

  @Column({ nullable: true })
  resumeFile: string;     // stored filename

  // AI Tagger results
  @Column('simple-array', { nullable: true, default: '' })
  skillTags: string[];

  @Column({
    type: 'varchar',
    nullable: true,
  })
  tagConfidence: TagConfidence;

  // Computed at query time, but cached here for Android quick-fetch
  @Column({ type: 'int', default: 0 })
  completionPct: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
