import { EmergencyAlert, ReliefCamp, InventoryItem, IncidentReport, MissingPersonReport, LostAndFoundReport } from './types';

export const INITIAL_ALERTS: EmergencyAlert[] = [
  {
    id: 'alt-001',
    type: 'flood',
    title: 'Flash Flood Alert: Low-lying Shore & Coastlines',
    location: 'Suryamal Shore & Ward 14 Delta',
    severity: 'critical',
    time: '12 mins ago',
    distance: '1.2 km away',
    description: 'High tides and cyclone-driven tidal surges have breached primary levees. Inundation underway.',
    active: true,
  },
  {
    id: 'alt-002',
    type: 'cyclone',
    title: 'Cyclone "Amphan II" Outer Rainbands',
    location: 'Coastal District Zone 3 & Port road',
    severity: 'high',
    time: '34 mins ago',
    distance: '4.8 km away',
    description: 'Sustained winds of 115 km/h. Sea water ingress reported in residential pockets near docks.',
    active: true,
  },
  {
    id: 'alt-003',
    type: 'landslide',
    title: 'Expressway Route G Landslide Blockade',
    location: 'Western Hills Expressway Sector 5',
    severity: 'medium',
    time: '2 hours ago',
    distance: '12.5 km away',
    description: 'Debris falling remains active. Expressway remains closed. Rescue tractors and backhoes deployed.',
    active: true,
  }
];

export const INITIAL_CAMPS: ReliefCamp[] = [
  {
    id: 'camp-1',
    name: 'Government Model College Relief Center',
    distance: '0.8 km',
    capacity: 500,
    occupied: 380,
    phone: '+91 98845 22100',
    services: ['Food', 'Medical', 'Shelter', 'Water'],
    status: 'Available',
  },
  {
    id: 'camp-2',
    name: 'Red Cross Stadium Camp Alpha',
    distance: '1.5 km',
    capacity: 1200,
    occupied: 1140,
    phone: '+91 94451 00299',
    services: ['Food', 'Medical', 'Shelter', 'Clothing', 'Water'],
    status: 'Almost Full',
  },
  {
    id: 'camp-3',
    name: 'Community Center Sector-4 Gym Hall',
    distance: '2.9 km',
    capacity: 300,
    occupied: 90,
    phone: '+91 97712 55304',
    services: ['Food', 'Shelter', 'Water'],
    status: 'Available',
  },
  {
    id: 'camp-4',
    name: 'St. Jude Academic Shelter Ground',
    distance: '4.1 km',
    capacity: 800,
    occupied: 800,
    phone: '+91 91102 33488',
    services: ['Food', 'Medical', 'Shelter', 'Water'],
    status: 'Full',
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-101',
    name: 'Trauma & Wound First Aid Kits',
    category: 'Medical',
    quantity: 1250,
    criticalLimit: 300,
    unit: 'Boxes',
    allocatedCamp: 'Government Model College Relief Center',
    lastUpdated: '10 mins ago',
    status: 'In Stock'
  },
  {
    id: 'inv-102',
    name: 'High-Calorie Nutrient Food Bars',
    category: 'Rations',
    quantity: 8400,
    criticalLimit: 2500,
    unit: 'Servings',
    allocatedCamp: 'St. Jude Academic Shelter Ground',
    lastUpdated: '40 mins ago',
    status: 'In Stock'
  },
  {
    id: 'inv-103',
    name: 'Compact Inflatable Weather Shelters',
    category: 'Shelter',
    quantity: 65,
    criticalLimit: 120,
    unit: 'Units',
    allocatedCamp: 'Red Cross Stadium Camp Alpha',
    lastUpdated: '2 hours ago',
    status: 'Critical'
  },
  {
    id: 'inv-104',
    name: 'High-Density Submersible Drainage Pumps',
    category: 'Rescue Gear',
    quantity: 14,
    criticalLimit: 20,
    unit: 'Units',
    allocatedCamp: 'Government Model College Relief Center',
    lastUpdated: 'Just now',
    status: 'Low Stock'
  },
  {
    id: 'inv-105',
    name: 'Heavy Duty Halogen Headlamps & Lanterns',
    category: 'Logistics',
    quantity: 180,
    criticalLimit: 50,
    unit: 'Units',
    allocatedCamp: 'Community Center Sector-4 Gym Hall',
    lastUpdated: '3 hours ago',
    status: 'In Stock'
  },
  {
    id: 'inv-106',
    name: 'Purified Water Jerrycans - 20L',
    category: 'Rations',
    quantity: 450,
    criticalLimit: 600,
    unit: 'Cans',
    allocatedCamp: 'Red Cross Stadium Camp Alpha',
    lastUpdated: '5 mins ago',
    status: 'Low Stock'
  }
];

