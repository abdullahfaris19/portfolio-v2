
import { useState } from 'react'

import {
  FileText,
  Download,
  Eye,
  Globe2,
  CalendarDays,
  LoaderCircle,
  CircleAlert,
} from 'lucide-react'

import {
  profile,
  getResumeUrl,
  formatProfileDate,
} from '../../config/profile'

import useResumeAvailability
  from '../../hooks/useResumeAvailability'

import ResumeIllustration
  from './ResumeIllustration'

import ResumePreview
  from './ResumePreview'

function formatFileSize(bytes) {
  if (!bytes) return null

  if (bytes >= 1024 * 1024) {
    return `${(
      bytes / (1024 * 1024)
    ).toFixed(2)} MB`
  }

  return `${Math.max(
    1,
    Math.round(bytes / 1024)
  )} KB`
}

function ResumeCard() {
  const [previewOpen, setPreviewOpen] =
    useState(false)

  const resume = profile.resume

  const url = getResumeUrl()

  const { status, size } =
    useResumeAvailability(url)

  const available = status === 'available'

  const updatedDate =
    formatProfileDate(resume.updatedAt)

  const fileSize = formatFileSize(size)

  return (
    <>

      <article className="resume-card about-reveal">

        <ResumeIllustration />

        <div className="resume-card-content">

          <div className="resume-card-heading">

            <div className="resume-card-icon">

              <FileText
                size={27}
                aria-hidden="true"
              />

            </div>

            <div>

              <span className="profile-small-label">
                Professional resume
              </span>

              <h3>{profile.name}</h3>

              <p>{profile.title}</p>

            </div>

          </div>

          <p className="resume-description">
            {resume.description}
          </p>

          <div className="resume-metadata">

            <span>

              <FileText
                size={15}
                aria-hidden="true"
              />

              {resume.format}

              {fileSize && ` · ${fileSize}`}

            </span>

            <span>

              <Globe2
                size={15}
                aria-hidden="true"
              />

              {resume.language}

            </span>

            {updatedDate && (

              <span>

                <CalendarDays
                  size={15}
                  aria-hidden="true"
                />

                Updated {updatedDate}

              </span>

            )}

          </div>

          <div
            className="resume-availability"
            role="status"
            aria-live="polite"
          >

            {status === 'loading' && (

              <span className="resume-loading">

                <LoaderCircle
                  size={16}
                  aria-hidden="true"
                />

                Checking resume availability...

              </span>

            )}

            {available && (

              <span className="resume-available">

                <i aria-hidden="true" />

                Available for download

              </span>

            )}

            {status === 'unavailable' && (

              <span className="resume-unavailable">

                <CircleAlert
                  size={16}
                  aria-hidden="true"
                />

                Resume is currently unavailable.

              </span>

            )}

            {status === 'disabled' && (

              <span className="resume-unavailable">
                Resume will be available soon.
              </span>

            )}

          </div>

          <div className="resume-card-actions">

            {available ? (

              <a
                href={url}
                download={resume.filename}
                className="resume-button resume-button-primary"
              >

                <Download
                  size={19}
                  aria-hidden="true"
                />

                Download CV

              </a>

            ) : (

              <button
                type="button"
                disabled
                className="resume-button resume-button-primary"
              >

                <Download
                  size={19}
                  aria-hidden="true"
                />

                Download CV

              </button>

            )}

            <button
              type="button"
              disabled={!available}
              className="resume-button resume-button-secondary"
              onClick={() => setPreviewOpen(true)}
            >

              <Eye
                size={19}
                aria-hidden="true"
              />

              Preview CV

            </button>

          </div>

        </div>

      </article>

      {previewOpen && available && (

        <ResumePreview
          url={url}
          filename={resume.filename}
          name={profile.name}
          onClose={() => setPreviewOpen(false)}
        />

      )}

    </>
  )
}

export default ResumeCard
