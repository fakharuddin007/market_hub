import { IsIn, IsInt, IsString, MaxLength, Min } from 'class-validator';

export class WebhookDto {
  @IsString()
  @MaxLength(60)
  providerRef: string;

  @IsInt()
  @Min(0)
  amountMinor: number;

  @IsIn(['SUCCEEDED', 'FAILED'])
  status: 'SUCCEEDED' | 'FAILED';
}