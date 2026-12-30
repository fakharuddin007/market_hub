import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ApplyVendorDto {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(150)
  businessName: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(1000)
  description: string;

  @Transform(trim)
  @Matches(/^\+?[0-9]{7,15}$/, { message: 'contactPhone must be 7 to 15 digits' })
  contactPhone: string;
}