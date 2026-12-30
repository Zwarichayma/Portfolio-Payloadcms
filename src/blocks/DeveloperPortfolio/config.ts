import { anchorIdField } from '@/fields/anchorIdField'

import type { Block } from 'payload'

export const DeveloperPortfolio: Block = {
  slug: 'developerPortfolio',
  interfaceName: 'DeveloperPortfolioBlock',
  fields: [
    anchorIdField('developerPortfolio'),
    {
      name: 'variant',
      type: 'select',
      label: 'Style du hero',
      defaultValue: 'portrait',
      options: [
        { label: 'Portrait + ruban 3D', value: 'portrait' },
        { label: 'Forme en verre 3D', value: 'glass' },
      ],
      admin: {
        description:
          "Code Card, statistiques, image de fond, particules et style d'animation ne s'affichent qu'avec la forme en verre.",
      },
    },
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
      label: 'Developer Name',
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      label: 'Job Title',
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: 'Description',
    },
    {
      name: 'profileImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Profile Image',
      admin: {
        description:
          'PNG détouré (fond transparent) conseillé pour le style Portrait. Vide : photo par défaut du site.',
      },
    },
    {
      name: 'showcaseImages',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 10,
      label: 'Images du ruban 3D',
      admin: {
        description: 'Style Portrait. Vide : les projets de la page sont utilisés.',
      },
    },
    {
      name: 'ctaLabel',
      type: 'text',
      localized: true,
      label: 'Texte du bouton',
      defaultValue: 'Begin a project',
      admin: { description: 'Style Portrait.' },
    },
    {
      name: 'ctaUrl',
      type: 'text',
      label: 'Lien du bouton',
      defaultValue: '#contactForm',
      admin: { description: 'Style Portrait.' },
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Background Image',
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social Links',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'GitHub', value: 'github' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'Twitter', value: 'twitter' },
            { label: 'Portfolio', value: 'portfolio' },
            { label: 'Email', value: 'email' },
          ],
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
      ],
      maxRows: 5,
    },
    {
      name: 'statusBadge',
      type: 'text',
      localized: true,
      label: 'Status Badge',
      admin: {
        description: 'Badge affiché au-dessus du nom (ex: "Disponible — Open to work")',
      },
    },
    {
      name: 'location',
      type: 'text',
      localized: true,
      label: 'Location',
    },
    {
      name: 'codeCard',
      type: 'group',
      label: 'Code Card',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Fichier',
          defaultValue: 'profile.ts',
        },
        {
          name: 'variableName',
          type: 'text',
          label: 'Nom de la variable (optionnel)',
          admin: {
            description:
              "Laisser vide pour utiliser automatiquement le Job Title (ex: 'Full Stack Developer' → fullStackDeveloper).",
          },
        },
        {
          name: 'lines',
          type: 'array',
          label: 'Lignes de code',
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              label: 'Clé',
            },
            {
              name: 'value',
              type: 'text',
              required: true,
              label: 'Valeur',
            },
            {
              name: 'color',
              type: 'select',
              label: 'Couleur de la valeur',
              options: [
                { label: 'Vert', value: '#34d399' },
                { label: 'Ambre', value: '#fbbf24' },
                { label: 'Rose', value: '#f9a8d4' },
                { label: 'Violet', value: '#a78bfa' },
                { label: 'Bleu', value: '#60a5fa' },
              ],
              defaultValue: '#34d399',
            },
          ],
        },
        {
          name: 'footerText',
          type: 'text',
          label: 'Texte de pied de carte',
          defaultValue: 'ready to build',
        },
      ],
    },
    {
      name: 'showStats',
      type: 'checkbox',
      label: 'Afficher les statistiques (sous la code card)',
      defaultValue: true,
    },
    {
      name: 'stats',
      type: 'array',
      label: 'Statistiques',
      maxRows: 4,
      defaultValue: [
        { value: '3+', label: 'Years of Experience' },
        { value: '77', label: 'Payload Blocks' },
        { value: '50+', label: 'React Components' },
      ],
      fields: [
        {
          name: 'value',
          type: 'text',
          required: true,
          label: 'Valeur',
        },
        {
          name: 'label',
          type: 'text',
          localized: true,
          required: true,
          label: 'Libellé',
        },
      ],
    },
    {
      name: 'animationStyle',
      type: 'select',
      label: 'Animation Style',
      options: [
        { label: 'Fade In', value: 'fadeIn' },
        { label: 'Slide Up', value: 'slideUp' },
        { label: 'Typewriter', value: 'typewriter' },
        { label: 'Glitch', value: 'glitch' },
      ],
      defaultValue: 'fadeIn',
    },
    {
      name: 'showParticles',
      type: 'checkbox',
      label: 'Show Particle Animation',
      defaultValue: false,
    },
  ],
}
