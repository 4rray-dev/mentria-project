import { createCrudService } from './db.js'

const availabilitySlots = createCrudService('availability_slots')

export const getAvailabilitySlots = availabilitySlots.list
export const getAvailabilitySlotById = availabilitySlots.getById
export const createAvailabilitySlot = availabilitySlots.create
export const updateAvailabilitySlot = availabilitySlots.update
export const deleteAvailabilitySlot = availabilitySlots.remove
