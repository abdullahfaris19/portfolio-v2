import {
  Project,
  Skill,
  Experience,
  Education,
} from '../models/index.js'

// Convert MongoDB aggregation results into publication counts.
export function countProjectStatuses(groups) {
  const counts = {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    other: 0,
  }

  for (const group of groups) {
    const count = group.count

    counts.total += count

    if (
      ['published', 'draft', 'archived']
        .includes(group._id)
    ) {
      counts[group._id] += count
    } else {
      counts.other += count
    }
  }

  return counts
}

export async function getDashboardSummary() {
  const [
    projectGroups,
    skillsCount,
    experienceCount,
    educationCount,
    recentProjects,
  ] = await Promise.all([

    // Count projects by publication status.
    Project.aggregate([
      {
        $group: {
          _id: '$publicationStatus',

          count: {
            $sum: 1,
          },
        },
      },
    ]),

    // Count records in the existing collections.
    Skill.countDocuments({}),

    Experience.countDocuments({}),

    Education.countDocuments({}),

    // Retrieve the five most recently updated projects.
    Project.find({})
      .select(
        'title slug category publicationStatus updatedAt'
      )
      .sort({
        updatedAt: -1,
        _id: -1,
      })
      .limit(5)
      .lean(),

  ])

  const projects =
    countProjectStatuses(projectGroups)

  return {
    statistics: {
      projects: projects.total,
      skills: skillsCount,
      experiences: experienceCount,
      educations: educationCount,
    },

    publication: projects,

    recentProjects: recentProjects.map(
      (project) => ({
        id: String(project._id),
        title: project.title,
        slug: project.slug,
        category: project.category,
        publicationStatus: project.publicationStatus,
        updatedAt: project.updatedAt,
      })
    ),

    generatedAt: new Date().toISOString(),
  }
}