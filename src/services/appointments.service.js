// Appointments service - API functions for appointments

// Mock fetch appointments - Replace with actual API call
export const fetchAppointments = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    patientName: 'John Doe',
                    doctorName: 'Dr. Michael Brown',
                    preferredDate: '2024-02-15',
                    selectedTimeSlot: '10:00 AM',
                    appointmentType: 'new_visit',
                    appointmentMode: 'in_clinic',
                    status: 'confirmed',
                },
                {
                    id: '2',
                    patientName: 'Jane Smith',
                    doctorName: 'Dr. Emily Davis',
                    preferredDate: '2024-02-16',
                    selectedTimeSlot: '2:00 PM',
                    appointmentType: 'follow_up',
                    appointmentMode: 'video_call',
                    status: 'pending',
                },
            ]);
        }, 500);
    });
};

// Mock create appointment - Replace with actual API call
export const createAppointment = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                id: Date.now().toString(),
                ...data,
                status: 'pending',
            });
        }, 1000);
    });
};

// Mock fetch doctor availability - Replace with actual API call
export const fetchDoctorAvailability = async (doctorId) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                available: true,
                nextAvailableSlot: '2024-02-15 10:00 AM',
            });
        }, 300);
    });
};

// Mock fetch time slots - Replace with actual API call
export const fetchTimeSlots = async (doctorId, date = null) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const slots = [
                { value: '09:00', label: '09:00 AM' },
                { value: '10:00', label: '10:00 AM' },
                { value: '11:00', label: '11:00 AM' },
                { value: '12:00', label: '12:00 PM' },
                { value: '14:00', label: '02:00 PM' },
                { value: '15:00', label: '03:00 PM' },
                { value: '16:00', label: '04:00 PM' },
                { value: '17:00', label: '05:00 PM' },
            ];
            resolve(slots);
        }, 300);
    });
};

