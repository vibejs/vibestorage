# Error codes

These codes belong to `@usevibejs/storage`. The `VIBE` codes belong to vibe.js. An error that stops the start of the app is the `cause` of the error that vibe.js prints.

## `STORAGE_INVALID_CONFIG`

An option or an argument is missing or wrong. The message says which one.

- `maxBytes` and `maxFiles` are whole numbers, at least 1. `types` has at least one media type.
- The `secret` of `localDisk()` has at least 16 characters. `openssl rand -hex 32` makes a good one.
- `baseUrl` of `localDisk()` is an absolute URL without a query. `root` is a folder.
- `endpoint` of `s3Driver()` is an origin without a path, such as `https://accountid.r2.cloudflarestorage.com`. The bucket and the keys must not be empty.
- `expiresIn` is a whole number of seconds, from 1 to 604800, which is seven days.
- `put()` takes the `bytes` as a `Uint8Array`, and `upload()` takes `ctx.files` of a `files()` route.

## `STORAGE_INVALID_KEY`

The key of an object cannot be used. Nothing was stored.

- A key has 1 to 1024 characters. It does not start with `/` and has no control characters.
- Leave out empty segments, `.` and `..`. Build a key from an ID, not from the name of a file that a user chose.
- Return a different key for each file from the option `key` of `upload()`.

## `STORAGE_TYPE_REJECTED`

The media type is not in `types`. Nothing was stored.

- Add the type to `types` if the application accepts such files.
- Name `text/html`, XML types and `image/svg+xml` in full. `image/*` does not include them, because a browser can run scripts in such files.

## `STORAGE_TOO_LARGE`

The object, or all files of an upload together, have more bytes than `maxBytes`. Nothing was stored.

- Raise `maxBytes` of the module, and `maxBytes` of `files()` in the contract of the route.
- Tell the user the limit before the upload.

## `STORAGE_TOO_MANY`

An upload has more files than `maxFiles`. Nothing was stored.

- Raise `maxFiles` of the module, and `maxFiles` of `files()` in the contract of the route.

## `STORAGE_NOT_FOUND`

There is no object with this key. `delete()` does not use this code.

- Answer 404 when the key comes from a request.
- Store the key that `put()` or `upload()` returned, and use it unchanged.

## `STORAGE_EXISTS`

An object already has this key. The stored object was not changed.

- Use a new key, for example with an ID in it.
- Pass `overwrite: true` to `put()` to replace the object. `upload()` never replaces one.

## `STORAGE_INVALID_SIGNATURE`

`verifyLocalRead()` refused a signed URL. It was changed, it is too old, or it was signed with another secret.

- Answer 403, and let the client ask for a new URL.
- Use the same `secret` and `baseUrl` for `localDisk()` and `verifyLocalRead()`, on every server.

## `STORAGE_DRIVER_FAILED`

The disk or the S3 service did not do what the driver asked. The message or the `cause` says why.

- For S3 and R2, the message has the HTTP status and the code of the service, such as `NoSuchBucket` or `AccessDenied`.
- Check the bucket, the region, the keys and their rights to read, write and delete.
- For the local disk, check the rights and the free space of `root`.
