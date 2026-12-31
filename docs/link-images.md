# Uploaded preview images

An uploaded image belongs to its organization and can be reused by multiple links. Archiving or deleting a link does not automatically remove its image. There is no background garbage collection of active images: an uploaded image may still be part of an unsaved draft or another saved preview.

## Explicit removal

Remove every saved reference first, then use an existing organization session or API key with `links:write`:

```http
DELETE /api/organizations/{organizationId}/link-images/{filename}
```

`filename` is the final part of the published image URL, such as `00000000-0000-4000-8000-000000000000.jpeg`. Do not include `previews/` or a complete URL. PNG, JPEG and WebP filenames are accepted. Cookie-authenticated requests must carry the management application's `Origin`; API keys retain their normal scope checks. A foreign organization's image is not removable, even when its public URL is known.

| Response                       | Meaning                                                                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200 { "ok": true }`           | The image is revoked, or was already revoked and is awaiting cleanup.                                                                                                                               |
| `409 IMAGE_IN_USE`             | A saved link still references it. Archived, expired and cross-organization public references also protect the image. Query strings, fragments and either HTTP scheme do not create separate images. |
| `409 IMAGE_UPLOAD_IN_PROGRESS` | The upload's five-minute lifetime and one-minute completion grace have not ended, or publication is still in progress.                                                                              |
| `404 NOT_FOUND`                | The image is absent or belongs to another organization. After maintenance has removed an already-revoked row, another removal returns 404.                                                          |

Revocation and its audit entry are committed together. Link creation and edits check managed-image availability in the same database transaction as their write. A concurrent save either commits first and protects the image, or fails with `409 IMAGE_UNAVAILABLE` after revocation. Imports, Duplicate and bulk writes use the same guard. External image URLs retain their existing behavior.

Maintenance removes the revoked image's R2 objects and lifecycle row. If storage deletion fails, the row retains its keys so the next run can retry. A staging key remains tracked until its upload capability expires. Successful revocation records one `link_image.revoked` audit event; retrying it does not add another.

Previously cached public bytes can remain available for their existing one-hour cache lifetime. Revocation prevents new links from saving the managed image URL; it is not a global cache purge.
