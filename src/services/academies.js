import { createAcademyRecord, createCrudService, findAcrossAcademies } from './db.js'

// Akademi kaydının academy_id değeri kendi id'sidir; kullanıcı yalnızca kendi akademisine erişir.
const academies = createCrudService('academies')

export const getAcademy = (academyId) => academies.getById(academyId, academyId)
export const updateAcademy = (academyId, changes) => academies.update(academyId, academyId, changes)

// Süper admin paneli (FE-32): tüm akademiler ve yeni akademi
export const getAllAcademies = () => findAcrossAcademies('academies')
export const createAcademy = (data) => createAcademyRecord(data)
