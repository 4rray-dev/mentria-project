import { createCrudService } from './db.js'

const requests = createCrudService('mentorship_requests')

export const getRequests = requests.list
export const getRequestById = requests.getById
export const createRequest = requests.create
export const updateRequest = requests.update
export const deleteRequest = requests.remove
