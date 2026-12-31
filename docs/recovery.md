# Backup and recovery

Back up D1, R2 objects and the matching application revision together. A link CSV/JSON export is not a recovery backup: it omits identity, memberships, password verifiers, invitations, audit records, templates and image bytes. Analytics Engine history is a separate provider dataset and is not included in a D1/R2 restore.

Recovery drills write only to newly created disposable resources. Restoring over the production database, changing production bindings or replacing production objects requires a separate, explicitly authorized recovery operation. Never use the production database as a drill destination.

## Protect the backup

SQL backups contain session tokens, verification records and private user content. Use an owner-only directory and files, keep them out of Git and shared artifacts, and never print their contents. Do not include credentials or signed URLs in manifests. Keep a sanitized result report separately from private backup files.

```bash
umask 077
recovery_dir="$PWD/.verification/recovery-20261006"
recovery_name="hiko-recovery-$(date -u +%Y%m%d%H%M%S)"
mkdir -p "$recovery_dir"
chmod 700 "$recovery_dir"
pnpm cf:config
pnpm exec wrangler d1 export hiko-production --remote --env production \
  --skip-confirmation --output "$recovery_dir/production-backup.sql"
chmod 600 "$recovery_dir/production-backup.sql"
```

Use a fresh directory and resource name for each run. Coordinate the snapshot with other operators: a D1 export temporarily blocks database requests. Record the source database ID, UTC capture time, application commit, deployed Worker version, configuration and SHA256 of the SQL file. An independently verified deployment commit is preferable to inferring source identity from a local checkout.

## Prepare a restorable D1 file

Do not assume the full export can be imported unchanged. Its table/data order can place a row before its referenced table or parent row. Hiko also uses explicit unique indexes for composite foreign keys; these indexes must exist before dependent inserts. `PRAGMA defer_foreign_keys` alone did not make an incorrectly ordered import succeed during the remote drill.

The successful order is:

1. Create every application table, including the exported `d1_migrations` table.
2. Create all explicit indexes, including composite-key unique indexes.
3. Insert data in foreign-key dependency order: parents before children.
4. Create triggers and views after the data is loaded.
5. Verify every table's contents, the migration ledger, schema objects and foreign keys.

Do not replay migrations into this destination before importing the complete snapshot: the snapshot already contains its schema and migration ledger. SQLite internal tables and D1's `_cf_` tables are not application backup targets. If a future schema adds a foreign-key dependency cycle, stop and review its import strategy rather than dropping constraints.

Save the following operator helper as `prepare-recovery.py` inside the private recovery directory. It creates a reordered SQL file and a private verification manifest from the exported snapshot; it does not connect to Cloudflare.

