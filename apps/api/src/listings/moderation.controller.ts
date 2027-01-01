import { Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CatalogQueryDto } from './dto/catalog-query.dto';
import { ListingStatus } from './listing.entity';
import { ModerationService } from './moderation.service';
type AuthRequest = { user: { sub: string } };

@Controller()
export class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get('catalog')
  catalog(@Query() query: CatalogQueryDto) {
    return this.moderation.listPublished(query);
  }

  @Get('catalog/categories')
  categories() {
    return this.moderation.listCategories();
  }

  @Post('listings/:id/submit')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  submit(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.moderation.submit(request.user.sub, id);
  }

  @Get('moderation/listings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  pending() {
    return this.moderation.listPending();
  }

  @Post('moderation/listings/:id/approve')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  approve(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.moderation.decide(request.user.sub, id, ListingStatus.PUBLISHED);
  }

  @Post('moderation/listings/:id/reject')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  reject(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.moderation.decide(request.user.sub, id, ListingStatus.REJECTED);
  }
}