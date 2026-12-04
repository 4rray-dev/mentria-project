import { createCrudService } from './db.js'

const notifications = createCrudService('notifications')

export const getNotifications = notifications.list
export const getNotificationById = notifications.getById
export const createNotification = notifications.create
export const updateNotification = notifications.update
export const deleteNotification = notifications.remove
