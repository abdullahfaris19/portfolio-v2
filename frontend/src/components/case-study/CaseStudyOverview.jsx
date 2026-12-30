
import {
  BookOpen,
  Target,
  Lightbulb,
} from 'lucide-react'

function CaseStudyOverview({
  study,
  visibleSectionIds,
}) {
  const sections = [
    {
      id: 'overview',
      number: '01',
      label: 'Introduction',
      title: 'Project overview',
      content: study.overview,
      Icon: BookOpen,
    },
    {
      id: 'problem',
      number: '02',
      label: 'The challenge',
      title: 'The problem',
      content: study.problem,
      Icon: Target,
    },
    {
      id: 'solution',
      number: '03',
      label: 'Development approach',
      title: 'The solution',
      content: study.solution,
      Icon: Lightbulb,
    },
  ]

  return (
    <>
      {sections
  .filter(
    (section) =>
      !visibleSectionIds ||
      visibleSectionIds.includes(section.id)
  )
  .map(
        ({
          id,
          number,
          label,
          title,
          content,
          Icon,
        }) => (

          <section
            key={id}
            id={id}
            tabIndex={-1}
            className="case-section"
            aria-labelledby={`${id}-heading`}
          >

            <div className="case-section-heading case-reveal">

              <p className="case-eyebrow">
                {number} / {label}
              </p>

              <h2 id={`${id}-heading`}>
                {title}
              </h2>

            </div>

            <div className="case-overview-card case-reveal">

              <div className="case-feature-icon">
                <Icon size={26} aria-hidden="true" />
              </div>

              <p>{content}</p>

            </div>

          </section>

        )
      )}
    </>
  )
}

export default CaseStudyOverview
