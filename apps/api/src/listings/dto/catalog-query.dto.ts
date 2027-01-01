import { Transform, Type } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';

const ifSent = (_: object, value: unknown) => value !== undefined;

export class CatalogQueryDto {
  @ValidateIf(ifSent)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString() @MaxLength(100)
  q?: string;

  @ValidateIf(ifSent) @IsString() @MaxLength(100)
  category?: string;

  @Type(() => Number) @IsInt() @Min(1) @Max(1000)
  page: number = 1;

  @Type(() => Number) @IsInt() @Min(1) @Max(50)
  limit: number = 12; // never return more than 50 at once
}