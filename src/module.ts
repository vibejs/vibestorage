// oxlint-disable typescript/no-extraneous-class -- module classes are containers
import { Module, token, type DynamicModule, type Token } from "@usevibejs/server";
import { Storage, type StorageOptions } from "./storage.ts";

/** Inject this to store objects. */
export const STORAGE: Token<Storage> = token<Storage>("STORAGE");

export type StorageModuleOptions = StorageOptions;

/** Provides `Storage`. Import `StorageModule.forRoot({ driver, maxBytes, maxFiles, types })`. */
@Module({})
export class StorageModule {
  static readonly requiresForRoot = true;

  /** A function runs when the server starts, so it can read the environment and `inject()`. */
  static forRoot(options: StorageModuleOptions | (() => StorageModuleOptions)): DynamicModule {
    return {
      module: StorageModule,
      global: true,
      providers: [
        {
          provide: STORAGE,
          useFactory: () => new Storage(typeof options === "function" ? options() : options),
        },
      ],
      exports: [STORAGE],
    };
  }
}
