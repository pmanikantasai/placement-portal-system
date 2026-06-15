import {
  Controller, Get, Post, Put, Body, Query,
  UseGuards, Request, UseInterceptors,
  UploadedFile, BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { ProfilesService } from './profiles.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../database/entities/user.entity';

const uploadDir = join(process.cwd(), 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

@Controller('profiles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ProfilesController {
  constructor(private profilesService: ProfilesService) {}

  // ── Student: get own profile ──────────────────────────────────────────────
  @Get('me')
  getMyProfile(@Request() req) {
    return this.profilesService.getMyProfile(req.user.id);
  }

  // ── Student: update profile fields ───────────────────────────────────────
  @Put('me')
  @Roles(UserRole.STUDENT)
  updateProfile(@Request() req, @Body() dto: UpdateProfileDto) {
    return this.profilesService.upsertProfile(req.user.id, dto);
  }

  // ── Student: upload resume PDF/TXT ────────────────────────────────────────
  @Post('me/resume')
  @Roles(UserRole.STUDENT)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, unique + extname(file.originalname));
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
      fileFilter: (_req, file, cb) => {
        const allowed = ['.pdf', '.txt', '.doc'];
        cb(null, allowed.includes(extname(file.originalname).toLowerCase()));
      },
    }),
  )
  async uploadResume(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
    @Body('resumeText') pastedText?: string,
  ) {
    // Support both file upload and pasted text
    let text = pastedText || '';

    if (file) {
      // For txt files read directly; PDF parsing requires pdf-parse
      if (file.mimetype === 'text/plain') {
        const fs = await import('fs/promises');
        text = await fs.readFile(file.path, 'utf8');
      } else {
        // PDF
        try {
          const pdfParse = await import('pdf-parse');
          const fs = await import('fs/promises');
          const buf = await fs.readFile(file.path);
          const parsed = await pdfParse.default(buf);
          text = parsed.text;
        } catch {
          text = pastedText || 'Unable to parse PDF';
        }
      }
    }

    if (!text && !file) throw new BadRequestException('Provide a file or resume text');

    return this.profilesService.uploadResume(
      req.user.id,
      file?.filename || 'pasted',
      text,
    );
  }

  // ── Officer: get all candidates ───────────────────────────────────────────
  @Get('candidates')
  @Roles(UserRole.OFFICER)
  getAllCandidates() {
    return this.profilesService.getAllCandidates();
  }

  // ── Officer: search candidates by tags ───────────────────────────────────
  @Get('search')
  @Roles(UserRole.OFFICER)
  searchCandidates(@Query('tags') tags: string) {
    const tagList = tags ? tags.split(',').map((t) => t.trim()) : [];
    return this.profilesService.searchByTags(tagList);
  }
}
