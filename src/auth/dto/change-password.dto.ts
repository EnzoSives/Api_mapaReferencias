import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @MinLength(1)
  currentPassword: string;

  @IsString()
  @MinLength(6)
  @Transform(({ value }) => (typeof value === 'string' ? (typeof value === 'string' ? value.trim() : value) : value))
  newPassword: string;
}
