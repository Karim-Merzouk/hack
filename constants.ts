import { DeliveryTask, DeliveryStatus, Partner } from './types';

export const MOCK_DELIVERIES: DeliveryTask[] = [
  {
    id: 'T-101',
    status: DeliveryStatus.PENDING,
    priorityScore: 95,
    estimatedTime: '10:30 AM',
    client: {
      id: 'C-001',
      name: 'Amine Benali',
      phone: '0550 12 34 56',
      address: 'Lotissement A, Villa 45, Hydra',
      wilaya: 'Algiers',
      geo: { lat: 36.752887, lng: 3.042048 }
    },
    parcel: {
      trackingId: 'YAL-882910',
      weight: 1.2,
      price: 2500,
      isCod: true,
    }
  },
  {
    id: 'T-102',
    status: DeliveryStatus.PENDING,
    priorityScore: 80,
    estimatedTime: '11:15 AM',
    client: {
      id: 'C-002',
      name: 'Sarah Khedir',
      phone: '0661 98 76 54',
      address: 'Rue Didouche Mourad, Apt 4',
      wilaya: 'Algiers',
      geo: { lat: 36.7689, lng: 3.0561 }
    },
    parcel: {
      trackingId: 'YAL-112039',
      weight: 0.5,
      price: 0,
      isCod: false,
    }
  },
  {
    id: 'T-103',
    status: DeliveryStatus.PENDING,
    priorityScore: 70,
    estimatedTime: '11:45 AM',
    client: {
      id: 'C-003',
      name: 'Mohamed Oukacha',
      phone: '0770 11 22 33',
      address: 'Cité 2004 Logements, Bat 5',
      wilaya: 'Algiers',
      geo: { lat: 36.775, lng: 3.123 }
    },
    parcel: {
      trackingId: 'YAL-559201',
      weight: 3.0,
      price: 4500,
      isCod: true,
    }
  }
];

export const MOCK_PARTNERS: Partner[] = [
  {
    id: 'P-01',
    name: 'Supérette El Baraka',
    type: 'GROCERY',
    distance: '150m',
    address: 'Rue 5 Juillet, Hydra',
    rating: 4.8,
    geo: { lat: 36.7545, lng: 3.0435 }
  },
  {
    id: 'P-02',
    name: 'Kiosque Multiservices',
    type: 'KIOSK',
    distance: '300m',
    address: 'Avenue de l\'Indépendance',
    rating: 4.5,
    geo: { lat: 36.7625, lng: 3.0525 }
  },
  {
    id: 'P-03',
    name: 'Tabac Journaux Le Centre',
    type: 'KIOSK',
    distance: '650m',
    address: 'Rue Khodjet El Djeld',
    rating: 4.2,
    geo: { lat: 36.7580, lng: 3.0600 }
  }
];
