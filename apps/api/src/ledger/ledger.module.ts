import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { LedgerEntry } from './ledger-entry.entity';
import { LedgerController } from './ledger.controller';
import { LedgerService } from './ledger.service';
import { Payout } from './payout.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([LedgerEntry, Payout])],
  controllers: [LedgerController],
  providers: [LedgerService],
})
export class LedgerModule {}