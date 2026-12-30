import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, IsUUID, Max, MaxLength, Min, ValidateIf } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Check a field only when the request includes it
const ifSent = (_: object, value: unknown) => value !== undefined;

export class CreateListingDto {
  @IsUUID()
  categoryId: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(150)
  title: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(5000)
  description: string;

  @IsInt() @Min(1) @Max(1_000_000_000)
  priceMinor: number;
}

export class UpdateListingDto {
  @ValidateIf(ifSent) @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(150)
  title?: string;

  @ValidateIf(ifSent) @IsInt() @Min(1) @Max(1_000_000_000)
  priceMinor?: number;
}