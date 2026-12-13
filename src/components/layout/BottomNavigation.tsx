import type { Ref } from 'react'
import {
  BookOpen,
  Heart,
  House,
  MessageCircle,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { resolveCareDestination } from '@/app/navigation-state'
import type { CareNavigationState } from '@/app/navigation-state'
import { patientRoutes, usePatientLinkState } from '@/app/routes'
import type { PrimaryDestination } from '@/app/routes'
import { Icon } from '@/components/ui/Icon'

const destinationIcons = {
  account: UserRound,
  education: BookOpen,
  home: House,
  messages: MessageCircle,
  care: Heart,
  doctors: Stethoscope,
}

type BottomNavigationProps = {
  care: CareNavigationState
  selected?: PrimaryDestination
  ref?: Ref<HTMLElement>
}

export function BottomNavigation({
  care,
  selected,
  ref,
}: BottomNavigationProps) {
  const state = usePatientLinkState()
  // DOM order follows the reading order. An RTL grid lays this out from right to left.
  const destinations = [
    resolveCareDestination(care),
    'messages',
    'home',
    'education',
    'account',
  ] as const

  return (
    <nav ref={ref} aria-label="ناوبری اصلی" className="hf-bottom-nav" dir="rtl">
      <ul className="hf-bottom-nav-items">
        {destinations.map((destination) => (
          <li key={destination}>
            <Link
              to={patientRoutes[destination].path}
              state={state}
              className="hf-bottom-destination"
              data-destination={destination}
              aria-current={selected === destination ? 'page' : undefined}
            >
              <Icon icon={destinationIcons[destination]} size={24} />
              <span>
                {destination === 'home'
                  ? patientRoutes.home.navLabel
                  : patientRoutes[destination].title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
