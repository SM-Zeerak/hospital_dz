// Doctor schedules service - API functions for managing doctor schedules

// Mock fetch doctor schedules - Replace with actual API call
export const fetchDoctorSchedules = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    doctorId: '1',
                    doctorName: 'Dr. Michael Brown',
                    dayOfWeek: 'monday',
                    startTime: '09:00',
                    endTime: '17:00',
                    breakStartTime: '13:00',
                    breakEndTime: '14:00',
                    isAvailable: true,
                    maxAppointments: 20,
                    appointmentDuration: 30,
                },
                {
                    id: '2',
                    doctorId: '1',
                    doctorName: 'Dr. Michael Brown',
                    dayOfWeek: 'tuesday',
                    startTime: '09:00',
                    endTime: '17:00',
                    breakStartTime: '13:00',
                    breakEndTime: '14:00',
                    isAvailable: true,
                    maxAppointments: 20,
                    appointmentDuration: 30,
                },
                {
                    id: '3',
                    doctorId: '2',
                    doctorName: 'Dr. Emily Davis',
                    dayOfWeek: 'monday',
                    startTime: '10:00',
                    endTime: '18:00',
                    breakStartTime: '14:00',
                    breakEndTime: '15:00',
                    isAvailable: true,
                    maxAppointments: 15,
                    appointmentDuration: 45,
                },
                {
                    id: '4',
                    doctorId: '2',
                    doctorName: 'Dr. Emily Davis',
                    dayOfWeek: 'wednesday',
                    startTime: '10:00',
                    endTime: '18:00',
                    breakStartTime: '14:00',
                    breakEndTime: '15:00',
                    isAvailable: true,
                    maxAppointments: 15,
                    appointmentDuration: 45,
                },
            ]);
        }, 500);
    });
};

export const fetchDoctorScheduleByDoctorId = async (doctorId) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const allSchedules = [
                {
                    id: '1',
                    doctorId: '1',
                    doctorName: 'Dr. Michael Brown',
                    dayOfWeek: 'monday',
                    startTime: '09:00',
                    endTime: '17:00',
                    breakStartTime: '13:00',
                    breakEndTime: '14:00',
                    isAvailable: true,
                    maxAppointments: 20,
                    appointmentDuration: 30,
                },
                {
                    id: '2',
                    doctorId: '1',
                    doctorName: 'Dr. Michael Brown',
                    dayOfWeek: 'tuesday',
                    startTime: '09:00',
                    endTime: '17:00',
                    breakStartTime: '13:00',
                    breakEndTime: '14:00',
                    isAvailable: true,
                    maxAppointments: 20,
                    appointmentDuration: 30,
                },
            ];
            resolve(allSchedules.filter((schedule) => schedule.doctorId === doctorId));
        }, 500);
    });
};

export const createDoctorSchedule = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // In a real app, you would fetch doctor name from doctors service
            resolve({
                id: Date.now().toString(),
                ...data,
                doctorName: data.doctorName || 'Dr. Unknown',
            });
        }, 1000);
    });
};

export const updateDoctorSchedule = async (id, data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id, ...data });
        }, 1000);
    });
};

export const deleteDoctorSchedule = async (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ success: true, id });
        }, 500);
    });
};

