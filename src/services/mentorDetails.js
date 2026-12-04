import { createCrudService } from './db.js'

const mentorDetails = createCrudService('mentor_details')

export const getMentorDetails = mentorDetails.list
export const getMentorDetailsById = mentorDetails.getById
export const createMentorDetails = mentorDetails.create
export const updateMentorDetails = mentorDetails.update
export const deleteMentorDetails = mentorDetails.remove
