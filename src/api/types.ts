// Shorthands for generated schemas (npm run api:gen). Do not declare new types here
import type { components, operations } from './schema'

type Schemas = components['schemas']

export type User = Schemas['User']
export type Role = Schemas['Role']

export type Machine = Schemas['Machine']
export type MachineDetails = operations['getMachine']['responses'][200]['content']['application/json']
export type MachineStatus = Schemas['MachineStatus']
export type MachineComponent = Schemas['MachineComponent']
export type MachineCreate = Schemas['MachineCreate']
export type MachineUpdate = Schemas['MachineUpdate']
export type MetricValue = Schemas['MetricValue']

export type Dictionaries = operations['getDictionaries']['responses'][200]['content']['application/json']
export type MetricDefinition = Schemas['MetricDefinition']
export type MetricDefinitionCreate = Schemas['MetricDefinitionCreate']
export type MetricDefinitionUpdate = Schemas['MetricDefinitionUpdate']
export type MetricType = MetricDefinition['type']
export type WorkType = Schemas['WorkType']
export type WorkTypeCreate = Schemas['WorkTypeCreate']
export type WorkTypeUpdate = Schemas['WorkTypeUpdate']

export type MeterReading = Schemas['MeterReading']
export type MeterReadingCreate = Schemas['MeterReadingCreate']

export type Task = Schemas['Task']
export type TaskAdvice = Schemas['TaskAdvice']
export type TaskStatus = Schemas['TaskStatus']
export type TaskCreate = Schemas['TaskCreate']

export type Incident = Schemas['Incident']
export type IncidentSeverity = Schemas['IncidentSeverity']
export type IncidentStatus = Schemas['IncidentStatus']
export type IncidentCreate = operations['createIncident']['requestBody']['content']['application/json']

export type Settings = Schemas['Settings']
export type SettingsUpdate = Schemas['SettingsUpdate']

export type UserStatus = Schemas['UserStatus']
export type UserStats = Schemas['UserStats']
export type UserStatsItem = UserStats['items'][number]
export type StatsOverview = operations['getStatsOverview']['responses'][200]['content']['application/json']

export type ServiceRecord = Schemas['ServiceRecord']
export type ServiceRecordCreate = Schemas['ServiceRecordCreate']
export type WorkResult = Schemas['WorkResult']
export type Photo = Schemas['Photo']
