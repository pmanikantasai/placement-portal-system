import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../database/entities/profile.entity';
import { User } from '../database/entities/user.entity';
import { AiTaggerService } from '../ai-tagger/ai-tagger.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(Profile) private profileRepo: Repository<Profile>,
    @InjectRepository(User)   private userRepo: Repository<User>,
    private tagger: AiTaggerService,
  ) {}

  // ── Get own profile ──────────────────────────────────────────────────────
  async getMyProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['profile'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user.profile || null;
  }

  // ── Create / update profile ──────────────────────────────────────────────
  async upsertProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['profile'],
    });
    if (!user) throw new NotFoundException('User not found');

    let profile = user.profile || this.profileRepo.create({ user });
    Object.assign(profile, dto);

    // Re-run AI tagger if resume text was provided
    if (dto.resumeText) {
      const result = await this.tagger.extractTags(dto.resumeText);
      profile.skillTags    = result.tags;
      profile.tagConfidence = result.confidence as any;
    }

    profile.completionPct = this.calcCompletion(profile);
    return this.profileRepo.save(profile);
  }

  // ── Upload resume file, extract text, run tagger ─────────────────────────
  async uploadResume(userId: string, filename: string, rawText: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['profile'],
    });
    if (!user) throw new NotFoundException('User not found');

    let profile = user.profile || this.profileRepo.create({ user });
    profile.resumeFile = filename;
    profile.resumeText = rawText;

    const result = await this.tagger.extractTags(rawText);
    profile.skillTags    = result.tags;
    profile.tagConfidence = result.confidence as any;
    profile.completionPct = this.calcCompletion(profile);

    return this.profileRepo.save(profile);
  }

  // ── Officer: search by skill tags ────────────────────────────────────────
  async searchByTags(tags: string[]) {
    // Fetch all profiles with users, then filter in-memory for simplicity
    const profiles = await this.profileRepo.find({ relations: ['user'] });

    if (!tags || tags.length === 0) return profiles;

    const lowerTags = tags.map((t) => t.toLowerCase().trim());
    return profiles.filter((p) =>
      p.skillTags?.some((st) => lowerTags.includes(st.toLowerCase())),
    );
  }

  // ── Officer: get all candidates ──────────────────────────────────────────
  async getAllCandidates() {
    return this.profileRepo.find({ relations: ['user'] });
  }

  // ── Completion % calculator ───────────────────────────────────────────────
  private calcCompletion(p: Partial<Profile>): number {
    const fields = [p.branch, p.graduationYear, p.cgpa, p.phone, p.resumeText];
    const filled = fields.filter(Boolean).length;
    const hasSkills = p.skillTags && p.skillTags.length > 0 ? 1 : 0;
    return Math.round(((filled + hasSkills) / (fields.length + 1)) * 100);
  }
}
