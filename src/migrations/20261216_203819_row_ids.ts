import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { migrateSQLRowIDs } from '@payloadcms/db-postgres/migration-utils'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await migrateSQLRowIDs({ db, plan: {
    "createStatements": [
      "CREATE TABLE \"__payload_rows_1\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"created_at\" timestamp(3) with time zone,\n\t\"expires_at\" timestamp(3) with time zone NOT NULL,\n\t\"_uuid\" varchar NOT NULL\n);\n",
      "CREATE TABLE \"__payload_rows_3\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"platform\" \"enum_profile_socials_platform\" NOT NULL,\n\t\"url\" varchar NOT NULL,\n\t\"_uuid\" varchar\n);\n",
      "ALTER TABLE \"__payload_rows_1\" ADD CONSTRAINT \"users_sessions_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"users\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_3\" ADD CONSTRAINT \"profile_socials_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"profile\"(\"id\") ON DELETE cascade ON UPDATE no action;"
    ],
    "dialect": "postgresql",
    "idType": "number",
    "indexStatements": [
      "CREATE INDEX \"users_sessions_order_idx\" ON \"users_sessions\" USING btree (\"_order\");",
      "CREATE INDEX \"users_sessions_parent_id_idx\" ON \"users_sessions\" USING btree (\"_parent_id\");",
      "CREATE UNIQUE INDEX \"users_sessions_parent_uuid_idx\" ON \"users_sessions\" USING btree (\"_parent_id\",\"_uuid\");",
      "CREATE INDEX \"profile_socials_order_idx\" ON \"profile_socials\" USING btree (\"_order\");",
      "CREATE INDEX \"profile_socials_parent_id_idx\" ON \"profile_socials\" USING btree (\"_parent_id\");",
      "CREATE UNIQUE INDEX \"profile_socials_parent_uuid_idx\" ON \"profile_socials\" USING btree (\"_parent_id\",\"_uuid\");"
    ],
    "tables": [
      {
        "name": "users_sessions",
        "columns": [
          "_order",
          "_parent_id",
          "id",
          "created_at",
          "expires_at",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.users_sessions",
        "knownIndexes": [
          "users_sessions_order_idx",
          "users_sessions_parent_id_idx"
        ],
        "mapping": "__payload_row_map_0",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_1"
      },
      {
        "name": "profile_socials",
        "columns": [
          "_order",
          "_parent_id",
          "id",
          "platform",
          "url",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.profile_socials",
        "knownIndexes": [
          "profile_socials_order_idx",
          "profile_socials_parent_id_idx"
        ],
        "mapping": "__payload_row_map_2",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_3"
      }
    ]
  } })
}

export async function down(): Promise<void> {
  throw new Error('Payload 4 row ID conversion is forward-only. Restore the pre-upgrade database backup.')
}
