import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LedgerModule } from './ledger/ledger.module';
import { ListingsModule } from './listings/listings.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { VendorsModule } from './vendors/vendors.module';
@Module({
  imports: [
    AuthModule,
    AdminModule,
    VendorsModule,
    ListingsModule,
    OrdersModule,
    PaymentsModule,
    LedgerModule,
    ConfigModule.forRoot({ envFilePath: '../../.env', isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: '127.0.0.1',
        port: 5433,
        username: 'markethub',
        password: config.getOrThrow<string>('POSTGRES_PASSWORD'),
        database: 'markethub',
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}