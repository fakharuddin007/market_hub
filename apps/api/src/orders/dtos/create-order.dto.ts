import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsInt, IsUUID, Max, Min, ValidateNested } from 'class-validator';

export class OrderLineDto {
  @IsUUID()
  listingId: string;

  @IsInt() @Min(1) @Max(100)
  quantity: number;
}

export class CreateOrderDto {
  // No price here: the server looks it up
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(20)
  @ArrayUnique((line: OrderLineDto) => line?.listingId)
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  items: OrderLineDto[];
}