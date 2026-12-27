
import {
  CheckCircle2,
  Clock3,
  CircleDashed,
  CircleDot,
} from 'lucide-react'

const statusConfig = {
  Completed: {
    icon: CheckCircle2,
    className: 'completed',
  },

  Ongoing: {
    icon: Clock3,
    className: 'ongoing',
  },

  'In Progress': {
    icon: CircleDot,
    className: 'ongoing',
  },

  Planned: {
    icon: CircleDashed,
    className: 'planned',
  },
}

function ExperienceStatus({ status }) {
  const config =
    statusConfig[status] || statusConfig.Planned

  const Icon = config.icon

  return (
    <span
      className={
        `experience-status experience-status-${config.className}`
      }
    >
      <Icon size={14} aria-hidden="true" />

      {status || 'Planned'}
    </span>
  )
}

export default ExperienceStatus
