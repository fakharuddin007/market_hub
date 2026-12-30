import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVendors1798635165539 implements MigrationInterface {
    name = 'AddVendors1798635165539'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."vendors_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED')`);
        await queryRunner.query(`CREATE TABLE "vendors" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_name" character varying(150) NOT NULL, "description" character varying(1000) NOT NULL, "contact_phone" character varying(20) NOT NULL, "status" "public"."vendors_status_enum" NOT NULL DEFAULT 'PENDING', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "owner_user_id" uuid NOT NULL, CONSTRAINT "REL_c051e04804da57d277446dc5a2" UNIQUE ("owner_user_id"), CONSTRAINT "PK_9c956c9797edfae5c6ddacc4e6e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "vendors" ADD CONSTRAINT "FK_c051e04804da57d277446dc5a24" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vendors" DROP CONSTRAINT "FK_c051e04804da57d277446dc5a24"`);
        await queryRunner.query(`DROP TABLE "vendors"`);
        await queryRunner.query(`DROP TYPE "public"."vendors_status_enum"`);
    }

}
