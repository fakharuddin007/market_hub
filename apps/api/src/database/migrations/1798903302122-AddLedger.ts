import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLedger1798903302122 implements MigrationInterface {
    name = 'AddLedger1798903302122'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "ledger_entries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "account" character varying(20) NOT NULL, "amount_minor" integer NOT NULL, "vendor_id" uuid, "payout_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "order_item_id" uuid, CONSTRAINT "UQ_0746fc4670b3f6761c27ea51448" UNIQUE ("order_item_id", "account"), CONSTRAINT "PK_6efcb84411d3f08b08450ae75d5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "payouts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "vendor_id" uuid NOT NULL, "amount_minor" integer NOT NULL, "mode" character varying(10) NOT NULL DEFAULT 'TEST', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_76855dc4f0a6c18c72eea302e87" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "ledger_entries" ADD CONSTRAINT "FK_749cbb2ec135c2b0d4a57bfe143" FOREIGN KEY ("order_item_id") REFERENCES "order_items"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`CREATE OR REPLACE FUNCTION block_ledger_change() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RAISE EXCEPTION ''Ledger rows cannot be changed or deleted''; END'`);
        await queryRunner.query(`CREATE TRIGGER ledger_append_only BEFORE UPDATE OR DELETE ON "ledger_entries" FOR EACH ROW EXECUTE FUNCTION block_ledger_change()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ledger_entries" DROP CONSTRAINT "FK_749cbb2ec135c2b0d4a57bfe143"`);
        await queryRunner.query(`DROP TABLE "payouts"`);
        await queryRunner.query(`DROP TABLE "ledger_entries"`);
    }

}
