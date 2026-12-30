'use server'
import { CustomButton } from '@/components/custom/CustomButton'
import { CustomLink } from '@/components/custom/CustomLink'
import type { Header as HeaderType, Page } from '@/payload-types'
import { Link } from '@/types/link'
import Image from 'next/image'
import React from 'react'
import { DesktopNav } from '../../Header/DesktopNav'
import { MobileMenuButton } from '../../Header/MobileMenuButton'
import { HeaderIntro, HeaderName } from './HeaderIntro'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { dictionaries } from '@/i18n/dictionary'
import { getLocale } from '@/i18n/getLocale'
import { getGlobalHeader } from './getGlobalHeader'
import { HeaderWrapper } from './HeaderWrapper'

// Extract HeaderBlock type from Page layout
type LayoutBlock = NonNullable<Page['layout']>[number]
type HeaderBlockFromPayload = Extract<LayoutBlock, { blockType: 'headerBlock' }>

export type HeaderBlockProps = HeaderBlockFromPayload & {
  location?: string | null
  name?: string | null
  /** Anchors of the page sections. */
  sections?: { href: string; label: string }[]
  status?: string | null
}

type Menus = HeaderType['menus']

/** A menu is worth showing when it links somewhere or opens a list. */
const isUsableMenu = ({ menu }: NonNullable<Menus>[number]) =>
  Boolean(
    menu?.title?.trim() &&
    ((menu.linkType === 'custom' && menu.href) ||
      (menu.linkType === 'reference' && menu.reference) ||
      menu.items?.length),
  )

export const HeaderBlock: React.FC<HeaderBlockProps> = async (props) => {
  const {
    showLogo,
    useInternalLogo,
    overrideLogo,
    overrideMenus,
    overrideCtaButton,
    logo,
    logoLink,
    customMenus,
    ctaButton,
    location,
    name,
    sections = [],
    status,
  } = props
  const locale = await getLocale()
  const globalHeader = await getGlobalHeader(locale)

  const logoToUse = overrideLogo ? logo : globalHeader?.logo
  const hasLogo =
    showLogo !== false &&
    (useInternalLogo ||
      (typeof logoToUse === 'object' &&
        logoToUse !== null &&
        'url' in logoToUse &&
        Boolean(logoToUse.url)))
  const logoLinkToUse = overrideLogo ? logoLink : globalHeader?.logoLink
  const cmsMenus = ((overrideMenus ? customMenus : globalHeader?.menus) || []) as NonNullable<Menus>
  const menusToUse: NonNullable<Menus> = cmsMenus.some(isUsableMenu)
    ? cmsMenus
    : sections.map(({ href, label }) => ({ menu: { href, linkType: 'custom', title: label } }))
  const ctaButtonToUse = overrideCtaButton ? ctaButton : globalHeader?.ctaButton

  const hasValidMenus = menusToUse && menusToUse.length > 0
  // Five lines fit above the hero ribbon; a longer menu splits into two even columns.
  const menuRows = menusToUse.length > 5 ? Math.ceil(menusToUse.length / 2) : 5
  const hasValidCtaButton =
    ctaButtonToUse &&
    ctaButtonToUse.label &&
    typeof ctaButtonToUse.label === 'string' &&
    ctaButtonToUse.label.trim() !== ''

  const shouldShowMobileMenu = hasValidMenus || hasValidCtaButton

  return (
    <>
      <section>
        <HeaderWrapper>
          <header className="mx-auto flex h-[64px] w-full max-w-[1500px] items-center justify-between px-[24px] lg:grid lg:h-full lg:grid-cols-[1fr_auto_1fr] lg:items-start lg:gap-[32px] lg:px-[48px] lg:pt-[28px] lg:group-data-[scrolled=true]/header:items-center lg:group-data-[scrolled=true]/header:pt-0">
            {/* Logo */}
            <div className="flex items-center min-w-0">
              {/* Logo - Server Component */}
              {hasLogo && (
                <div className="flex-shrink-0">
                  <CustomLink
                    href={
                      typeof logoLinkToUse === 'object' && logoLinkToUse?.url
                        ? logoLinkToUse.url
                        : '#'
                    }
                    reference={
                      typeof logoLinkToUse === 'object' && 'reference' in logoLinkToUse
                        ? logoLinkToUse.reference
                        : undefined
                    }
                    linkType={
                      typeof logoLinkToUse === 'object' && 'type' in logoLinkToUse
                        ? (logoLinkToUse.type as 'custom' | 'reference')
                        : 'custom'
                    }
                    newTab={
                      typeof logoLinkToUse === 'object' && (logoLinkToUse as Link)?.newTab
                        ? true
                        : false
                    }
                  >
                    {useInternalLogo ? (
                      <Image
                        src="/chayma-dev-logo.png"
                        alt="Site Logo"
                        width={155}
                        height={40}
                        className="w-[125px] md:w-[155px] max-h-[40px] object-contain"
                      />
                    ) : typeof logoToUse === 'object' &&
                      logoToUse &&
                      'url' in logoToUse &&
                      logoToUse.url ? (
                      <Image
                        src={logoToUse.url}
                        alt="Site Logo"
                        width={155}
                        height={40}
                        className="w-[125px] md:w-[155px] max-h-[40px] object-cover overflow-hidden"
                      />
                    ) : null}
                  </CustomLink>
                </div>
              )}
              {!hasLogo && name && <HeaderName name={name} />}
            </div>

            <HeaderIntro location={location} status={status} />

            {/* Actions Desktop & Mobile */}
            <div className="ms-auto flex items-center gap-[16px] lg:col-start-3 lg:ms-0 lg:gap-[32px] lg:items-start lg:justify-end lg:group-data-[scrolled=true]/header:items-center">
              <LanguageSwitcher />

              {/* Stacked over the hero, on one line once the page scrolls */}
              {hasValidMenus && (
                <nav
                  style={{ '--menu-rows': menuRows } as React.CSSProperties}
                  aria-label={dictionaries[locale].mainNav}
                  className="hidden lg:grid lg:grid-flow-col lg:grid-rows-[repeat(var(--menu-rows),auto)] lg:gap-x-[32px] lg:group-data-[scrolled=true]/header:flex lg:group-data-[scrolled=true]/header:gap-x-[26px] lg:max-xl:group-data-[scrolled=true]/header:gap-x-[16px] lg:max-xl:group-data-[scrolled=true]/header:[--menu-size:15px]"
                >
                  <DesktopNav menus={menusToUse} />
                </nav>
              )}

              {/* CTA Button Desktop - Server Component */}
              {hasValidCtaButton && (
                <div className="hidden lg:block">
                  <CustomLink
                    href={ctaButtonToUse.buttonLink?.url}
                    reference={ctaButtonToUse.buttonLink?.reference}
                    linkType={ctaButtonToUse.buttonLink?.type || 'custom'}
                    newTab={ctaButtonToUse.buttonLink?.newTab || false}
                  >
                    <CustomButton variant="primary" className="">
                      {ctaButtonToUse.label}
                    </CustomButton>
                  </CustomLink>
                </div>
              )}

              {/* Mobile Section */}
              <div className="lg:hidden flex items-center gap-2">
                {/* Hamburger Button - Client Component uniquement */}
                {shouldShowMobileMenu && (
                  <MobileMenuButton menus={menusToUse} ctaButton={ctaButtonToUse} />
                )}
              </div>
            </div>
          </header>
        </HeaderWrapper>
      </section>
    </>
  )
}
