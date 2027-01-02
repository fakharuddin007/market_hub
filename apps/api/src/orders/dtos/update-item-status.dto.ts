import { IsIn } from 'class-validator';

export class UpdateItemStatusDto {
  @IsIn(['CONFIRMED', 'PROCESSING', 'FULFILLED'])
  status: 'CONFIRMED' | 'PROCESSING' | 'FULFILLED';
}