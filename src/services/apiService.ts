import { 
  EmergencyAlert, 
  ReliefCamp, 
  InventoryItem, 
  IncidentReport, 
  MissingPersonReport, 
  LostAndFoundReport, 
  DisastrousPrecaution,
  UserSession,
  Persona
} from '../types';

const fetchJson = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });
  if (!res.ok) {
    const errText = await res.text();
    let parsedErr = 'Transaction refused by gateway';
    try {
      parsedErr = JSON.parse(errText).error || parsedErr;
    } catch {
      parsedErr = errText || parsedErr;
    }
    throw new Error(parsedErr);
  }
  return res.json() as Promise<T>;
};

// ==========================================
// 1. AUTHENTICATION & USER SESSIONS
// ==========================================
export const supabaseAuth = {
  async signUp(email: string, password: string, name: string, persona: Persona, department?: string): Promise<UserSession> {
    return fetchJson<UserSession>('/api/citizens/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, persona, department })
    });
  },

  async signIn(email: string, password: string): Promise<UserSession> {
    return fetchJson<UserSession>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ type: 'staff', employeeId: email, password })
    });
  },

  async signInCitizen(aadhaar: string, phoneNumber: string, otpValue: string, correctOtp: string): Promise<UserSession> {
    return fetchJson<UserSession>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ type: 'citizen', aadhaar, phoneNumber, otpValue, correctOtp })
    });
  },

  async resetPassword(email: string): Promise<boolean> {
    console.warn('Backend reset password triggered for:', email);
    return true;
  },

  async signOut(): Promise<void> {
    await fetchJson<{ success: boolean }>('/api/auth/logout', {
      method: 'POST'
    });
  }
};

// ==========================================
// 2. EMERGENCY ALERTS SERVICE
// ==========================================
export const emergencyAlertsService = {
  async getAll(): Promise<EmergencyAlert[]> {
    return fetchJson<EmergencyAlert[]>('/api/alerts/list');
  },

  async create(alert: EmergencyAlert): Promise<EmergencyAlert> {
    return fetchJson<EmergencyAlert>('/api/alerts/list', {
      method: 'POST',
      body: JSON.stringify(alert)
    });
  }
};

// ==========================================
// 3. RELIEF CAMPS SERVICE
// ==========================================
export const reliefCampsService = {
  async getAll(): Promise<ReliefCamp[]> {
    return fetchJson<ReliefCamp[]>('/api/camps/list');
  },

  async create(camp: ReliefCamp): Promise<ReliefCamp> {
    return fetchJson<ReliefCamp>('/api/camps/list', {
      method: 'POST',
      body: JSON.stringify(camp)
    });
  },

  async update(id: string, updates: Partial<ReliefCamp>): Promise<ReliefCamp> {
    return fetchJson<ReliefCamp>('/api/camps/update', {
      method: 'POST',
      body: JSON.stringify({ id, updates })
    });
  }
};

