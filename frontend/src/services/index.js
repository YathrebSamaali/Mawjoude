// Services index: re-export existing service modules for progressive migration.
export { default as apiClient } from './apiClient';
export { default as realApiService } from './realApiService';
export { default as userService } from './userService';
export { default as recommendationService } from './recommendationService';
export { default as adminService } from './adminService';
export * from './apiEndpoints';
