import type { ServerProps } from 'payload'

import { ArrowUpRight, Image as ImageIcon, Mail, PanelsTopLeft, Pencil, Upload } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const TEXT = {
  en: {
    empty: 'No message yet. Messages sent from the contact form will appear here.',
    editPage: 'Edit page',
    greeting: 'Hello',
    intro: 'Here is what is happening on your portfolio.',
    media: 'Media',
    messages: 'Latest messages',
    pages: 'Pages',
    seeAll: 'See all',
    unread: 'Unread messages',
    unreadBadge: 'New',
    upload: 'Add media',
    visit: 'View site',
  },
  fr: {
    empty: 'Aucun message pour le moment. Ceux du formulaire de contact apparaîtront ici.',
    editPage: 'Modifier la page',
    greeting: 'Bonjour',
    intro: 'Voici où en est votre portfolio.',
    media: 'Médias',
    messages: 'Derniers messages',
    pages: 'Pages',
    seeAll: 'Tout voir',
    unread: 'Messages non lus',
    unreadBadge: 'Nouveau',
    upload: 'Ajouter un média',
    visit: 'Voir le site',
  },
}

const Dashboard: React.FC<ServerProps> = async ({ i18n, payload, user }) => {
  if (!user) return null

  const language = i18n.language === 'en' ? 'en' : 'fr'
  const t = TEXT[language]
  const admin = payload.config.routes.admin
  // Every query runs with the rights of the logged-in user
  const as = { overrideAccess: false, user } as const

  const [pages, media, unread, messages] = await Promise.all([
    payload.find({
      ...as,
      collection: 'pages',
      depth: 0,
      limit: 1,
      select: { slug: true, title: true },
      sort: '-updatedAt',
    }),
    payload.count({ ...as, collection: 'media' }),
    payload.count({ ...as, collection: 'contacts', where: { read: { not_equals: true } } }),
    payload.find({ ...as, collection: 'contacts', depth: 0, limit: 5, sort: '-createdAt' }),
  ])

  const page = pages.docs[0]
  const siteUrl = page?.slug && page.slug !== 'home' ? `/${page.slug}` : '/'
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: 'medium' })

  const stats = [
    { href: '/collections/contacts', Icon: Mail, label: t.unread, value: unread.totalDocs },
    { href: '/collections/pages', Icon: PanelsTopLeft, label: t.pages, value: pages.totalDocs },
    { href: '/collections/media', Icon: ImageIcon, label: t.media, value: media.totalDocs },
  ]

  return (
    <div className="home">
      <header className="home__header">
        <div>
          <h1>
            {t.greeting}
            {user.name ? ` ${user.name}` : ''}
            <span>.</span>
          </h1>
          <p>{t.intro}</p>
        </div>
        <div className="home__actions">
          {page && (
            <Link className="home__button" href={`${admin}/collections/pages/${page.id}`}>
              <Pencil size={15} />
              {t.editPage}
            </Link>
          )}
          <Link
            className="home__button home__button--quiet"
            href={`${admin}/collections/media/create`}
          >
            <Upload size={15} />
            {t.upload}
          </Link>
          <a
            className="home__button home__button--quiet"
            href={siteUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t.visit}
            <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <div className="home__stats">
        {stats.map(({ href, Icon, label, value }) => (
          <Link className="home__stat" href={`${admin}${href}`} key={href}>
            <span className="home__stat-label">
              <Icon size={16} />
              {label}
            </span>
            <strong>{value}</strong>
          </Link>
        ))}
      </div>

      <section className="home__messages">
        <div className="home__section-title">
          <h2>{t.messages}</h2>
          {messages.docs.length > 0 && (
            <Link href={`${admin}/collections/contacts`}>{t.seeAll}</Link>
          )}
        </div>
        {messages.docs.length === 0 ? (
          <p className="home__empty">{t.empty}</p>
        ) : (
          <ul>
            {messages.docs.map(({ createdAt, id, name, read, subject }) => (
              <li key={id}>
                <Link href={`${admin}/collections/contacts/${id}`}>
                  <span className="home__avatar">{name.charAt(0).toUpperCase()}</span>
                  <span className="home__message">
                    <strong>{name}</strong>
                    <span>{subject}</span>
                  </span>
                  {!read && <span className="home__badge">{t.unreadBadge}</span>}
                  <time dateTime={createdAt}>{formatDate.format(new Date(createdAt))}</time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Dashboard
