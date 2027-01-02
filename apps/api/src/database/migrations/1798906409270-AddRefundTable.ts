import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRefundTable1798906409270 implements MigrationInterface {
    name = 'AddRefundTable1798906409270'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "refunds" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "order_item_id" uuid NOT NULL, "amount_minor" integer NOT NULL, "reason" character varying(200) NOT NULL, "mode" character varying(10) NOT NULL DEFAULT 'TEST', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_6192e010c6576d53fe0049e5ba4" UNIQUE ("order_item_id"), CONSTRAINT "PK_5106efb01eeda7e49a78b869738" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "refunds"`);
    }

}
