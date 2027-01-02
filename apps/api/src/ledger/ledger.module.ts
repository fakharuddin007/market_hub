import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { LedgerEntry } from './ledger-entry.entity';
import { LedgerController } from './ledger.controller';
import { LedgerService } from './ledger.service';
import { Payout } from './payout.entity';
import { Refund } from './refund.entity';
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([LedgerEntry, Payout, Refund])],
  controllers: [LedgerController],
  providers: [LedgerService],
})
export class LedgerModule {}