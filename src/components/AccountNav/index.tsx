'use client'

import { Button } from '@/components/ui/button'
import clsx from 'clsx'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = {
  className?: string
}

export const AccountNav: React.FC<Props> = ({ className }) => {
  const pathname = usePathname()

  return (
    <div
      className={clsx(
        'rounded-2xl border border-[#e7eaf2] bg-[#eef3ff]/50 p-5',
        className,
      )}
    >
      <ul className="flex flex-col gap-1.5">
        <li>
          <Button asChild variant="link" className="px-0">
            <Link
              href="/account"
              className={clsx('text-sm font-semibold hover:no-underline', {
                'text-[#2454ce]': pathname === '/account',
                'text-[#5369a8] hover:text-[#07164f]': pathname !== '/account',
              })}
            >
              Account settings
            </Link>
          </Button>
        </li>

        <li>
          <Button asChild variant="link" className="px-0">
            <Link
              href="/account/addresses"
              className={clsx('text-sm font-semibold hover:no-underline', {
                'text-[#2454ce]': pathname === '/account/addresses',
                'text-[#5369a8] hover:text-[#07164f]': pathname !== '/account/addresses',
              })}
            >
              Addresses
            </Link>
          </Button>
        </li>

        <li>
          <Button
            asChild
            variant="link"
            className={clsx('px-0 text-sm font-semibold hover:no-underline', {
              'text-[#2454ce]': pathname === '/orders' || pathname.includes('/orders'),
              'text-[#5369a8] hover:text-[#07164f]':
                pathname !== '/orders' && !pathname.includes('/orders'),
            })}
          >
            <Link href="/orders">Orders</Link>
          </Button>
        </li>
      </ul>

      <hr className="my-2 w-full border-[#dce5ff]" />

      <Button
        asChild
        variant="link"
        className="px-0 text-sm font-semibold text-[#c43c58] hover:no-underline"
      >
        <Link href="/logout">Log out</Link>
      </Button>
    </div>
  )
}
