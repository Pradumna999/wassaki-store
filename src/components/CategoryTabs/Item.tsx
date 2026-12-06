'use client'
import clsx from 'clsx'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type Props = {
  href: string
  title: string
}

export function Item({ href, title }: Props) {
  const pathname = usePathname()
  const active = pathname === href
  const DynamicTag = active ? 'p' : Link

  return (
    <li className="mt-2 flex text-sm text-[#07164f]">
      <DynamicTag
        className={clsx(
          'w-full rounded-md px-2 py-1 text-sm font-semibold text-[#5369a8] transition hover:bg-[#eef3ff] hover:text-[#07164f]',
          {
            'bg-[#07164f] text-white hover:bg-[#07164f] hover:text-white': active,
          },
        )}
        href={href}
        prefetch={!active ? false : undefined}
      >
        {title}
      </DynamicTag>
    </li>
  )
}
