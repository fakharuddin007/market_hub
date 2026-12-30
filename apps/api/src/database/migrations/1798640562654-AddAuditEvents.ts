import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAuditEvents1798640562654 implements MigrationInterface {
    name = 'AddAuditEvents1798640562654'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "audit_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "actor_id" uuid NOT NULL, "action" character varying(50) NOT NULL, "object_type" character varying(50) NOT NULL, "object_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_910f64d901a5c3e9878f0d4a407" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "audit_events"`);
    }

}
