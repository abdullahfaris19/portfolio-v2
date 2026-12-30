
import { useState } from 'react'

import {
  Coffee,
  Gift,
  LayoutDashboard,
  Package,
  ChartNoAxesColumn,
  FolderCode,
} from 'lucide-react'

import {
  resolveProjectImage,
} from '../../utils/projectCatalog'

function DashboardPreview() {
  const bars = [35, 58, 44, 76, 62, 91, 72]

  return (
    <div className="project-dashboard-mockup">

      <div className="project-dashboard-sidebar">

        <div className="project-dashboard-brand">
          <Package size={18} />
          <span>Inventory</span>
        </div>

        {[
          'Dashboard',
          'Products',
          'Warehouses',
          'Stock',
          'Orders',
          'Reports',
        ].map((item, index) => (
          <div
            key={item}
            className={`project-dashboard-nav ${
              index === 0 ? 'is-active' : ''
            }`}
          >
            {item}
          </div>
        ))}

      </div>

      <div className="project-dashboard-main">

        <div className="project-dashboard-heading">
          <LayoutDashboard size={15} />
          Overview
        </div>

        <div className="project-dashboard-stats">

          {[
            'Products',
            'Stock',
            'Orders',
          ].map((item) => (
            <div
              key={item}
              className="project-dashboard-stat"
            >
              <span>{item}</span>
              <div />
            </div>
          ))}

        </div>

        <div className="project-dashboard-charts">

          <div className="project-dashboard-chart">

            <span>
              <ChartNoAxesColumn size={12} />
              Inventory activity
            </span>

            <div className="project-chart-bars">

              {bars.map((height, index) => (
                <div
                  key={index}
                  style={{
                    height: `${height}%`,
                  }}
                />
              ))}

            </div>

          </div>

          <div className="project-dashboard-chart">

            <span>Stock overview</span>

            <div className="project-chart-donut" />

          </div>

        </div>

      </div>

    </div>
  )
}

function ProjectFallback({ project }) {

    if (project.previewType === 'generic') {
    return (
      <div className="project-fallback commerce-preview">
        <div className="project-fallback-content">
          <span className="project-fallback-brand">
            {project.title}
          </span>

          <strong>
            Project preview
          </strong>

          <span className="project-fallback-button">
            Image unavailable
          </span>
        </div>

        <div className="project-fallback-art">
          <FolderCode strokeWidth={1.2} />
        </div>

        <span className="project-preview-label">
          Illustrative preview
        </span>
      </div>
    )
  }

  if (project.previewType === 'dashboard') {
    return (
      <div className="project-fallback dashboard-preview">

        <DashboardPreview />

        <span className="project-preview-label">
          Illustrative preview
        </span>

      </div>
    )
  }

  const isCoffee =
    project.previewType === 'coffee'

  const Icon = isCoffee ? Coffee : Gift

  return (
    <div
      className={`project-fallback ${
        isCoffee
          ? 'coffee-preview'
          : 'commerce-preview'
      }`}
    >

      <div className="project-fallback-content">

        <span className="project-fallback-brand">
          {project.title}
        </span>

        <strong>
          {isCoffee
            ? 'Crafted with care.'
            : 'Gifts for every moment.'}
        </strong>

        <span className="project-fallback-button">
          {isCoffee
            ? 'Explore menu'
            : 'Explore collection'}
        </span>

      </div>

      <div className="project-fallback-art">
        <Icon strokeWidth={1.2} />
      </div>

      <span className="project-preview-label">
        Illustrative preview
      </span>

    </div>
  )
}

function ProjectPreview({ project }) {
  const [failedImage, setFailedImage] =
    useState(null)

  const imageUrl = resolveProjectImage(
    project,
    import.meta.env.BASE_URL
  )

  const showImage =
    imageUrl && failedImage !== imageUrl

  return (
    <div className="project-preview">
      <div className="project-preview-inner">
        {showImage ? (
          <img
            src={imageUrl}
            alt={project.imageAlt || project.title}

            loading="lazy"
            decoding="async"

            width={project.imageWidth || 1440}
            height={project.imageHeight || 900}

            className="project-preview-image"

            onError={() =>
              setFailedImage(imageUrl)
            }
          />
        ) : (
          <ProjectFallback project={project} />
        )}
      </div>

      <div
        className="project-preview-shine"
        aria-hidden="true"
      />
    </div>
  )
}

export default ProjectPreview
