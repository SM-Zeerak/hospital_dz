// Service for patient admission management operations

// Mock data - Replace with actual API calls
export const fetchPatients = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    roomNumber: '201',
                    roomType: 'general',
                    floor: '2',
                    bedNumber: '1',
                    status: 'occupied',
                    patientName: 'Mahadeva',
                    patientId: '10346',
                    admissionDate: '2024-01-15',
                    charges: 1500,
                },
                {
                    id: '2',
                    roomNumber: '202',
                    roomType: 'deluxe',
                    floor: '2',
                    bedNumber: '1',
                    status: 'available',
                    patientName: null,
                    patientId: null,
                    admissionDate: null,
                    charges: 4000,
                },
                {
                    id: '3',
                    roomNumber: '102',
                    roomType: 'general',
                    floor: '1',
                    bedNumber: '2',
                    status: 'available',
                    patientName: null,
                    patientId: null,
                    admissionDate: null,
                    charges: 3000,
                },
                {
                    id: '4',
                    roomNumber: '101',
                    roomType: 'private',
                    floor: '1',
                    bedNumber: '1',
                    status: 'occupied',
                    patientName: 'Sakamma Putil',
                    patientId: '7040',
                    admissionDate: '2024-01-10',
                    charges: 5000,
                },
                {
                    id: '5',
                    roomNumber: '301',
                    roomType: 'icu',
                    floor: '3',
                    bedNumber: '1',
                    status: 'occupied',
                    patientName: 'John Doe',
                    patientId: '10001',
                    admissionDate: '2024-01-20',
                    charges: 8000,
                },
                {
                    id: '6',
                    roomNumber: '102',
                    roomType: 'semi-private',
                    floor: '1',
                    bedNumber: '2',
                    status: 'available',
                    patientName: null,
                    patientId: null,
                    admissionDate: null,
                    charges: 3000,
                },
            ]);
        }, 500);
    });
};

export const createAdmission = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: Date.now().toString(), ...data });
        }, 1000);
    });
};

