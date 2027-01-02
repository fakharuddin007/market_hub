import { IsIn } from 'class-validator';

export class UpdateItemStatusDto {
  @IsIn(['PROCESSING', 'FULFILLED'])
  status: 'PROCESSING' | 'FULFILLED';
}