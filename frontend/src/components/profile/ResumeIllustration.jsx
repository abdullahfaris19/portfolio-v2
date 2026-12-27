
import {
  FileText,
  Download,
  CheckCircle2,
} from 'lucide-react'

function ResumeIllustration() {
  return (
    <div
      className="resume-illustration"
      aria-hidden="true"
    >

      <div className="resume-illustration-grid" />

      <div className="resume-illustration-glow" />

      <div className="resume-orbit resume-orbit-one" />

      <div className="resume-orbit resume-orbit-two" />

      <div className="resume-paper resume-paper-back" />

      <div className="resume-paper resume-paper-front">

        <div className="resume-paper-header">

          <div className="resume-paper-avatar">
            AF
          </div>

          <div className="resume-paper-heading">

            <div className="resume-paper-name">
              Abdullah Faris
            </div>

            <div className="resume-paper-role">
              Software Developer
            </div>

          </div>

        </div>

        <div className="resume-paper-divider" />

        {[
          'PROFILE',
          'EDUCATION',
          'TECHNICAL SKILLS',
          'PROJECTS',
        ].map((section) => (

          <div
            key={section}
            className="resume-paper-section"
          >

            <span>{section}</span>

            <i />

            <i />

            <i />

          </div>

        ))}

      </div>

      <div className="resume-floating-icon resume-file-icon">
        <FileText size={24} />
      </div>

      <div className="resume-floating-icon resume-download-icon">
        <Download size={22} />
      </div>

      <div className="resume-floating-label">

        <CheckCircle2 size={16} />

        <span>PDF Resume</span>

      </div>

    </div>
  )
}

export default ResumeIllustration
