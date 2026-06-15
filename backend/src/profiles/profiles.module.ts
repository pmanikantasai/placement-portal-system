import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { Profile } from '../database/entities/profile.entity';
import { User } from '../database/entities/user.entity';
import { ProfilesService } from './profiles.service';
import { ProfilesController } from './profiles.controller';
import { AiTaggerModule } from '../ai-tagger/ai-tagger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Profile, User]),
    MulterModule.register({ dest: './uploads' }),
    AiTaggerModule,
  ],
  providers: [ProfilesService],
  controllers: [ProfilesController],
})
export class ProfilesModule {}
