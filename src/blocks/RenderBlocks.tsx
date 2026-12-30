import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContactFormBlock } from '@/blocks/ContactForm/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { DeveloperPortfolioBlock } from '@/blocks/DeveloperPortfolio/Component'
import { ExperienceBlock } from '@/blocks/Experience/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { FormationBlock } from '@/blocks/Formation/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { dictionaries, translateBlockDefaults } from '@/i18n/dictionary'
import { getLocale } from '@/i18n/getLocale'
import { HeaderBlock } from './HeaderBlock/Component'
import { ProjectsBlock } from '@/blocks/Projects/Component'
import { SimpleFooterBlock } from '@/blocks/SimpleFooter/Component'
import { SkillsBlock } from './Skills/Component'
import { StatsBlock } from '@/blocks/Stats/Component'
import { TestimonialsBlock } from '@/blocks/Testimonials/Component'

const blockComponents = {
  archive: ArchiveBlock,
  contactForm: ContactFormBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  developerPortfolio: DeveloperPortfolioBlock,
  experience: ExperienceBlock,
  formation: FormationBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  headerBlock: HeaderBlock,
  projects: ProjectsBlock,
  simpleFooter: SimpleFooterBlock,
  skills: SkillsBlock,
  stats: StatsBlock,
  testimonials: TestimonialsBlock,
}

/** Header links used when the CMS menus have nothing to open. */
const SECTION_LINKS: Partial<
  Record<Page['layout'][0]['blockType'], keyof typeof dictionaries.en.sectionLinks>
> = {
  contactForm: 'contact',
  experience: 'experience',
  formation: 'education',
  projects: 'works',
  skills: 'skills',
  testimonials: 'testimonials',
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = async (props) => {
  const locale = await getLocale()
  const { sectionLinks } = dictionaries[locale]
  const blocks = props.blocks?.map((block) => translateBlockDefaults(block, locale))

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    // The hero shows the page's own projects in its 3D ribbon.
    const heroProjects = blocks.flatMap((block) =>
      block.blockType === 'projects'
        ? (block.projects || []).map(({ images, thumbnail, title }) => ({
            image: thumbnail || images?.[0]?.image,
            title,
          }))
        : [],
    )

    // The header introduces the person shown in the hero.
    const hero = blocks.find((block) => block.blockType === 'developerPortfolio')
    const headerProps = {
      location: hero?.location,
      name: hero?.name,
      sections: blocks.flatMap(({ anchorId, blockType }) => {
        const key = SECTION_LINKS[blockType]
        return key && anchorId ? [{ href: `#${anchorId}`, label: sectionLinks[key] }] : []
      }),
      status: hero?.statusBadge,
    }
    const heroProps = {
      projects: heroProjects,
      statusInHeader: blocks.some((block) => block.blockType === 'headerBlock'),
    }

    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              return (
                <div id={block.anchorId || undefined} key={index}>
                  <Block
                    {...block}
                    {...(blockType === 'developerPortfolio' && heroProps)}
                    {...(blockType === 'headerBlock' && headerProps)}
                    // @ts-expect-error there may be some mismatch between the expected types here
                    disableInnerContainer
                  />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
