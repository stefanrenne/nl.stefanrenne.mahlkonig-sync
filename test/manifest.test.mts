// Generic manifest / translation / release-metadata checks for a Homey app.
// Run the translation-coverage recipe first: leave out assertions for real gaps (file them in TODO.md)
// and fix trivial ones (such as an unused extra locale key) as part of the setup.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = new URL('..', import.meta.url).pathname
const readJson = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'))

const LANGUAGES = readdirSync(join(root, 'locales')).filter((file) => file.endsWith('.json')).map((file) => file.replace(/\.json$/, '')).sort()

const walk = (dir: string): string[] =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])
    : []

const FLOW_TYPES = ['actions', 'conditions', 'triggers'] as const

const flowCardFiles = FLOW_TYPES.flatMap((type) =>
  walk(join('.homeycompose/flow', type))
    .filter((file) => file.endsWith('.json'))
    .map((path) => ({ type, path })))

// Device cards live in drivers/<id>/driver.flow.compose.json, grouped by type.
type FlowCard = { id: string, args?: unknown[], tokens?: unknown[] }
const driverFlowCards = walk('drivers')
  .filter((file) => file.endsWith('driver.flow.compose.json'))
  .flatMap((path) => FLOW_TYPES.flatMap((type) =>
    ((readJson(path)[type] ?? []) as FlowCard[]).map((card) => ({ type, path, card }))))

const composedCards = [
  ...flowCardFiles.map((entry) => ({ type: entry.type, path: entry.path, card: readJson(entry.path) as FlowCard })),
  ...driverFlowCards,
]

const translatedFiles = [
  ...walk('.homeycompose').filter((file) => file.endsWith('.json')),
  ...walk('drivers').filter((file) => /compose\.json$/.test(file)),
  ...walk('widgets').filter((file) => /compose\.json$/.test(file)),
]

/** Every object with a string `en` key is a translation; returns the ones missing a language. */
function missingTranslations(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => missingTranslations(item, `${path}[${index}]`))
  }
  if (value === null || typeof value !== 'object') {
    return []
  }
  const object = value as Record<string, unknown>
  if (typeof object.en === 'string') {
    return LANGUAGES.filter((language) => !object[language]).map((language) => `${path}.${language}`)
  }
  return Object.entries(object).flatMap(([key, child]) => missingTranslations(child, `${path}.${key}`))
}

describe('compose files', () => {
  it.each(translatedFiles)('%s is translated into every language', (path) => {
    expect(missingTranslations(readJson(path))).toEqual([])
  })

  it.each(composedCards.map((entry) => [`${entry.path} ${entry.card.id}`, entry.card] as const))('%s has no empty args/tokens arrays', (_name, card) => {
    // Empty arrays broke cards in standard (non-advanced) Flows.
    expect(card.args === undefined || card.args.length > 0).toBe(true)
    expect(card.tokens === undefined || card.tokens.length > 0).toBe(true)
  })

  it('app.json is regenerated from the compose files (same flow card ids)', () => {
    const manifest = readJson('app.json')
    for (const type of FLOW_TYPES) {
      const composed = composedCards.filter((entry) => entry.type === type).map((entry) => entry.card.id).sort()
      const generated = ((manifest.flow?.[type] ?? []) as { id: string }[]).map((card) => card.id).sort()
      expect(generated, `flow.${type}`).toEqual(composed)
    }
  })
})

