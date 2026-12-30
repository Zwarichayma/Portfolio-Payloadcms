/**
 * Range les textes existants sous la langue par défaut (en) : "abc" devient { en: "abc" }.
 * À lancer UNE fois par base, après l'activation des langues. Relancer est sans effet.
 *
 *   npm run migrate:locales             → simulation, n'écrit rien
 *   npm run migrate:locales write    → écrit
 *
 * Sauvegardez la base avant d'écrire.
 */
import type { Field } from 'payload'

import { getPayload } from 'payload'

import config from '../src/payload.config'
import { defaultLocale, isLocale } from '../src/i18n/config'

type Data = Record<string, unknown>
type NativeCollection = {
  find: (query: object) => { toArray: () => Promise<Data[]> }
  replaceOne: (query: object, doc: Data) => Promise<unknown>
}

const write = process.argv.includes('write')

const isPlainObject = (value: unknown): value is Data =>
  Boolean(value) && Object.getPrototypeOf(value) === Object.prototype

const isLocalized = (value: unknown) =>
  isPlainObject(value) && Object.keys(value).every((key) => isLocale(key))

/** Wraps localized values in place and returns how many were wrapped. */
const migrate = (fields: Field[], data: unknown): number => {
  if (!isPlainObject(data)) return 0

  return fields.reduce((count, field) => {
    if (field.type === 'tabs') {
      return field.tabs.reduce(
        (sum, tab) => sum + migrate(tab.fields, 'name' in tab && tab.name ? data[tab.name] : data),
        count,
      )
    }
    if (!('name' in field) || !field.name) {
      return 'fields' in field ? count + migrate(field.fields, data) : count
    }

    const value = data[field.name]
    if (value === undefined || value === null) return count

    if ('localized' in field && field.localized) {
      if (isLocalized(value)) return count
      data[field.name] = { [defaultLocale]: value }
      return count + 1
    }
    if (field.type === 'group') return count + migrate(field.fields, value)
    if (field.type === 'array' && Array.isArray(value)) {
      return value.reduce((sum: number, row) => sum + migrate(field.fields, row), count)
    }
    if (field.type === 'blocks' && Array.isArray(value)) {
      return value.reduce((sum: number, row) => {
        const block = field.blocks.find(({ slug }) => slug === row?.blockType)
        return block ? sum + migrate(block.fields, row) : sum
      }, count)
    }
    return count
  }, 0)
}

const run = async () => {
  const payload = await getPayload({ config })
  const db = payload.db as unknown as {
    collections: Record<string, { collection: NativeCollection }>
    globals: { collection: NativeCollection }
    versions: Record<string, { collection: NativeCollection }>
  }

  const migrateCollection = async (
    label: string,
    collection: NativeCollection | undefined,
    fields: Field[],
    query: object = {},
    key?: string,
  ) => {
    if (!collection) return
    let docs = 0
    let values = 0
    for (const doc of await collection.find(query).toArray()) {
      const count = migrate(fields, key ? doc[key] : doc)
      if (count === 0) continue
      if (write) await collection.replaceOne({ _id: doc._id }, doc)
      docs++
      values += count
    }
    if (docs > 0) console.log(`${label} : ${values} textes dans ${docs} documents`)
  }

  for (const { fields, slug } of payload.config.collections) {
    await migrateCollection(slug, db.collections[slug]?.collection, fields)
    await migrateCollection(
      `${slug} (versions)`,
      db.versions[slug]?.collection,
      fields,
      {},
      'version',
    )
  }
  for (const { fields, slug } of payload.config.globals) {
    await migrateCollection(slug, db.globals.collection, fields, { globalType: slug })
    await migrateCollection(
      `${slug} (versions)`,
      db.versions[slug]?.collection,
      fields,
      {},
      'version',
    )
  }

  console.log(write ? 'Terminé.' : 'Simulation : rien n’a été écrit. Ajoutez le mot write.')
  process.exit(0)
}

// Awaited: `payload run` exits as soon as this module has finished loading
await run().catch((error) => {
  console.error(error)
  process.exit(1)
})