export const INITIAL_INCIDENTS: IncidentReport[] = [
  {
    id: 'inc-901',
    type: '🌊 Coastal Inundation & Rising Waters',
    severity: 'critical',
    location: 'Sector B Ward 14 Seafront Block',
    coordinates: '12.9716° N, 80.2023° E',
    description: 'High storm surge breaches. Residential corridors logged in 4 feet of saline river water. Families stranded on terrace roofs.',
    timestamp: '18 mins ago',
    status: 'Verified',
    approved: true,
    volunteersRequired: 40,
    volunteersSignedUp: 28,
    volunteerRequestActive: true,
    recruitmentMessage: 'Urgent call for physical rescue assets, hand-boat rowers, and basic clinical responders to assist coastal evacuation and setup warm ration queues.',
    requestedRoles: ['Boat Navigators', 'Paramedics', 'Heavy Load Evacuation Support'],
    signUpLog: [
      { id: 'log-1', volunteerName: 'Siddharth Nair', role: 'Boat Navigators', signedUpAt: '12 mins ago', aadhar: '1122 3344 5566', phone: '+91 94451 00299', age: 29 },
      { id: 'log-2', volunteerName: 'Dr. Priya Murthy', role: 'Paramedics', signedUpAt: '8 mins ago', aadhar: '5566 7788 9900', phone: '+91 98845 22100', age: 36 },
      { id: 'log-3', volunteerName: 'Vikram Seth', role: 'Heavy Load Evacuation Support', signedUpAt: '4 mins ago', aadhar: '9900 1122 3344', phone: '+91 97712 55304', age: 41 }
    ]
  },
  {
    id: 'inc-902',
    type: '⚡ Substation Transformer Collapse',
    severity: 'high',
    location: 'Central Power Grid Enclave Phase II',
    coordinates: '12.9841° N, 80.2205° E',
    description: 'Lightning strike sparked structural shell collapse in primary phase modules. Sparks controlled, but auxiliary water flooding threatens the back power backup block.',
    timestamp: '1 hour ago',
    status: 'Resource Dispatched',
    approved: true,
    volunteersRequired: 15,
    volunteersSignedUp: 6,
    volunteerRequestActive: true,
    recruitmentMessage: 'Looking for volunteers with certified technical, civil service, or electrical background to assist state technicians with heavy sandbagging and flood pumping.',
    requestedRoles: ['Sandbag Wall Crews', 'Electrical Technicians'],
    signUpLog: [
      { id: 'log-4', volunteerName: 'Amith Roy', role: 'Sandbag Wall Crews', signedUpAt: '34 mins ago', aadhar: '4455 6677 8899', phone: '+91 91102 33488', age: 31 },
      { id: 'log-5', volunteerName: 'Kiran Patel', role: 'Electrical Technicians', signedUpAt: '20 mins ago', aadhar: '8899 0011 2233', phone: '+91 98322 11099', age: 27 }
    ]
  },
  {
    id: 'inc-903',
    type: '⛰️ Silt Landslide & Blockage',
    severity: 'medium',
    location: 'National Ring Road Pass Sector 4',
    coordinates: '13.0112° N, 80.1981° E',
    description: 'Clay sludge slipped onto bypass lane, blocking incoming emergency medical convoys from Zone B hospitals.',
    timestamp: '3 hours ago',
    status: 'Verified',
    approved: true,
    volunteersRequired: 20,
    volunteersSignedUp: 0,
    volunteerRequestActive: false, // Inactive initially - admin can request sign-up
    recruitmentMessage: '',
    requestedRoles: []
  }
];

