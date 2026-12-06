import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const OtpCodes: CollectionConfig = {
  slug: 'otp-codes',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  admin: {
    group: 'Users',
    hidden: true,
  },
  fields: [
    {
      name: 'identifier',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'channel',
      type: 'select',
      options: ['phone', 'email'],
      required: true,
    },
    {
      name: 'code',
      type: 'text',
      required: true,
    },
    {
      name: 'purpose',
      type: 'select',
      options: ['login', 'register'],
      required: true,
    },
    {
      name: 'expiresAt',
      type: 'date',
      required: true,
    },
    {
      name: 'attempts',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
