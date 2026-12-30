import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ApplyVendorDto } from './dto/apply-vendor.dto';
import { VendorsService } from './vendors.service';

@Controller('vendors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VendorsController {
  constructor(private readonly vendors: VendorsService) {}

  @Post('apply')
  @Roles('CUSTOMER')
  apply(@Req() request: { user: { sub: string } }, @Body() dto: ApplyVendorDto) {
    // The user id comes from the token, never from the request body
    return this.vendors.apply(request.user.sub, dto);
  }

  @Get('pending')
  @Roles('ADMIN')
  pending() {
    return this.vendors.listPending();
  }

  @Post(':id/approve')
  @HttpCode(200)
  @Roles('ADMIN')
  approve(@Param('id', ParseUUIDPipe) id: string, @Req() request: { user: { sub: string } }) {
    return this.vendors.approve(id, request.user.sub);
  }
}