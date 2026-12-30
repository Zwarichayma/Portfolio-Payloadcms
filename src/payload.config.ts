import { mongooseAdapter } from '@payloadcms/db-mongodb'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { en } from 'payload/i18n/en'
import { fr } from 'payload/i18n/fr'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Contacts } from './collections/Contacts'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLocale } from './i18n/config'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      beforeDashboard: ['@/components/Admin/Dashboard'],
      beforeLogin: ['@/components/Admin/LoginIntro'],
      graphics: {
        Icon: '@/components/Admin/Brand#AdminIcon',
        Logo: '@/components/Admin/Brand#AdminLogo',
      },
      providers: ['@/components/Admin/Fonts'],
    },
    meta: {
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg?v=2' }],
      titleSuffix: ' — Portfolio',
    },
    theme: 'all', // Light, dark or automatic, chosen by each user in their account
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  collections: [Pages, Posts, Media, Categories, Contacts, Users],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header],
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { en, fr },
    // Payload's own French reads "Créer un(e) nouveau ou nouvelle".
    translations: { fr: { general: { createNew: 'Ajouter', locale: 'Langue du contenu' } } },
  },
  // The public site picks the language from a cookie, see src/i18n
  localization: {
    defaultLocale,
    fallback: true,
    locales: [
      { code: 'en', label: 'English' },
      { code: 'fr', label: 'Français' },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
  },
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
