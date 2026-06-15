import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateProfileDto {
  @IsOptional() @IsString()
  branch?: string;

  @IsOptional() @Type(() => Number) @IsNumber()
  graduationYear?: number;

  @IsOptional() @IsString()
  cgpa?: string;

  @IsOptional() @IsString()
  phone?: string;

  @IsOptional() @IsString()
  resumeText?: string;
}
