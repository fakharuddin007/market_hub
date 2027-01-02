import { IsString, MaxLength, MinLength } from 'class-validator';

export class RefundDto {
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  reason: string;
}