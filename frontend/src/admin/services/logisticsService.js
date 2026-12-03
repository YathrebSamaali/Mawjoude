import apiClient from '../../shared/services/apiClient';

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const logisticsService = {
  getReceptions: async (page = 0, size = 50) => unwrap(await apiClient.get('/admin/hub/receptions', { params: { page, size } })),
  confirmReception: async (sellerOrderId, payload) => unwrap(await apiClient.post(`/admin/hub/receptions/${sellerOrderId}/confirm`, payload)),
  getDeliveries: async (page = 0, size = 50) => unwrap(await apiClient.get('/admin/deliveries', { params: { page, size } })),
  getFailedDeliveries: async (page = 0, size = 50) => unwrap(await apiClient.get('/admin/deliveries/failed', { params: { page, size } })),
  createDelivery: async (orderId, deliveryCompanyId) => unwrap(await apiClient.post('/admin/deliveries', { deliveryCompanyId }, { params: { orderId } })),
  assignCarrier: async (deliveryId, deliveryCompanyId) => unwrap(await apiClient.patch(`/admin/deliveries/${deliveryId}/carrier`, null, { params: { deliveryCompanyId } })),
  cancelDelivery: async (deliveryId) => unwrap(await apiClient.post(`/admin/deliveries/${deliveryId}/cancel`)),
  markReturned: async (deliveryId) => unwrap(await apiClient.post(`/admin/deliveries/${deliveryId}/return`)),
  getCompanies: async () => unwrap(await apiClient.get('/admin/delivery-companies')),
  createCompany: async (payload) => unwrap(await apiClient.post('/admin/delivery-companies', payload)),
  setCompanyActive: async (id, active) => unwrap(await apiClient.patch(`/admin/delivery-companies/${id}/active`, null, { params: { active } })),
};

export default logisticsService;
