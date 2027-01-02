import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCommission1798877390346 implements MigrationInterface {
    name = 'AddCommission1798877390346'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "commission_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "version" integer NOT NULL, "rate_bps" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_6ab297da4e15e174285986b557c" UNIQUE ("version"), CONSTRAINT "CHK_ee51d95cb8a0ff54d022f1a8e4" CHECK (rate_bps BETWEEN 0 AND 10000), CONSTRAINT "PK_399c9fa57f7fd28dfc57acea3bd" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD "commission_rule_id" uuid`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD "commission_minor" integer`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD "vendor_net_minor" integer`);
        await queryRunner.query(`ALTER TABLE "order_items" ADD CONSTRAINT "CHK_58ed8d4e31b66d3bbd89f825ce" CHECK (commission_minor + vendor_net_minor = unit_price_minor * quantity)`);
        await queryRunner.query(`INSERT INTO "commission_rules" ("version", "rate_bps") VALUES (1, 1000)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order_items" DROP CONSTRAINT "CHK_58ed8d4e31b66d3bbd89f825ce"`);
        await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN "vendor_net_minor"`);
        await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN "commission_minor"`);
        await queryRunner.query(`ALTER TABLE "order_items" DROP COLUMN "commission_rule_id"`);
        await queryRunner.query(`DROP TABLE "commission_rules"`);
    }

}
