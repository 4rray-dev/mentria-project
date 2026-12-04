import { createCrudService } from './db.js'

const goals = createCrudService('goals')

export const getGoals = goals.list
export const getGoalById = goals.getById
export const createGoal = goals.create
export const updateGoal = goals.update
export const deleteGoal = goals.remove
