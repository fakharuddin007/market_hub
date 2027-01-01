import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrders1798816850656 implements MigrationInterface {
    name = 'AddOrders1798816850656'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "orders" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "customer_id" uuid NOT NULL, "idempotency_key" uuid NOT NULL, "request_hash" character varying(64) NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "total_minor" integer NOT NULL, "currency" character varying(3) NOT NULL DEFAULT 'PKR', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_cdfefe2070cb42685f4ac699bd7" UNIQUE ("customer_id", "idempotency_key"), CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "listing_id" uuid NOT NULL, "vendor_id" uuid NOT NULL, "title" character varying(150) NOT NULL, "unit_price_minor" integer NOT NULL, "quantity" integer NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "order_id" uuid NOT NULL, CONSTRAINT "PK_005269d8574e6fac0493715c308" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD CONSTRAINT "FK_145532db85752b29c57d2b7b1f1" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order_items" DROP CONSTRAINT "FK_145532db85752b29c57d2b7b1f1"`);
        await queryRunner.query(`DROP TABLE "order_items"`);
        await queryRunner.query(`DROP TABLE "orders"`);
    }

}
