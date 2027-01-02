import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateListingDto, UpdateListingDto } from './dto/listing.dto';
import { SetStockDto } from './dto/stock.dto';
import { ListingsService } from './listings.service';
type AuthRequest = { user: { sub: string } };

@Controller('listings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('VENDOR')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get('categories')
  categories() {
    return this.listings.listCategories();
  }

  @Get('mine')
  mine(@Req() request: AuthRequest) {
    return this.listings.listMine(request.user.sub);
  }

  @Post()
  create(@Req() request: AuthRequest, @Body() dto: CreateListingDto) {
    return this.listings.create(request.user.sub, dto);
  }

  @Patch(':id')
  update(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateListingDto) {
    return this.listings.update(request.user.sub, id, dto);
  }
    @Patch(':id/stock')
  setStock(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SetStockDto) {
    return this.listings.setStock(request.user.sub, id, dto.stockQty);
  }
}