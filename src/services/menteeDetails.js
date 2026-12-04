import { createCrudService } from './db.js'

const menteeDetails = createCrudService('mentee_details')

export const getMenteeDetails = menteeDetails.list
export const getMenteeDetailsById = menteeDetails.getById
export const createMenteeDetails = menteeDetails.create
export const updateMenteeDetails = menteeDetails.update
export const deleteMenteeDetails = menteeDetails.remove