export const VOLUNTEER_NAMES_POOL = [
  'Arjun Mehta', 'Neha Deshmukh', 'Rohan Fernandes', 'Ananya Iyer', 
  'Sunil Gavaskar', 'Ritu Verma', 'Kabir Chopra', 'Divya Teja',
  'Aditya Rao', 'Meera Nair', 'Sanjay Dutt', 'Pallavi Shinde', 
  'Deepak Gupta', 'Tanya Sen', 'Harsh Vardhan', 'Shreya Ghoshal'
];

export const INITIAL_MISSING_PEOPLE: MissingPersonReport[] = [
  {
    id: 'miss-1',
    name: 'Aarav Sharma',
    age: 9,
    gender: 'Male',
    lastSeenLocation: 'Government Model College Relief Center (Entrance Gate)',
    lastSeenTime: '21st May, approx 3 PM',
    description: 'Wearing a bright yellow t-shirt and blue shorts. Speaks Hindi and English. Soft-spoken.',
    status: 'Missing',
    reportedBy: 'Meera Sharma (Mother)',
    contactNumber: '+91 94500 23114',
    photo: 'https://res.cloudinary.com/dss88jc7v/image/upload/v1781190231/disaster_management/djadbssptdrvvjtpgam6.jpg',
    approved: true
  },
  {
    id: 'miss-2',
    name: 'Sita Devi Pillai',
    age: 72,
    gender: 'Female',
    lastSeenLocation: 'Suryamal Shore Sector 3 near Water Tank',
    lastSeenTime: '22nd May, 8:30 AM',
    description: 'Wearing a green cotton saree. Uses a wooden walking cane. Slightly hard of hearing.',
    status: 'Located',
    reportedBy: 'Karthik Pillai (Son)',
    contactNumber: '+91 91722 00234',
    photo: 'https://res.cloudinary.com/dss88jc7v/image/upload/v1781190232/disaster_management/e8gkkzgvbqxbueskjytp.jpg',
    approved: true
  },
  {
    id: 'miss-3',
    name: 'Rohan Deshmukh',
    age: 34,
    gender: 'Male',
    lastSeenLocation: 'Ward 14 Delta Coastal docks water drainage',
    lastSeenTime: '20th May, during evening storm evacuation',
    description: 'Wore a black rain jacket, blue jeans. Left with evacuation crew but family has not heard back.',
    status: 'Safe/Reunited',
    reportedBy: 'Neha Deshmukh (Wife)',
    contactNumber: '+91 98322 11099',
    photo: 'https://res.cloudinary.com/dss88jc7v/image/upload/v1781190233/disaster_management/ixylgp4eq4zy0dbou1kc.jpg',
    approved: true
  }
];

export const INITIAL_LOST_FOUND_ITEMS: LostAndFoundReport[] = [
  {
    id: 'lf-1',
    itemName: 'Black Leather Purse',
    category: 'Baggage / Wallets',
    foundLocation: 'Red Cross Stadium Camp Alpha restroom block',
    status: 'Unclaimed',
    description: 'Contains a physical Aadhaar card with name Aarati Patil, keys, and cash. Held at holding office desks.',
    campId: 'camp-2',
    contactNumber: '+91 94451 00299',
    reportedAt: '1 hour ago',
    approved: true
  },
  {
    id: 'lf-2',
    itemName: 'Blue Samsung Smartphone',
    category: 'Electronics & Mobile',
    foundLocation: 'St. Jude Academic Shelter Ground middle assembly field',
    status: 'Unclaimed',
    description: 'Phone is locked. Has a protective transparent cover with a family photo sticker behind.',
    campId: 'camp-4',
    contactNumber: '+91 91102 33488',
    reportedAt: '3 hours ago',
    approved: true
  },
  {
    id: 'lf-3',
    itemName: 'Red Samsonite Trolley Suitcase',
    category: 'Baggage / Wallets',
    foundLocation: 'Government Model College Relief Center entrance tent',
    status: 'Claimed',
    description: 'Luggage bag with tag Amit Roy. Reclaimed after cross-verifying pan-card credentials.',
    campId: 'camp-1',
    claimedBy: 'Amit Roy',
    contactNumber: '+91 98845 22100',
    reportedAt: 'Yesterday',
    approved: true
  }
];
