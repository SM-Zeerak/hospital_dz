// Service for OPD patient management operations

// Mock data - Replace with actual API calls
let mockPatients = [
    {
        id: '1',
        patientId: 'P001',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        gender: 'male',
        dateOfBirth: '1990-05-15',
        email: 'john.doe@example.com',
        address: '123 Main St, City',
        cnic: '12345-1234567-1',
        isActive: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
    },
    {
        id: '2',
        patientId: 'P002',
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+1234567891',
        gender: 'female',
        dateOfBirth: '1985-03-20',
        email: 'jane.smith@example.com',
        address: '456 Oak Ave, City',
        cnic: '12345-1234567-2',
        isActive: true,
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
    },
    {
        id: '3',
        patientId: 'P003',
        firstName: 'Ahmed',
        lastName: 'Ali',
        phone: '+1234567892',
        gender: 'male',
        dateOfBirth: '1992-08-10',
        email: 'ahmed.ali@example.com',
        address: '789 Pine Rd, City',
        cnic: '12345-1234567-3',
        isActive: true,
        createdAt: '2024-01-03',
        updatedAt: '2024-01-03',
    },
];

// Generate patient ID
export const generatePatientId = () => {
    const count = mockPatients.length + 1;
    return `P${String(count).padStart(3, '0')}`;
};

// Fetch all OPD patients
export const fetchOPDPatients = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockPatients.filter(p => p.isActive));
        }, 500);
    });
};

// Get patient by ID
export const getPatientById = async (id) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const patient = mockPatients.find(p => p.id === id);
            if (patient) {
                resolve(patient);
            } else {
                reject(new Error('Patient not found'));
            }
        }, 300);
    });
};

// Create new patient
export const createPatient = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const patientId = data.patientId || generatePatientId();
            const newPatient = {
                id: Date.now().toString(),
                patientId,
                ...data,
                isActive: true,
                createdAt: new Date().toISOString().split('T')[0],
                updatedAt: new Date().toISOString().split('T')[0],
            };
            mockPatients.push(newPatient);
            resolve(newPatient);
        }, 1000);
    });
};

// Update patient
export const updatePatient = async (id, data) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockPatients.findIndex(p => p.id === id);
            if (index !== -1) {
                mockPatients[index] = {
                    ...mockPatients[index],
                    ...data,
                    updatedAt: new Date().toISOString().split('T')[0],
                };
                resolve(mockPatients[index]);
            } else {
                reject(new Error('Patient not found'));
            }
        }, 1000);
    });
};

// Delete patient (soft delete)
export const deletePatient = async (id) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = mockPatients.findIndex(p => p.id === id);
            if (index !== -1) {
                mockPatients[index] = {
                    ...mockPatients[index],
                    isActive: false,
                    updatedAt: new Date().toISOString().split('T')[0],
                };
                resolve({ success: true });
            } else {
                reject(new Error('Patient not found'));
            }
        }, 1000);
    });
};

