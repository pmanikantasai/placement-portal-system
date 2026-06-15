import { Module } from '@nestjs/common';
import { AiTaggerService } from './ai-tagger.service';

@Module({
  providers: [AiTaggerService],
  exports: [AiTaggerService],
})
export class AiTaggerModule {}
