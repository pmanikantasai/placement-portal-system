import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProfilesModule } from './profiles/profiles.module';
import { AiTaggerModule } from './ai-tagger/ai-tagger.module';
import { User } from './database/entities/user.entity';
import { Profile } from './database/entities/profile.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [User, Profile],
      synchronize: true,   // auto-creates tables (fine for demo)
      logging: false,
    }),
    AuthModule,
    UsersModule,
    ProfilesModule,
    AiTaggerModule,
  ],
})
export class AppModule {}
