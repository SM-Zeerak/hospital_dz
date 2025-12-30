import dayjs from 'dayjs';
// Service for IPD (In-Patient Department) patient management operations

// Mock data - Replace with actual API calls
const ipdAdmissions = [
    {
        id: '1',
        admissionNumber: 'ADM-2024-001',
        patientId: '1',
        patientName: 'John Doe',
        doctorId: '1',
        doctorName: 'Dr. Smith',
        roomId: '1',
        roomNumber: '101',
        bedNumber: '1',
        roomChargesPerDay: 5000,
        admissionDate: dayjs().subtract(5, 'days').format('YYYY-MM-DD'),
        admissionTime: '10:00',
        estimatedDischargeDate: '2024-01-20',
        admissionReason: 'Surgery recovery',
        diagnosis: 'Post-operative care',
        advancePayment: 2000,
        emergencyContact: { name: 'Jane Doe', phone: '03001234567', relation: 'Wife' },
        notes: 'Patient stable after surgery.',
        treatments: [],
        status: 'active',
        totalCost: 15000,
        paymentDetails: [{ id: 'PAY-1', date: '2024-01-15T10:00:00Z', amount: 2000, paymentMethod: 'cash', description: 'Advance payment at admission' }],
        balanceDue: 13000,
        vitals: [
            { id: 'v1', date: '2024-01-15T12:00:00Z', bp: '120/80', pulse: 72, temp: 98.6, spo2: 98, weight: 70, notes: 'Stable' },
            { id: 'v2', date: '2024-01-16T08:00:00Z', bp: '118/78', pulse: 75, temp: 98.4, spo2: 99, weight: 70, notes: 'Stable morning check' }
        ],
        clinicalNotes: [
            { id: 'n1', date: '2024-01-15T10:30:00Z', author: 'Dr. Smith', note: 'Post-op observation initiated. IV fluids started.' }
        ],
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
    },
    {
        id: '2',
        admissionNumber: 'ADM-2024-002',
        patientId: '2',
        patientName: 'Jane Smith',
        doctorId: '2',
        doctorName: 'Dr. Johnson',
        roomId: '2',
        roomNumber: '102',
        bedNumber: '1',
        roomChargesPerDay: 3000,
        admissionDate: dayjs().subtract(2, 'days').format('YYYY-MM-DD'),
        admissionTime: '11:30',
        estimatedDischargeDate: '2024-01-22',
        admissionReason: 'Fever and weakness',
        diagnosis: 'Viral infection',
        advancePayment: 1000,
        emergencyContact: { name: 'John Smith', phone: '03017654321', relation: 'Husband' },
        notes: 'Patient responding to medication.',
        treatments: [],
        status: 'active',
        totalCost: 9000,
        paymentDetails: [{ id: 'PAY-2', date: '2024-01-16T11:30:00Z', amount: 1000, paymentMethod: 'card', description: 'Advance payment at admission' }],
        balanceDue: 8000,
        vitals: [
            { id: 'v10', date: '2024-01-16T11:45:00Z', bp: '130/85', pulse: 88, temp: 101.2, spo2: 97, weight: 65, notes: 'High fever noted' }
        ],
        clinicalNotes: [
            { id: 'n10', date: '2024-01-16T11:50:00Z', author: 'Dr. Johnson', note: 'Patient presenting with high fever. Administered Panadol.' }
        ],
        createdAt: '2024-01-16T11:30:00Z',
        updatedAt: '2024-01-16T11:30:00Z',
    },
];

let mockRooms = [
    {
        id: '1',
        roomNumber: '101',
        roomType: 'private',
        ward: 'General',
        floor: 1,
        bedCapacity: 1,
        occupiedBeds: 1,
        pricePerDay: 5000,
        beds: [{ bedNumber: '1', status: 'occupied' }],
    },
    {
        id: '2',
        roomNumber: '102',
        roomType: 'standard',
        ward: 'General',
        floor: 1,
        bedCapacity: 4,
        occupiedBeds: 2,
        pricePerDay: 3000,
        beds: [
            { bedNumber: '1', status: 'occupied' },
            { bedNumber: '2', status: 'occupied' },
            { bedNumber: '3', status: 'available' },
            { bedNumber: '4', status: 'available' },
        ],
    },
    {
        id: '3',
        roomNumber: '201',
        roomType: 'private',
        ward: 'ICU',
        floor: 2,
        bedCapacity: 1,
        occupiedBeds: 0,
        pricePerDay: 8000,
        beds: [{ bedNumber: '1', status: 'available' }],
    },
];