```python
import hashlib
import json
import os
import re
import sqlite3
import sys
from pathlib import Path

os.umask(0o077)
backup_path, restore_path, manifest_path = map(Path, sys.argv[1:4])
source = sqlite3.connect(":memory:")
source.row_factory = sqlite3.Row
source.executescript(backup_path.read_text())
schema = [dict(row) for row in source.execute("""
    SELECT type, name, tbl_name, sql FROM sqlite_schema
    WHERE name NOT LIKE '_cf_%' AND name NOT LIKE 'sqlite_%'
    ORDER BY type, name
""")]
tables = [item["name"] for item in schema if item["type"] == "table"]
if not all(re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", name) for name in tables):
    raise RuntimeError("Unexpected table identifier")

dependencies = {
    name: {row["table"] for row in source.execute(
        f'PRAGMA foreign_key_list("{name}")')}
    for name in tables
}
order = []
while dependencies:
    ready = sorted(name for name, parents in dependencies.items()
                   if not parents.intersection(dependencies))
    if not ready:
        raise RuntimeError("Foreign-key cycle: review the restore strategy")
    for name in ready:
        order.append(name)
        del dependencies[name]

def digest(rows):
    encoded = sorted(json.dumps(row, sort_keys=True, ensure_ascii=False,
                                separators=(",", ":")) for row in rows)
    return hashlib.sha256("\n".join(encoded).encode()).hexdigest()

def sql_value(value):
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, bytes):
        return "X'" + value.hex() + "'"
    return "'" + str(value).replace("'", "''") + "'"

statements = ["PRAGMA defer_foreign_keys=TRUE;"]
statements += [item["sql"] + ";" for item in schema
               if item["type"] == "table"]
statements += [item["sql"] + ";" for item in schema
               if item["type"] == "index" and item["sql"]]
manifest = {"schema": schema, "tables": []}
for name in order:
    rows = [dict(row) for row in source.execute(f'SELECT * FROM "{name}"')]
    manifest["tables"].append({"name": name, "rows": len(rows),
                               "sha256": digest(rows)})
    for row in rows:
        columns = ",".join('"' + column + '"' for column in row)
        values = ",".join(sql_value(value) for value in row.values())
        statements.append(f'INSERT INTO "{name}" ({columns}) VALUES ({values});')
statements += [item["sql"] + ";" for item in schema
               if item["type"] not in ("table", "index") and item["sql"]]

restore_sql = "\n".join(statements)
check = sqlite3.connect(":memory:")
check.execute("PRAGMA foreign_keys=ON")
check.executescript(restore_sql)
if list(check.execute("PRAGMA foreign_key_check")):
    raise RuntimeError("Snapshot has unresolved foreign keys")
restore_path.write_text(restore_sql)
manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
for path in (restore_path, manifest_path):
    path.chmod(0o600)
print(json.dumps({"prepared": True, "tables": len(tables),
                  "schemaObjects": len(schema)}))
```

```bash
python3 "$recovery_dir/prepare-recovery.py" \
  "$recovery_dir/production-backup.sql" "$recovery_dir/restore.sql" \
  "$recovery_dir/snapshot-manifest.private.json"
```

## Restore into a disposable D1 database

Create a fresh database with a clearly temporary name, for example `hiko-recovery-<UTC timestamp>`. Save its returned ID. Use a temporary operator configuration under the ignored recovery directory that binds only this new database; do not edit the generated application `wrangler.json` or change production bindings.

```bash
pnpm exec wrangler d1 create "$recovery_name" \
  --location apac --update-config=false
```

The temporary `recovery-wrangler.json` should contain the correct account ID and this binding:

```json
{
  "name": "hiko-recovery-operator",
  "account_id": "<account ID>",
  "compatibility_date": "2026-08-15",
  "d1_databases": [
    {
      "binding": "RESTORE_DB",
      "database_name": "hiko-recovery-<UTC timestamp>",
      "database_id": "<new disposable database ID>"
    }
  ]
}
```

Before importing, verify the destination ID differs from production's and that it has no non-internal tables. Record the created resource ID so cleanup cannot target a similarly named existing database.

```bash
pnpm exec wrangler d1 execute RESTORE_DB --remote \
  --config "$recovery_dir/recovery-wrangler.json" \
  --command "SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE '_cf_%' AND name NOT LIKE 'sqlite_%'" \
  --json > "$recovery_dir/destination-before.private.json"
pnpm exec wrangler d1 execute RESTORE_DB --remote \
  --config "$recovery_dir/recovery-wrangler.json" \
  --file "$recovery_dir/restore.sql" --yes \
  > "$recovery_dir/restore.private.log" 2>&1
```

After import, query `PRAGMA foreign_key_check` and expect zero rows. Compare all table names and each table's complete canonical row hash and row count against the snapshot manifest, not only a representative link. Compare all table/index/trigger/view definitions and the entire `d1_migrations` ledger. Capture query output privately; never print `SELECT *` results.

