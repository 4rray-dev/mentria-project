import { createCrudService } from './db.js'

const milestones = createCrudService('milestones')

export const getMilestones = milestones.list
export const getMilestoneById = milestones.getById
export const createMilestone = milestones.create
export const updateMilestone = milestones.update
export const deleteMilestone = milestones.remove
