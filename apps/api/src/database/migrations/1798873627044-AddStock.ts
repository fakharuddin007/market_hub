import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStock1798873627044 implements MigrationInterface {
    name = 'AddStock1798873627044'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listings" ADD "stock_qty" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "listings" ADD CONSTRAINT "CHK_567a8578ee1c130ac0a2c7426f" CHECK (stock_qty >= 0)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "listings" DROP CONSTRAINT "CHK_567a8578ee1c130ac0a2c7426f"`);
        await queryRunner.query(`ALTER TABLE "listings" DROP COLUMN "stock_qty"`);
    }

}
