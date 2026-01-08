import dayjs from 'dayjs';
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
                    preferredDate: dayjs().format('YYYY-MM-DD'),
                    selectedTimeSlot: '10:00 AM',
                    appointmentType: 'new_visit',
                    appointmentMode: 'in_clinic',
                    status: 'scheduled',
                },
                {
                    id: '2',
                    patientName: 'Jane Smith',
                    doctorName: 'Dr. Emily Davis',
                    preferredDate: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
                    selectedTimeSlot: '2:00 PM',
                    appointmentType: 'follow_up',
                    appointmentMode: 'video_call',
                    status: 'confirmed',
                },
                {
                    id: '3',
                    patientName: 'Ahmed Ali',
                    doctorName: 'Dr. Sarah Khan',
                    preferredDate: dayjs().subtract(2, 'days').format('YYYY-MM-DD'),
                    selectedTimeSlot: '11:00 AM',
                    appointmentType: 'consultation',
                    appointmentMode: 'in_clinic',
                    status: 'scheduled',
                },
                {
                    id: '4',
                    patientName: 'Fatima Hassan',
                    doctorName: 'Dr. Michael Brown',
                    preferredDate: dayjs().subtract(3, 'days').format('YYYY-MM-DD'),
                    selectedTimeSlot: '3:00 PM',
                    appointmentType: 'follow_up',
                    appointmentMode: 'video_call',
                    status: 'confirmed',
                },
                {
                    id: '5',
                    patientName: 'Mohammad Usman',
                    doctorName: 'Dr. Emily Davis',
                    preferredDate: dayjs().subtract(4, 'days').format('YYYY-MM-DD'),
                    selectedTimeSlot: '9:00 AM',
                    appointmentType: 'emergency',
                    appointmentMode: 'in_clinic',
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
                status: 'scheduled',
                appointmentType: data.appointmentType || 'consultation',
                appointmentMode: data.appointmentMode || 'in_clinic',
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

// Helper function to get day of week from date
const getDayOfWeek = (date) => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date(date).getDay()];
};

// Helper function to generate time slots from schedule
const generateTimeSlots = (schedule, existingAppointments = []) => {
    if (!schedule || !schedule.isAvailable) return [];

    const slots = [];
    const start = parseInt(schedule.startTime.split(':')[0]);
    const end = parseInt(schedule.endTime.split(':')[0]);
    const duration = schedule.appointmentDuration || 30; // in minutes
    const breakStart = schedule.breakStartTime ? parseInt(schedule.breakStartTime.split(':')[0]) : null;
    const breakEnd = schedule.breakEndTime ? parseInt(schedule.breakEndTime.split(':')[0]) : null;

    // Get booked slots for this day
    const bookedSlots = existingAppointments
        .filter(apt => apt.preferredDate && getDayOfWeek(apt.preferredDate) === schedule.dayOfWeek)
        .map(apt => apt.selectedTimeSlot);

    for (let hour = start; hour < end; hour++) {
        // Skip break time
        if (breakStart && breakEnd && hour >= breakStart && hour < breakEnd) {
            continue;
        }

        const timeStr = `${hour.toString().padStart(2, '0')}:00`;
        const isBooked = bookedSlots.includes(timeStr);

        // Check if we've reached max appointments
        const slotsForThisHour = bookedSlots.filter(slot => slot.startsWith(`${hour.toString().padStart(2, '0')}:`)).length;
        const maxSlotsPerHour = 60 / duration;

        if (!isBooked && slotsForThisHour < maxSlotsPerHour) {
            const label = hour < 12
                ? `${hour.toString().padStart(2, '0')}:00 AM`
                : hour === 12
                    ? '12:00 PM'
                    : `${(hour - 12).toString().padStart(2, '0')}:00 PM`;

            slots.push({
                value: timeStr,
                label: label,
                available: true,
            });
        }
    }

    return slots;
};

// Mock fetch time slots based on doctor schedule - Replace with actual API call
export const fetchTimeSlots = async (doctorId, date = null, schedules = [], appointments = []) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (!date) {
                resolve([]);
                return;
            }

            const dayOfWeek = getDayOfWeek(date);
            const doctorSchedule = schedules.find(
                s => s.doctorId === doctorId && s.dayOfWeek === dayOfWeek && s.isAvailable
            );

            if (!doctorSchedule) {
                resolve([]);
                return;
            }

            const slots = generateTimeSlots(doctorSchedule, appointments);
            resolve(slots);
        }, 300);
    });
};

