import ApiResponse from '../utils/ApiResponse.js'
import asyncHandler from '../utils/asyncHandler.js'

import {
  skillService,
} from '../services/skillService.js'

import {
  createContentController,
} from './contentController.js'

export function createSkillController(
  service = skillService
) {
  const contentController =
    createContentController(
      service,
      'Skill'
    )

  const getGroupedSkills = asyncHandler(
    async (req, res) => {
      const result =
        await service.getGroupedSkills(
          req.validated.query
        )

      return res.status(200).json(
        new ApiResponse(
          200,
          result,
          'Grouped skills retrieved successfully.'
        )
      )
    }
  )

  return {
    ...contentController,
    getGroupedSkills,
  }
}

export const skillController =
  createSkillController()