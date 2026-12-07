import {
  AdminDashboardResponse,
  AdminLog,
  AdminReportDetailResponse,
  AdminUserDetailResponse,
  AdminUserListItem,
  AuthResponse,
  PlatformReport,
  ReviewWithBooking,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiService {
  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  private headers(withAuth = false): HeadersInit {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (withAuth) {
      const token = this.getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API_URL}${endpoint}`, options);
    const text = await res.text();
    let data: any = null;

    if (text && text.trim().length > 0) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!res.ok) {
      const error = data || { message: 'Erro na requisição' };
      const requestError = new Error(
        (typeof error === 'object' && error?.message) ? error.message : 'Erro na requisição'
      ) as Error & Record<string, any>;
      if (typeof error === 'object' && error !== null) {
        Object.assign(requestError, error);
      }
      throw requestError;
    }

    return data as T;
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ email, password }),
    });
  }

  async register(data: any) {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(data),
    });
  }

  async requestPasswordReset(email: string) {
    return this.request<{ success: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ email }),
    });
  }

  async validatePasswordResetToken(token: string) {
    return this.request<{ valid: boolean }>('/auth/validate-reset-token', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ token }),
    });
  }

  async resetPassword(token: string, password: string) {
    return this.request<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ token, password }),
    });
  }

  async getProfile() {
    return this.request<any>('/users/me', {
      headers: this.headers(true),
    });
  }

  async updateProfile(data: any) {
    return this.request<any>('/users/me', {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getSavedAddresses() {
    return this.request<any[]>('/users/me/addresses', {
      headers: this.headers(true),
    });
  }

  async createSavedAddress(data: any) {
    return this.request<any>('/users/me/addresses', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async updateSavedAddress(id: string, data: any) {
    return this.request<any>(`/users/me/addresses/${id}`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async removeSavedAddress(id: string) {
    return this.request<{ success: boolean }>(`/users/me/addresses/${id}/remove`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getDependents() {
    return this.request<any[]>('/users/me/dependents', {
      headers: this.headers(true),
    });
  }

  async getPatientProfile() {
    return this.request<any | null>('/users/me/patient-profile', {
      headers: this.headers(true),
    });
  }

  async updatePatientProfile(data: { name: string; age: number; disorder?: string; conditions?: string[]; notes?: string }) {
    return this.request<any>('/users/me/patient-profile', {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async createDependent(data: { name: string; age: number; disorder?: string; conditions?: string[]; notes?: string }) {
    return this.request<any>('/users/me/dependents', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async updateDependent(id: string, data: { name: string; age: number; disorder?: string; conditions?: string[]; notes?: string }) {
    return this.request<any>(`/users/me/dependents/${id}`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async removeDependent(id: string) {
    return this.request<{ success: boolean }>(`/users/me/dependents/${id}/remove`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async requestBanReview(email: string, message?: string) {
    return this.request<{ success: boolean; message: string }>('/auth/request-ban-review', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ email, message }),
    });
  }

  // Caregivers
  async getCaregivers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/caregivers?${query}`, {
      headers: this.headers(),
    });
  }

  async getCaregiver(id: string) {
    return this.request<any>(`/caregivers/${id}`, {
      headers: this.headers(),
    });
  }

  async createCaregiverProfile(data: any) {
    return this.request<any>('/caregivers', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async updateCaregiverProfile(id: string, data: any) {
    return this.request<any>(`/caregivers/${id}`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getMyCaregiverProfile() {
    return this.request<any>('/caregivers/user/me', {
      headers: this.headers(true),
    });
  }

  async uploadCaregiverVerification(id: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const token = this.getToken();
    const res = await fetch(`${API_URL}/caregivers/${id}/professional-verification`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || 'Não foi possível enviar o documento.');
    return data;
  }

  // Bookings
  async createBooking(data: any) {
    return this.request<any>('/bookings', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async reviewAdminCaregiverVerification(id: string, data: { status: 'approved' | 'rejected'; notes?: string }) {
    return this.request<any>(`/admin/caregivers/${id}/verification`, {
      method: 'PATCH',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getMyBookings() {
    return this.request<any>('/bookings/my', {
      headers: this.headers(true),
    });
  }

  async updateBookingStatus(id: string, status: string) {
    return this.request<any>(`/bookings/${id}/status`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify({ status }),
    });
  }

  async checkInBooking(id: string, latitude: number, longitude: number) {
    return this.request<any>(`/bookings/${id}/check-in`, {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Reviews
  async getReviews(caregiverId: string) {
    return this.request<any>(`/reviews/caregiver/${caregiverId}`, {
      headers: this.headers(),
    });
  }

  async getMyReviews(): Promise<ReviewWithBooking[]> {
    return this.request<ReviewWithBooking[]>('/reviews/my-reviews', {
      headers: this.headers(true),
    });
  }

  async createReview(data: any) {
    return this.request<any>('/reviews', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  // Payments
  async getPaymentByBooking(bookingId: string) {
    return this.request<any>(`/payments/booking/${bookingId}`, {
      headers: this.headers(true),
    });
  }

  async ensurePaymentByBooking(bookingId: string) {
    return this.request<any>(`/payments/booking/${bookingId}`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getMyPayments() {
    return this.request<any>('/payments/my', {
      headers: this.headers(true),
    });
  }

  async generatePixPayment(bookingId: string) {
    return this.request<any>(`/payments/pix/${bookingId}`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async simulatePayment(bookingId: string) {
    return this.request<any>(`/payments/simulate/${bookingId}`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getWithdrawalBalance() {
    return this.request<any>('/payments/withdraw/balance', {
      headers: this.headers(true),
    });
  }

  async requestWithdrawal(amount: number) {
    return this.request<any>('/payments/withdraw', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify({ amount }),
    });
  }

  async getMercadoPagoConnectUrl() {
    return this.request<{ url: string }>('/payments/oauth/connect', {
      headers: this.headers(true),
    });
  }

  async getServiceTypes(category?: string) {
    const query = category ? `?category=${category}` : '';
    return this.request<any>(`/services${query}`, {
      headers: this.headers(),
    });
  }

  async getServiceType(key: string) {
    return this.request<any>(`/services/${key}`, {
      headers: this.headers(),
    });
  }

  async calculateServicePrice(serviceKey: string, durationKey: string, pricePerHour?: number) {
    const query = new URLSearchParams({
      duration: durationKey,
      ...(pricePerHour && { pricePerHour: String(pricePerHour) }),
    }).toString();
    return this.request<any>(`/services/${serviceKey}/calculate?${query}`, {
      headers: this.headers(),
    });
  }

  async canReviewCaregiver(caregiverId: string) {
    return this.request<{
      canReview: boolean;
      bookingId?: string;
      bookings?: Array<{
        _id: string;
        serviceName: string;
        startDate: string;
        endDate: string;
        totalAmount: number;
        durationLabel?: string;
      }>;
    }>(
      `/reviews/can-review/${caregiverId}`,
      { headers: this.headers(true) },
    );
  }

  async getCaregiverAvailability(id: string) {
    return this.request<any>(`/caregivers/${id}/availability`, {
      headers: this.headers(),
    });
  }

  async getCaregiverBookedDates(id: string) {
    return this.request<string[]>(`/caregivers/${id}/booked-dates`, {
      headers: this.headers(),
    });
  }

  async getCaregiverBookings(id: string) {
    return this.request<any[]>(`/caregivers/${id}/bookings`, {
      headers: this.headers(),
    });
  }

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    const res = await fetch(`${API_URL}/users/me/avatar`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    const text = await res.text();
    let data: any = null;

    if (text && text.trim().length > 0) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!res.ok) {
      const error = data || { message: 'Erro ao enviar imagem' };
      throw new Error((typeof error === 'object' && error?.message) ? error.message : 'Erro ao enviar imagem');
    }

    return data;
  }
  async removeAvatar() {
    return this.request<any>('/users/me/avatar/remove', {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async touchPresence() {
    return this.request<{ success: boolean }>('/users/me/presence', {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async setOfflinePresence() {
    return this.request<{ success: boolean }>('/users/me/presence/offline', {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getOrCreateConversation(bookingId: string) {
    return this.request<any>(`/chat/booking/${bookingId}`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getConversations() {
    return this.request<any[]>('/chat/conversations', {
      headers: this.headers(true),
    });
  }

  async getMessages(conversationId: string) {
    return this.request<any[]>(`/chat/messages/${conversationId}`, {
      headers: this.headers(true),
    });
  }

  // Feedback
  async createFeedback(data: any) {
    return this.request<any>('/feedback', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getFeedbackByBooking(bookingId: string) {
    return this.request<any[]>(`/feedback/booking/${bookingId}`, {
      headers: this.headers(true),
    });
  }

  async getFeedbackSent() {
    return this.request<any[]>('/feedback/sent', {
      headers: this.headers(true),
    });
  }

  async getFeedback(id: string) {
    return this.request<any>(`/feedback/${id}`, {
      headers: this.headers(true),
    });
  }

  async updateFeedback(id: string, data: any) {
    return this.request<any>(`/feedback/${id}`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async deleteFeedback(id: string) {
    return this.request<any>(`/feedback/${id}`, {
      method: 'DELETE',
      headers: this.headers(true),
    });
  }

  async checkDayFeedback(bookingId: string, dayNumber: number) {
    return this.request<any>(`/feedback/check/${bookingId}/${dayNumber}`, {
      headers: this.headers(true),
    });
  }

  async favoriteCaregiver(caregiverId: string) {
    return this.request<any>(`/users/me/favorite/${caregiverId}`, {
      method: 'POST',
      headers: this.headers(true),
      // Remova o body, não é mais necessário
    });
  }

  async removeFavoriteCaregiver(caregiverId: string) {
    return this.request<any>(`/users/me/favorite/${caregiverId}/remove`, {
      method: 'POST',
      headers: this.headers(true),
    });
  }

  async getFavoriteCaregivers() {
    return this.request<any[]>('/users/favorites/caregivers', {
      headers: this.headers(true),
    });
  }

  async createPlatformReport(data: {
    source: 'chat' | 'service';
    bookingId?: string;
    conversationId?: string;
    reason: string;
    description?: string;
  }) {
    return this.request<PlatformReport>('/reports', {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getAdminDashboard() {
    return this.request<AdminDashboardResponse>('/admin/dashboard', {
      headers: this.headers(true),
    });
  }

  async getAdminUsers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<AdminUserListItem[]>(`/admin/users${query ? `?${query}` : ''}`, {
      headers: this.headers(true),
    });
  }

  async getAdminUserDetail(id: string) {
    return this.request<AdminUserDetailResponse>(`/admin/users/${id}`, {
      headers: this.headers(true),
    });
  }

  async updateAdminUserModeration(
    id: string,
    data: {
      action: 'ban' | 'unban' | 'watchlist' | 'clear_watch';
      reason?: string;
    },
  ) {
    return this.request<any>(`/admin/users/${id}/moderation`, {
      method: 'PATCH',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getAdminReports(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<PlatformReport[]>(`/admin/reports${query ? `?${query}` : ''}`, {
      headers: this.headers(true),
    });
  }

  async getAdminReportDetail(id: string) {
    return this.request<AdminReportDetailResponse>(`/admin/reports/${id}`, {
      headers: this.headers(true),
    });
  }

  async reviewAdminReport(
    id: string,
    data: {
      status?: 'pending' | 'under_review' | 'resolved' | 'dismissed';
      action?: 'none' | 'watchlist' | 'ban' | 'dismiss' | 'unban';
      notes?: string;
    },
  ) {
    return this.request<AdminReportDetailResponse>(`/admin/reports/${id}/review`, {
      method: 'PATCH',
      headers: this.headers(true),
      body: JSON.stringify(data),
    });
  }

  async getAdminLogs(limit = 40) {
    return this.request<AdminLog[]>(`/admin/logs?limit=${limit}`, {
      headers: this.headers(true),
    });
  }


  // Genérico GET
  async get(endpoint: string) {
    return this.request<any>(endpoint, {
      headers: this.headers(true),
    });
  }
}

export const api = new ApiService();