Verify that restored membership rows still join their users and organizations, Owner memberships survive, active links still join their domain and organization, password verifiers and image keys are preserved, and tag/template/audit rows retain their relationships. Before serving browser traffic from a restored database (once row-hash comparisons against the snapshot manifest are complete), rotate `sync_clock.epoch` so open tabs and IndexedDB snapshots from the pre-restore timeline discard stale cursors and resync from zero:

```bash
pnpm exec wrangler d1 execute RESTORE_DB --remote \
  --config "$recovery_dir/recovery-wrangler.json" \
  --command "INSERT INTO sync_clock (id, value, epoch) VALUES (1, COALESCE((SELECT MAX(sync_id) FROM sync_change), 0), lower(hex(randomblob(8)))) ON CONFLICT(id) DO UPDATE SET epoch = lower(hex(randomblob(8)));" \
  --yes
```

When running the recovered application, bind it only to disposable recovery resources and do not let it reconcile copied production domain resources. Keep data integrity checks distinct from actual browser/runtime recovery acceptance.

## Back up and restore R2

Record the bucket's private-access settings, CORS and lifecycle configuration. Obtain a paginated object inventory through the [R2 REST API](https://developers.cloudflare.com/api/resources/r2/subresources/buckets/subresources/objects/methods/list/) or an authenticated S3 client. Back up **every** object, its original key, size, SHA256, HTTP metadata and custom metadata. Include staging and published prefixes; do not derive the inventory only from `link_image_object` rows.

Wrangler can download one object without printing its bytes:

```bash
object_key='previews/example-image.png'
object_file="$recovery_dir/object-0001.bin"
pnpm exec wrangler r2 object get "hiko-link-images/$object_key" --remote \
  --file "$object_file"
```

Create a new disposable bucket and restore objects under their exact original keys, with their original HTTP/custom metadata. Apply and read back the backed-up CORS and lifecycle settings. Keep public access disabled. For each restored object, independently download it and compare its byte length and SHA256 with the backup. Check that D1's active image keys exist and that pending objects remain inaccessible through the application's public image route.

```bash
pnpm exec wrangler r2 bucket create "$recovery_name" --location apac
pnpm exec wrangler r2 object put "$recovery_name/$object_key" \
  --remote --file "$object_file" \
  --content-type '<original MIME type>' --cache-control '<original cache policy>'
```

The single-object example does not restore custom metadata or every HTTP metadata field. Use the S3-compatible API or a Worker binding when these fields exist, and verify their read-back. Restoring bytes alone is insufficient. The [R2 API overview](https://developers.cloudflare.com/r2/api/) describes the available interfaces.

If production is empty, record the complete empty inventory and validate that the restored inventory is also empty. An additional synthetic round trip in disposable buckets checks the upload/download/restore mechanism, but does not prove recovery of populated production image data.

## Verify and clean up

Record a sanitized result with the source revision/version, UTC time, table/schema-object counts, row-hash comparison result, foreign-key violations, migration count, R2 object count, byte/hash/metadata comparison and exact temporary resource IDs. Report empty tables and synthetic objects explicitly.

After evidence is captured, delete restored objects and the disposable bucket, then delete the disposable D1 database. Validate each name/ID against the run's creation manifest and reject production identities before executing cleanup.

```bash
pnpm exec wrangler r2 object delete "$recovery_name/$object_key" --remote
pnpm exec wrangler r2 bucket delete "$recovery_name"
pnpm exec wrangler d1 delete RESTORE_DB \
  --config "$recovery_dir/recovery-wrangler.json" --skip-confirmation
pnpm exec wrangler d1 list --json
pnpm exec wrangler r2 bucket list
```

Confirm temporary resources are absent and the original production resources remain. Retain backups only for the operator's intended recovery period; store them in encrypted, access-controlled backup storage when they must outlive the local drill. Remove temporary credentials and disposable application sessions. Keep only sanitized evidence in documentation or shared CI artifacts.

Official references: [D1 import/export](https://developers.cloudflare.com/d1/best-practices/import-export-data/) and [Wrangler D1 commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/).
