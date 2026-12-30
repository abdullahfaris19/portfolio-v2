
import {
  Layers,
  Warehouse,
  Package,
  ShoppingCart,
  ShieldCheck,
  Code2,
  Sparkles,
  Coffee,
  Zap,
  Monitor,
  Gift,
  CalendarDays,
  Database,
  Users,
} from 'lucide-react'

const featureIcons = {
  layers: Layers,
  warehouse: Warehouse,
  package: Package,
  cart: ShoppingCart,
  shield: ShieldCheck,
  code: Code2,
  sparkles: Sparkles,
  coffee: Coffee,
  zap: Zap,
  monitor: Monitor,
  gift: Gift,
  calendar: CalendarDays,
  database: Database,
  users: Users,
}

function CaseStudyFeatures({ features }) {
  return (
    <section
      id="features"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="features-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          04 / Functionality
        </p>

        <h2 id="features-heading">
          Key features
        </h2>

        <p>
          Core capabilities and their current
          development status.
        </p>

      </div>

      <div className="case-feature-grid">

        {features.map((feature) => {
          const Icon =
            featureIcons[feature.icon] || Code2

          const statusClass = feature.status
            .toLowerCase()
            .replaceAll(' ', '-')

          return (
            <article
              key={feature.key || feature.title}
              className="case-feature-card case-reveal"
            >

              <div className="case-feature-icon">
                <Icon
                  size={25}
                  aria-hidden="true"
                />
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <span
                className={`case-status ${statusClass}`}
              >
                {feature.status}
              </span>

            </article>
          )
        })}

      </div>

    </section>
  )
}

export default CaseStudyFeatures
