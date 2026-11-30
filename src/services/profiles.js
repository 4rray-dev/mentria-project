import { createCrudService } from './db.js'

const profiles = createCrudService('profiles')

export const getProfiles = profiles.list
export const getProfileById = profiles.getById
export const createProfile = profiles.create
export const updateProfile = profiles.update
export const deleteProfile = profiles.remove

export const getMentors = (academyId, filters = {}) =>
  profiles.list(academyId, { ...filters, role: 'mentor' })
