# Vibe Storage

**Object storage for vibe.js. Local disk and S3-compatible drivers, including R2.**

> **Experimental.** For now this library only gets security fixes, fixes for data loss, and support for new vibe.js versions.

The package name is `@usevibejs/storage`.

## Install

> **Not on npm yet.** The first version comes with vibe.js 0.2, and the commands below work from then on.

```bash
pnpm add @usevibejs/storage @usevibejs/server
```

`@usevibejs/server` is the peer. This package does not depend on an S3 SDK.

## Quick start

`Storage` checks the media type and the byte size, then calls the driver. `upload` accepts the file objects `files()` places on `ctx.files`: `{ name, filename, type, bytes }`. Those limits are applied again here, even when the route already applied them.

```ts
import { localDisk, Storage, verifyLocalRead } from "@usevibejs/storage";

const baseUrl = "https://app.example/files";
const secret = config.STORAGE_SECRET;

const storage = new Storage({
  driver: localDisk({ root: "./uploads", baseUrl, secret }),
  maxBytes: 1_000_000,
  maxFiles: 4,
  types: ["image/png", "image/*"],
});

await storage.put({ key: "photos/a.png", bytes, type: "image/png", filename: "a.png" });
const object = await storage.get("photos/a.png");
const url = await storage.signedReadUrl("photos/a.png", { expiresIn: 300 });
await storage.delete("photos/a.png");

await storage.upload(ctx.files);
```

`ctx.files` is the array from `files({ maxBytes, maxFiles, types })`. A type ending in `/*` matches that type's subtypes, except the ones in which a browser runs scripts: HTML, XML and SVG. Add `"image/svg+xml"` to accept SVG files. The type is what the client says. Nothing checks it against the bytes.

## Local files

Anyone who knows the secret can sign a URL for every file. Read it from the environment, and make it with a command such as `openssl rand -hex 32`. A secret of less than 16 characters is refused.

Your application answers the signed URLs of the local driver, from its own origin. Send the file as an attachment, so that a browser saves it and does not run a script in it. Images and videos in a page still work.

```ts
const key = verifyLocalRead({ baseUrl, secret }, request.url);
const object = await storage.get(key);
return new Response(object.bytes, {
  headers: {
    "content-type": object.type,
    "content-disposition": "attachment",
    "x-content-type-options": "nosniff",
  },
});
```

## S3 and R2

`region: "auto"` and the default path-style URL are the R2 settings. An `*.amazonaws.com` endpoint uses virtual-hosted URLs unless `forcePathStyle` is set. Signed read URLs are SigV4 query strings. S3 or R2 checks them; this package does not. They ask for `Content-Disposition: attachment`.

```ts
import { s3Driver, StorageModule } from "@usevibejs/storage";
import { inject } from "@usevibejs/server";

StorageModule.forRoot(() => {
  const config = inject(AppConfig);
  return {
    driver: s3Driver({
      bucket: "assets",
      endpoint: "https://accountid.r2.cloudflarestorage.com",
      region: "auto",
      accessKeyId: config.R2_ACCESS_KEY_ID,
      secretAccessKey: config.R2_SECRET_ACCESS_KEY,
    }),
    maxBytes: 5_000_000,
    maxFiles: 4,
    types: ["image/png", "image/*"],
  };
});
```

The function runs when the server starts, so loading the modules needs no keys. `AppConfig` is the class from `defineConfig()` of vibe.js, which a global module provides. `forRoot()` also takes the options themselves.

Inject `STORAGE` and call `upload`, `put`, `get`, `delete`, or `signedReadUrl`. Pass `client` to `s3Driver` to supply your own S3 client. Omit it to use `fetch`.

## Keys

A key is a relative path of at most 1024 characters. `/`, `\`, control characters, and empty, `.`, or `..` segments are rejected. `upload` defaults to `<random>/<filename>` and refuses a repeated key.

`put` and `upload` never replace an object: a taken key raises `STORAGE_EXISTS`. Pass `overwrite: true` to `put` to replace one. S3 and R2 check this with `If-None-Match: *`; an S3-compatible store that ignores this header replaces the object.

## Error codes

See [docs/errors.md](docs/errors.md).

## Local development

```bash
pnpm install
pnpm check
```

`pnpm check` formats, lints, typechecks, and runs tests at 100% per-file coverage. Tests use a temporary directory and a fake S3 client. They do not call a live network.

## Releases

Releases use changesets. A maintainer runs the Release workflow from main. Only the first version is published by hand, because npm accepts a trusted publisher only for a package that exists.

## License

MIT. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
