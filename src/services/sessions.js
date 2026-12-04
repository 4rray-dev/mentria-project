import { createCrudService } from './db.js'

const sessions = createCrudService('sessions')

export const getSessions = sessions.list
export const getSessionById = sessions.getById
export const createSession = sessions.create
export const updateSession = sessions.update
export const deleteSession = sessions.remove
