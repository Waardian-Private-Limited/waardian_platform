import { apiClient } from './apiClient';
import { encryptPayload } from './crypto';

export async function login({
  type,
  email,
  password,
  mobile,
}: {
  type: 'password' | 'otp';
  email?: string;
  password?: string;
  mobile?: string;
}) {
  const payload = type === 'password' ? { email, password } : { mobile };
  const encrypted = encryptPayload(payload);
  return await apiClient('/auth/weblogin', {
    method: 'POST',
    body: { data: encrypted },
  });
}

export async function verifyOtp(mobile: string, otp: string) {
  const encrypted = encryptPayload({ mobile, otp });
  return await apiClient('/auth/verify-otp', {
    method: 'POST',
    body: { data: encrypted },
  });
}

export async function checkSession() {
  return await apiClient('/auth/session', {
    method: 'GET',
    withAuth: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

export async function logout() {
  return await apiClient('/auth/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

export async function fetchSocieties() {
  try {
    const response = await apiClient('/superadmin/societies', {
      method: 'GET',
    });
    // console.log('Fetched societies response:', response);
    // Handle both direct array and { societies: [] } response
    const societies = Array.isArray(response) ? response : response.societies || [];
    // console.log('Processed societies:', societies);
    return societies;
  } catch (error) {
    console.error('Error fetching societies:', error);
    throw error;
  }
}

export async function createSociety(data: { name: string; address: string; adminEmail: string; status: string }) {
  try {
    const response = await apiClient('/superadmin/societies', {
      method: 'POST',
      body: data,
    });
    return response;
  } catch (error) {
    console.error('Error creating society:', error);
    throw error;
  }
}

export async function updateSociety(id: number, data: { name: string; address: string; adminEmail: string; status: string }) {
  try {
    const response = await apiClient(`/superadmin/societies/${id}`, {
      method: 'PUT',
      body: data,
    });
    return response;
  } catch (error) {
    console.error('Error updating society:', error);
    throw error;
  }
}

export async function deleteSociety(id: number) {
  try {
    const response = await apiClient(`/superadmin/societies/${id}`, {
      method: 'DELETE',
    });
    return response;
  } catch (error) {
    console.error('Error deleting society:', error);
    throw error;
  }
}

export async function updateMerchantMapper(data: { 
  societyId: number; 
  easebuzz_key: string; 
  easebuzz_salt: string;
  preferred_gateway?: string;
}) {
  try {
    const response = await apiClient('/superadmin/merchant-mapper', {
      method: 'POST',
      body: data,
    });
    return response;
  } catch (error) {
    console.error('Error updating merchant mapper:', error);
    throw error;
  }
}
export async function getAppVersions() {
  return await apiClient('/superadmin/app-versions', {
    method: 'GET',
    withAuth: true
  });
}

export async function createAppVersion(data: {
  version: string;
  source_platform: 'mobile' | 'web';
  is_force_update: boolean;
  release_notes: string;
}) {
  return await apiClient('/superadmin/app-versions', {
    method: 'POST',
    body: data,
    withAuth: true
  });
}

export async function updateAppVersion(id: number, data: {
  version?: string;
  source_platform?: 'mobile' | 'web';
  is_force_update?: boolean;
  release_notes?: string;
  is_active?: boolean;
}) {
  return await apiClient(`/superadmin/app-versions/${id}`, {
    method: 'PUT',
    body: data,
    withAuth: true
  });
}

export async function deleteAppVersion(id: number) {
  return await apiClient(`/superadmin/app-versions/${id}`, {
    method: 'DELETE',
    withAuth: true
  });
}

export interface Lead {
  id: number;
  Name: string;
  Email: string;
  Phone: string;
  Type: string | null;
  TypeName: string | null;
  Status: string;
  LeadSource: string;
  /** Website form: demo, founding, referral, contact or whitelabel. Null for older leads. */
  Form: string | null;
  Notes: string | null;
  /** Form fields and attribution (landingPage, utm_*, referrer) sent by the website. */
  Details: Record<string, string | number | boolean> | null;
  CreatedAt: string;
  UpdatedAt: string;
}

export async function getLeads(): Promise<{ success: boolean; data: Lead[] }> {
  return await apiClient('/superadmin/leads', {
    method: 'GET',
    withAuth: true
  });
}
