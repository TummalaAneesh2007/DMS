export enum AppActiveTab {
  OVERVIEW = 'OVERVIEW',
  INVENTORY = 'INVENTORY',
  VOLUNTEER_HUB = 'VOLUNTEER_HUB',
  INCIDENTS = 'INCIDENTS',
  CAMPS = 'CAMPS',
  CITIZEN_PORTAL = 'CITIZEN_PORTAL',
  MISSING_REGISTRY = 'MISSING_REGISTRY',
  AUTHORIZATIONS = 'AUTHORIZATIONS',
  PRECAUTIONS = 'PRECAUTIONS',
}

export type Persona = 'Super Administrator' | 'Volunteer Responder';

export interface UserSession {
  persona: Persona;
  id: string; // Gov ID or Vol Registration Number
  name: string;
  department?: string;
  isLoggedIn: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Medical' | 'Rations' | 'Shelter' | 'Logistics' | 'Rescue Gear';
  quantity: number;
  criticalLimit: number;
  unit: string;
  allocatedCamp: string;
  lastUpdated: string;
  status: 'In Stock' | 'Low Stock' | 'Critical';
}

export interface IncidentReport {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: string;
  coordinates: string;
  description: string;
  photoUrl?: string;
  timestamp: string;
  status: 'Submitted' | 'Verified' | 'Resource Dispatched' | 'Resolved';
  approved?: boolean;
  
  // Volunteer tracking parameters
  volunteersRequired: number;
  volunteersSignedUp: number;
  volunteerRequestActive: boolean;
  recruitmentMessage?: string;
  requestedRoles?: string[];
  signUpLog?: {
    id: string;
    volunteerName: string;
    role: string;
    signedUpAt: string;
    aadhar?: string;
    phone?: string;
    age?: number;
  }[];
}

export interface ReliefCamp {
  id: string;
  name: string;
  distance: string;
  capacity: number; // Max capacity
  occupied: number; // Current occupants
  phone: string;
  services: ('Food' | 'Medical' | 'Shelter' | 'Clothing' | 'Water')[];
  status: 'Available' | 'Almost Full' | 'Full';
}

export interface EmergencyAlert {
  id: string;
  type: 'flood' | 'fire' | 'cyclone' | 'landslide' | 'earthquake' | 'other';
  title: string;
  location: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  time: string;
  distance: string;
  description: string;
  active: boolean;
}

export interface MissingPersonReport {
  id: string;
  name: string;
  age: number;
  gender: string;
  lastSeenLocation: string;
  lastSeenTime: string;
  description: string;
  status: 'Missing' | 'Located' | 'Safe/Reunited';
  reportedBy: string;
  contactNumber: string;
  photo?: string;
  approved?: boolean;
  claimantAadhar?: string;
  claimantPhone?: string;
}

export interface LostAndFoundReport {
  id: string;
  itemName: string;
  category: string;
  foundLocation: string;
  status: 'Unclaimed' | 'Claimed';
  description: string;
  campId: string;
  claimedBy?: string;
  contactNumber: string;
  reportedAt: string;
  approved?: boolean;
  claimantAadhar?: string;
  claimantPhone?: string;
}

export interface DisastrousPrecaution {
  id: string;
  disasterType: string; // e.g. 'flood', 'fire', 'cyclone', 'landslide', 'earthquake', 'other'
  title: string;
  precautions: string[];
  postedBy: string;
  postedAt: string;
  active: boolean;
}
