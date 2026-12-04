import { createCrudService } from './db.js'

const invitations = createCrudService('invitations')

export const getInvitations = invitations.list
export const getInvitationById = invitations.getById
export const createInvitation = invitations.create
export const updateInvitation = invitations.update
export const deleteInvitation = invitations.remove
