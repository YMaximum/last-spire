# Area: persistence (saves)

## Purpose

Validates, migrates, stores and settles saves. One validator accepts every supported
generation, and the account API uses the same one for cloud checkpoints.

## Entry points

`src/persistence/storage.ts`:
- `emptySave`, `parseGame` (validate + migrate), `exportGame`
- `defaultSettings` (returns `SettingsV2`, from `src/model/arsenal.ts`)
- `saveKey(scope)` with `SaveScope = 'guest' | 'account:<id>'`, `readRawSave`, `readLegacyBackup`

## Key facts

- The current save is `version: 8` (`GameSave`/`SaveV3`). Schema 4 added stages, 5 the bestiary, 6 the arsenal, 7 evolution, 8 leaderboard tracking.
- IndexedDB stores one object store per database. Before a checkpoint is migrated, its original is backed up once per guest/account scope in the same transaction.
- Future unknown schemas fail closed. An older wire format can't overwrite a newer stored cloud checkpoint.
- Settings live in the save but are device-local presentation settings (`SettingsV2`: effects, intensity, damage numbers, UI scale, shake, windows…).

## Patterns

- Adding a persisted field means a validator change, a migration (with a test), and the shared account validator in `server/`. Plan it as its own reviewed ticket.
- Settlement is idempotent and grants rewards exactly once.

## Tests

`tests/v2-*.test.ts`, `tests/v3-*.test.ts`, `account-storage.test.ts`, `leaderboard-saves.test.ts`,
`evolution-storage.test.ts`, `arsenal-storage.test.ts`.

## Gotchas

- A new cosmetic setting such as art style still touches the validator. Either add it as an optional `SettingsV2` field with a default and tests (no schema bump if old saves stay valid), or keep it outside the save in device-local storage. Decide that in the ticket.
- Never commit real player saves. Tests use synthetic fixtures.
