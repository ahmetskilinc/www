import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "payload_locked_documents"
    WHERE "id" IN (
      SELECT "parent_id" FROM "payload_locked_documents_rels" WHERE "links_id" IS NOT NULL
    );
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "links_id";

    -- Keep existing content and its versions outside Payload's schema for rollback.
    -- A fresh install has no records and needs no archive.
    LOCK TABLE "public"."links", "public"."_links_v" IN ACCESS EXCLUSIVE MODE;
    DO $$
    BEGIN
      IF EXISTS (SELECT FROM "public"."links") OR EXISTS (SELECT FROM "public"."_links_v") THEN
        CREATE SCHEMA "archived_links";
        ALTER TABLE "public"."links" SET SCHEMA "archived_links";
        ALTER TABLE "public"."_links_v" SET SCHEMA "archived_links";
        ALTER TYPE "public"."enum_links_group" SET SCHEMA "archived_links";
        ALTER TYPE "public"."enum_links_status" SET SCHEMA "archived_links";
        ALTER TYPE "public"."enum__links_v_version_group" SET SCHEMA "archived_links";
        ALTER TYPE "public"."enum__links_v_version_status" SET SCHEMA "archived_links";
      ELSE
        DROP TABLE "public"."_links_v", "public"."links";
        DROP TYPE "public"."enum_links_group", "public"."enum_links_status",
          "public"."enum__links_v_version_group", "public"."enum__links_v_version_status";
      END IF;
    END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DO $$
    BEGIN
      IF to_regclass('archived_links.links') IS NOT NULL THEN
        ALTER TYPE "archived_links"."enum_links_group" SET SCHEMA "public";
        ALTER TYPE "archived_links"."enum_links_status" SET SCHEMA "public";
        ALTER TYPE "archived_links"."enum__links_v_version_group" SET SCHEMA "public";
        ALTER TYPE "archived_links"."enum__links_v_version_status" SET SCHEMA "public";
        ALTER TABLE "archived_links"."links" SET SCHEMA "public";
        ALTER TABLE "archived_links"."_links_v" SET SCHEMA "public";
        DROP SCHEMA "archived_links";
      ELSE
        CREATE TYPE "public"."enum_links_group" AS ENUM('featured', 'projects', 'socials');
        CREATE TYPE "public"."enum_links_status" AS ENUM('draft', 'published');
        CREATE TYPE "public"."enum__links_v_version_group" AS ENUM('featured', 'projects', 'socials');
        CREATE TYPE "public"."enum__links_v_version_status" AS ENUM('draft', 'published');
        CREATE TABLE "links" (
          "id" serial PRIMARY KEY NOT NULL,
          "_order" varchar,
          "name" varchar,
          "url" varchar,
          "group" "enum_links_group",
          "track" varchar,
          "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
          "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
          "_status" "enum_links_status" DEFAULT 'draft'
        );
        CREATE TABLE "_links_v" (
          "id" serial PRIMARY KEY NOT NULL,
          "parent_id" integer,
          "version__order" varchar,
          "version_name" varchar,
          "version_url" varchar,
          "version_group" "enum__links_v_version_group",
          "version_track" varchar,
          "version_updated_at" timestamp(3) with time zone,
          "version_created_at" timestamp(3) with time zone,
          "version__status" "enum__links_v_version_status" DEFAULT 'draft',
          "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
          "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
          "latest" boolean
        );
        ALTER TABLE "_links_v" ADD CONSTRAINT "_links_v_parent_id_links_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."links"("id") ON DELETE set null ON UPDATE no action;
        CREATE INDEX "links__order_idx" ON "links" USING btree ("_order");
        CREATE INDEX "links_updated_at_idx" ON "links" USING btree ("updated_at");
        CREATE INDEX "links_created_at_idx" ON "links" USING btree ("created_at");
        CREATE INDEX "links__status_idx" ON "links" USING btree ("_status");
        CREATE INDEX "_links_v_parent_idx" ON "_links_v" USING btree ("parent_id");
        CREATE INDEX "_links_v_version_version__order_idx" ON "_links_v" USING btree ("version__order");
        CREATE INDEX "_links_v_version_version_updated_at_idx" ON "_links_v" USING btree ("version_updated_at");
        CREATE INDEX "_links_v_version_version_created_at_idx" ON "_links_v" USING btree ("version_created_at");
        CREATE INDEX "_links_v_version_version__status_idx" ON "_links_v" USING btree ("version__status");
        CREATE INDEX "_links_v_created_at_idx" ON "_links_v" USING btree ("created_at");
        CREATE INDEX "_links_v_updated_at_idx" ON "_links_v" USING btree ("updated_at");
        CREATE INDEX "_links_v_latest_idx" ON "_links_v" USING btree ("latest");
      END IF;
    END $$;

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "links_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_links_fk"
      FOREIGN KEY ("links_id") REFERENCES "public"."links"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "payload_locked_documents_rels_links_id_idx" ON "payload_locked_documents_rels" USING btree ("links_id");
  `)
}
