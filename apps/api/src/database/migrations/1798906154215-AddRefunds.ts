import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRefunds1798906154215 implements MigrationInterface {
    name = 'AddRefunds1798906154215'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ledger_entries" DROP CONSTRAINT "UQ_0746fc4670b3f6761c27ea51448"`);
        await queryRunner.query(`ALTER TABLE "ledger_entries" ADD "kind" character varying(10) NOT NULL DEFAULT 'SALE'`);
        await queryRunner.query(`ALTER TABLE "ledger_entries" ADD CONSTRAINT "UQ_63e4e04fc453265e3c7e6f9bedc" UNIQUE ("order_item_id", "account", "kind")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ledger_entries" DROP CONSTRAINT "UQ_63e4e04fc453265e3c7e6f9bedc"`);
        await queryRunner.query(`ALTER TABLE "ledger_entries" DROP COLUMN "kind"`);
        await queryRunner.query(`ALTER TABLE "ledger_entries" ADD CONSTRAINT "UQ_0746fc4670b3f6761c27ea51448" UNIQUE ("account", "order_item_id")`);
    }

}
