import { createCrudService } from './db.js'

const sessionNotes = createCrudService('session_notes')

export const getSessionNotes = sessionNotes.list
export const getSessionNoteById = sessionNotes.getById
export const createSessionNote = sessionNotes.create
export const updateSessionNote = sessionNotes.update
export const deleteSessionNote = sessionNotes.remove