// ==========================================
// 4. INVENTORY STOCKPILES SERVICE
// ==========================================
export const inventoryService = {
  async getAll(): Promise<InventoryItem[]> {
    return fetchJson<InventoryItem[]>('/api/inventory/list');
  },

  async create(item: Omit<InventoryItem, 'id' | 'status'> & { id: string; status: any }): Promise<InventoryItem> {
    return fetchJson<InventoryItem>('/api/inventory/create', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  },

  async updateQuantity(id: string, delta: number): Promise<InventoryItem> {
    return fetchJson<InventoryItem>('/api/inventory/update', {
      method: 'POST',
      body: JSON.stringify({ id, delta })
    });
  },

  async delete(id: string): Promise<void> {
    await fetchJson<any>('/api/inventory/update', {
      method: 'POST',
      body: JSON.stringify({ id, action: 'delete' })
    });
  }
};

// ==========================================
// 5. INCIDENT REPORTS SERVICE
// ==========================================
export const incidentsService = {
  async getAll(): Promise<IncidentReport[]> {
    return fetchJson<IncidentReport[]>('/api/incidents/list');
  },

  async create(report: Omit<IncidentReport, 'signUpLog'>): Promise<IncidentReport> {
    return fetchJson<IncidentReport>('/api/incidents/create', {
      method: 'POST',
      body: JSON.stringify(report)
    });
  },

  async update(id: string, updates: Partial<IncidentReport>): Promise<any> {
    return fetchJson<any>('/api/incidents/update', {
      method: 'POST',
      body: JSON.stringify({ id, updates })
    });
  },

  async signupVolunteer(
    incidentId: string, 
    volunteer: { name: string; role: string; aadhar?: string; phone?: string; age?: number }
  ): Promise<any> {
    return fetchJson<any>('/api/incidents/update', {
      method: 'POST',
      body: JSON.stringify({ id: incidentId, action: 'volunteerSignup', volunteer })
    });
  }
};

// ==========================================
// 6. MISSING PERSONS SERVICE
// ==========================================
export const missingPersonService = {
  async getAll(): Promise<MissingPersonReport[]> {
    return fetchJson<MissingPersonReport[]>('/api/missing-persons/list');
  },

  async create(report: MissingPersonReport): Promise<MissingPersonReport> {
    return fetchJson<MissingPersonReport>('/api/missing-persons/list', {
      method: 'POST',
      body: JSON.stringify(report)
    });
  },

  async update(id: string, updates: Partial<MissingPersonReport>): Promise<any> {
    return fetchJson<any>('/api/missing-persons/update', {
      method: 'POST',
      body: JSON.stringify({ id, updates })
    });
  },

  async delete(id: string): Promise<void> {
    await fetchJson<any>('/api/missing-persons/update', {
      method: 'POST',
      body: JSON.stringify({ id, action: 'delete' })
    });
  }
};

// ==========================================
// 7. LOST & FOUND SERVICE
// ==========================================
export const lostAndFoundService = {
  async getAll(): Promise<LostAndFoundReport[]> {
    return fetchJson<LostAndFoundReport[]>('/api/lost-found/list');
  },

  async create(item: LostAndFoundReport): Promise<LostAndFoundReport> {
    return fetchJson<LostAndFoundReport>('/api/lost-found/list', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  },

  async update(id: string, updates: Partial<LostAndFoundReport>): Promise<any> {
    return fetchJson<any>('/api/lost-found/update', {
      method: 'POST',
      body: JSON.stringify({ id, updates })
    });
  },

  async delete(id: string): Promise<void> {
    await fetchJson<any>('/api/lost-found/update', {
      method: 'POST',
      body: JSON.stringify({ id, action: 'delete' })
    });
  }
};

// ==========================================
// 8. DYNAMIC PRECAUTIONS SERVICE
// ==========================================
export const precautionsService = {
  async getAll(): Promise<DisastrousPrecaution[]> {
    return fetchJson<DisastrousPrecaution[]>('/api/precautions/list');
  },

  async create(precaution: Omit<DisastrousPrecaution, 'id'> & { id: string }): Promise<DisastrousPrecaution> {
    return fetchJson<DisastrousPrecaution>('/api/precautions/list', {
      method: 'POST',
      body: JSON.stringify(precaution)
    });
  },

  async delete(id: string): Promise<void> {
    await fetchJson<any>('/api/precautions/update', {
      method: 'POST',
      body: JSON.stringify({ id, action: 'delete' })
    });
  }
};

// ==========================================
// 9. DASHBOARD STATS AGGREGATOR
// ==========================================
export const dashboardStatsService = {
  async getMetrics(): Promise<{
    activeAlertsCount: number;
    verifiedIncidentsCount: number;
    pendingIncidentsCount: number;
    bedCapacity: number;
    bedOccupied: number;
    campOccupancyPercentage: number;
    inventoryCriticalCount: number;
    inventoryLowStockCount: number;
    totalReliefCamps: number;
  }> {
    return fetchJson<any>('/api/dashboard/stats');
  }
};