export const generateAdmissionNumber = () => {
    const count = ipdAdmissions.length + 1;
    return `ADM-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;
};

export const fetchIPDAdmissions = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(ipdAdmissions);
        }, 500);
    });
};

export const getAdmissionById = async (id) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const admission = ipdAdmissions.find((adm) => adm.id === id);
            if (admission) {
                resolve(admission);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 300);
    });
};

export const createAdmission = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const newAdmission = {
                id: Date.now().toString(),
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            ipdAdmissions.push(newAdmission);
            // Update room status
            const roomIndex = mockRooms.findIndex(r => r.id === data.roomId);
            if (roomIndex !== -1) {
                const bedIndex = mockRooms[roomIndex].beds.findIndex(b => b.bedNumber === data.bedNumber);
                if (bedIndex !== -1) {
                    mockRooms[roomIndex].beds[bedIndex].status = 'occupied';
                    mockRooms[roomIndex].occupiedBeds = (mockRooms[roomIndex].occupiedBeds || 0) + 1;
                    if (mockRooms[roomIndex].occupiedBeds === mockRooms[roomIndex].bedCapacity) {
                        mockRooms[roomIndex].status = 'occupied';
                    }
                }
            }
            resolve(newAdmission);
        }, 1000);
    });
};

export const updateAdmission = async (id, data) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = ipdAdmissions.findIndex((adm) => adm.id === id);
            if (index !== -1) {
                ipdAdmissions[index] = {
                    ...ipdAdmissions[index],
                    ...data,
                    updatedAt: new Date().toISOString(),
                };
                resolve(ipdAdmissions[index]);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 1000);
    });
};

export const dischargePatient = async (id, dischargeData) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = ipdAdmissions.findIndex((adm) => adm.id === id);
            if (index !== -1) {
                const admission = ipdAdmissions[index];
                admission.status = 'discharged';
                admission.dischargeDate = dischargeData.actualDischargeDate;
                admission.dischargeTime = dischargeData.dischargeTime;
                admission.dischargeNotes = dischargeData.dischargeNotes;
                admission.finalCost = dischargeData.finalCost;
                admission.paymentDetails = [...admission.paymentDetails, ...(dischargeData.additionalFinancialEntries || [])];
                admission.updatedAt = new Date().toISOString();

                // Update room status
                const roomIndex = mockRooms.findIndex(r => r.id === admission.roomId);
                if (roomIndex !== -1) {
                    const bedIndex = mockRooms[roomIndex].beds.findIndex(b => b.bedNumber === admission.bedNumber);
                    if (bedIndex !== -1) {
                        mockRooms[roomIndex].beds[bedIndex].status = 'available';
                        mockRooms[roomIndex].occupiedBeds = (mockRooms[roomIndex].occupiedBeds || 0) - 1;
                        if (mockRooms[roomIndex].occupiedBeds < mockRooms[roomIndex].bedCapacity) {
                            mockRooms[roomIndex].status = 'available';
                        }
                    }
                }
                resolve(admission);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 1000);
    });
};

export const updateFinancialDetails = async (id, financialEntries, newTotalCost) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = ipdAdmissions.findIndex((adm) => adm.id === id);
            if (index !== -1) {
                ipdAdmissions[index].paymentDetails = financialEntries;
                ipdAdmissions[index].totalCost = newTotalCost;
                ipdAdmissions[index].updatedAt = new Date().toISOString();
                resolve(ipdAdmissions[index]);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 1000);
    });
};

export const recordVitals = async (id, vitalData) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = ipdAdmissions.findIndex((adm) => adm.id === id);
            if (index !== -1) {
                const newVital = {
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    ...vitalData
                };
                if (!ipdAdmissions[index].vitals) ipdAdmissions[index].vitals = [];
                ipdAdmissions[index].vitals.unshift(newVital);
                ipdAdmissions[index].updatedAt = new Date().toISOString();
                resolve(newVital);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 800);
    });
};

export const addClinicalNote = async (id, noteData) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const index = ipdAdmissions.findIndex((adm) => adm.id === id);
            if (index !== -1) {
                const newNote = {
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    ...noteData
                };
                if (!ipdAdmissions[index].clinicalNotes) ipdAdmissions[index].clinicalNotes = [];
                ipdAdmissions[index].clinicalNotes.unshift(newNote);
                ipdAdmissions[index].updatedAt = new Date().toISOString();
                resolve(newNote);
            } else {
                reject(new Error('Admission not found'));
            }
        }, 800);
    });
};

export const getAvailableRooms = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockRooms.filter(room => room.beds.some(bed => bed.status === 'available')));
        }, 300);
    });
};

export const getRoomById = async (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockRooms.find(room => room.id === id));
        }, 300);
    });
};