describe('drivers', () => {
  const manifest = readJson('app.json')
  const customCapabilities = walk('.homeycompose/capabilities').map((file) => file.replace(/^.*\//, '').replace(/\.json$/, ''))
  // Homey system capabilities the drivers use; everything else must be a custom capability.
  const SYSTEM_CAPABILITIES = ['measure_temperature']

  it('every driver capability is a custom or known system capability', () => {
    for (const driver of manifest.drivers as { id: string, capabilities: string[] }[]) {
      for (const capability of driver.capabilities) {
        expect(customCapabilities.includes(capability) || SYSTEM_CAPABILITIES.includes(capability), `${driver.id}: ${capability}`).toBe(true)
      }
    }
  })

  it('capabilities removed from existing devices are still defined, or Homey refuses to remove them', () => {
    // drivers/e64ws/device.mts REMOVED_CAPABILITIES
    for (const capability of ['disc_usage', 'disc_health', 'online']) {
      expect(manifest.capabilities[capability], capability).toBeDefined()
      for (const driver of manifest.drivers as { capabilities: string[] }[]) {
        expect(driver.capabilities).not.toContain(capability)
      }
    }
  })

  it('the Sync Scale capabilities the device adds at runtime are defined', () => {
    for (const capability of ['yield_weight', 'shot_time', 'brew_ratio']) {
      expect(manifest.capabilities[capability], capability).toBeDefined()
    }
  })

  it('every capability shown on a device has its own icon, and every icon file exists', () => {
    const shown = new Set((manifest.drivers as { capabilities: string[] }[]).flatMap((driver) => driver.capabilities))
    for (const capability of [...shown, 'yield_weight', 'shot_time', 'brew_ratio']) {
      if (SYSTEM_CAPABILITIES.includes(capability)) continue
      const icon = manifest.capabilities[capability]?.icon as string | undefined
      expect(icon, capability).toMatch(/^\/assets\/capabilities\/.+\.svg$/)
      expect(existsSync(join(root, icon!)), icon).toBe(true)
    }
  })

  it('every image path in app.json exists', () => {
    const paths = [
      ...Object.values(manifest.images as Record<string, string>),
      ...(manifest.drivers as { images: Record<string, string> }[]).flatMap((driver) => Object.values(driver.images)),
    ]
    for (const path of paths) {
      expect(existsSync(join(root, path)), path).toBe(true)
    }
  })

  // A PNG stores width and height as big-endian 32-bit numbers at bytes 16 and 20. A JPEG stores
  // them in its start-of-frame segment (marker 0xC0–0xCF except C4, C8 and CC): height, then width.
  const imageSize = (path: string) => {
    const file = readFileSync(join(root, path))
    if (path.endsWith('.png')) return [file.readUInt32BE(16), file.readUInt32BE(20)]
    let offset = 2
    while (offset < file.length) {
      const marker = file[offset + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return [file.readUInt16BE(offset + 7), file.readUInt16BE(offset + 5)]
      }
      offset += 2 + file.readUInt16BE(offset + 2)
    }
    throw new Error(`no size found in ${path}`)
  }

  it('app and driver images have the sizes Homey requires', () => {
    const app = { small: [250, 175], large: [500, 350], xlarge: [1000, 700] }
    const driver = { small: [75, 75], large: [500, 500], xlarge: [1000, 1000] }
    for (const [size, path] of Object.entries(manifest.images as Record<string, string>)) {
      expect(imageSize(path), path).toEqual(app[size as keyof typeof app])
    }
    for (const { images } of manifest.drivers as { images: Record<string, string> }[]) {
      for (const [size, path] of Object.entries(images)) {
        expect(imageSize(path), path).toEqual(driver[size as keyof typeof driver])
      }
    }
  })

  it('uses the black of the official Sync app as brand colour, in app.json too', () => {
    expect(readJson('.homeycompose/app.json').brandColor).toBe('#000000')
    expect(manifest.brandColor).toBe('#000000')
  })

  it('uses the description Athom suggested in the first review, in both languages', () => {
    expect(manifest.description).toEqual({
      en: 'Every grind and every shot, tracked for you.',
      nl: 'Elke maalbeurt en elke shot, voor je bijgehouden.',
    })
  })

  it('lists the translators but not the author as developer (first review)', () => {
    const translators = [{ name: '🇬🇧 Stefan Renne' }, { name: '🇳🇱 Stefan Renne' }]
    expect(readJson('.homeycompose/app.json').contributors).toEqual({ translators })
    expect(manifest.contributors).toEqual({ translators })
  })

  it('names the supported devices and the cloud delay in the App Store readme (first review)', () => {
    const en = readFileSync(join(root, 'README.txt'), 'utf8')
    const nl = readFileSync(join(root, 'README.nl.txt'), 'utf8')
    expect(en).toContain('E64 WS grinder and the Mahlkönig Sync Scale')
    expect(en).toContain('delay of up to a few minutes')
    expect(nl).toContain('E64 WS-molen en de Mahlkönig Sync Scale')
    expect(nl).toContain('vertraging van hooguit een paar minuten')
  })

  it('links the community forum topic, in app.json too', () => {
    expect(readJson('.homeycompose/app.json').homeyCommunityTopicId).toBe(162956)
    expect(manifest.homeyCommunityTopicId).toBe(162956)
  })
})

describe('widgets', () => {
  const widgetIds = existsSync(join(root, 'widgets'))
    ? readdirSync(join(root, 'widgets'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : []

  it.each(widgetIds)('%s is in app.json with its api routes', (id) => {
    const composed = readJson(`widgets/${id}/widget.compose.json`)
    const generated = readJson('app.json').widgets?.[id]
    expect(generated, id).toBeDefined()
    expect(Object.keys(generated.api ?? {}).sort()).toEqual(Object.keys(composed.api ?? {}).sort())
  })

  it.each(widgetIds)('%s has light and dark previews and a page', (id) => {
    for (const file of ['preview-light.png', 'preview-dark.png', 'public/index.html']) {
      expect(existsSync(join(root, 'widgets', id, file)), `${id}/${file}`).toBe(true)
    }
  })
})

describe('locales and READMEs', () => {
  const keys = (object: object, prefix = ''): string[] =>
    Object.entries(object).flatMap(([key, value]) =>
      typeof value === 'object' && value !== null ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`])

  const english = keys(readJson('locales/en.json')).sort()

  it.each(LANGUAGES.filter((language) => language !== 'en'))('locales/%s.json has the same keys as en.json', (language) => {
    expect(keys(readJson(`locales/${language}.json`)).sort()).toEqual(english)
  })

  it.each(LANGUAGES)('README.txt exists for %s', (language) => {
    const file = language === 'en' ? 'README.txt' : `README.${language}.txt`
    expect(readFileSync(join(root, file), 'utf8').trim()).not.toBe('')
  })
})

describe('release metadata', () => {
  const version = readJson('.homeycompose/app.json').version

  it('app.json and package.json match the .homeycompose version', () => {
    expect(readJson('app.json').version).toBe(version)
    expect(readJson('package.json').version).toBe(version)
  })

  it('.homeychangelog.json is valid JSON with an entry for the current version', () => {
    expect(readJson('.homeychangelog.json')[version]?.en).toBeTruthy()
  })
})
