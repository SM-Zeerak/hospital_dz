// Attendance service - API functions for attendance management

import http from '@utils/http';
import { fetchDoctors } from './doctors.service';

// Fetch all employees (doctors, nurses, staff) for attendance
export const fetchAllEmployees = async () => {
    return new Promise((resolve) => {
        setTimeout(async () => {
            const doctors = await fetchDoctors();
            // Mock nurses and staff data - replace with actual API calls
            const nurses = [
                {
                    id: 'n1',
                    firstName: 'Sarah',
                    lastName: 'Johnson',
                    email: 'nurse1@hospital.com',
                    phone: '+1234567890',
                    department: 'nursing',
                    role: 'nurse',
                    staffIdCode: 'NUR-001',
                    monthlySalary: 35000,
                    workingDaysPerMonth: 30,
                },
                {
                    id: 'n2',
                    firstName: 'Emily',
                    lastName: 'Smith',
                    email: 'nurse2@hospital.com',
                    phone: '+1234567891',
                    department: 'emergency',
                    role: 'nurse',
                    staffIdCode: 'NUR-002',
                    monthlySalary: 38000,
                    workingDaysPerMonth: 30,
                },
            ];
            const staff = [
                {
                    id: 's1',
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'staff1@hospital.com',
                    phone: '+1234567892',
                    department: 'administration',
                    role: 'admin',
                    staffIdCode: 'STF-001',
                    monthlySalary: 30000,
                    workingDaysPerMonth: 30,
                },
            ];
            
            // Combine and transform all employees
            const allEmployees = [
                ...doctors.map(d => ({
                    ...d,
                    name: `Dr. ${d.firstName} ${d.lastName}`,
                    staffIdCode: `DOC-${d.id}`,
                    role: 'doctor',
                    cnic: `CNIC-${d.id}`,
                    monthlySalary: d.monthlySalary || 50000,
                    workingDaysPerMonth: d.workingDaysPerMonth || 25,
                })),
                ...nurses.map(n => ({
                    ...n,
                    name: `${n.firstName} ${n.lastName}`,
                    role: 'nurse',
                    cnic: `CNIC-${n.id}`,
                })),
                ...staff.map(s => ({
                    ...s,
                    name: `${s.firstName} ${s.lastName}`,
                    role: 'staff',
                    cnic: `CNIC-${s.id}`,
                })),
            ];
            resolve(allEmployees);
        }, 300);
    });
};

// Fetch attendance records for a specific month
export const fetchAttendance = async (year, month) => {
    return new Promise(async (resolve) => {
        const employees = await fetchAllEmployees();
        const daysInMonth = new Date(year, month, 0).getDate();
        const today = new Date();
        const currentDay = today.getMonth() + 1 === month && today.getFullYear() === year 
            ? today.getDate() 
            : daysInMonth;
        
        // Mock attendance records for each employee
        const attendanceRecords = employees.map((emp) => {
            const records = {};
            let present = 0;
            let absent = 0;
            let leave = 0;
            
            for (let day = 1; day <= currentDay; day++) {
                const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                // Random attendance for demo - replace with actual data
                const status = Math.random() > 0.1 ? 'present' : (Math.random() > 0.5 ? 'absent' : 'leave');
                records[dateStr] = status;
                if (status === 'present') present++;
                else if (status === 'absent') absent++;
                else if (status === 'leave') leave++;
            }
            
            const perDaySalary = emp.workingDaysPerMonth > 0 
                ? emp.monthlySalary / emp.workingDaysPerMonth 
                : emp.monthlySalary / 30;
            const salaryTillToday = present * perDaySalary;
            
            return {
                id: emp.id,
                staffId: emp.id,
                name: emp.name || `${emp.firstName} ${emp.lastName}`,
                staffIdCode: emp.staffIdCode || `EMP-${emp.id}`,
                cnic: emp.cnic || `CNIC-${emp.id}`,
                role: emp.role || 'staff',
                department: emp.department,
                totalDays: daysInMonth,
                present,
                absent,
                leave,
                monthlySalary: emp.monthlySalary || 0,
                workingDaysPerMonth: emp.workingDaysPerMonth || 30,
                perDaySalary,
                salaryTillToday,
                advanceSalary: 0,
                balance: salaryTillToday,
                attendanceRecords: records,
            };
        });
        
        setTimeout(() => {
            resolve(attendanceRecords);
        }, 500);
    });
};

// Fetch attendance details for a specific staff member
export const fetchStaffAttendance = async (staffId, year, month) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                id: staffId,
                staffId: staffId,
                attendanceRecords: {
                    '2025-12-01': 'present',
                    '2025-12-02': 'present',
                    '2025-12-03': 'present',
                    '2025-12-04': 'present',
                    '2025-12-05': 'present',
                    '2025-12-06': 'present',
                    '2025-12-07': 'present',
                    '2025-12-08': 'present',
                    '2025-12-09': 'present',
                    '2025-12-10': 'present',
                    '2025-12-11': 'present',
                    '2025-12-12': 'present',
                    '2025-12-13': 'present',
                    '2025-12-14': 'present',
                    '2025-12-15': 'present',
                    '2025-12-16': 'present',
                    '2025-12-17': 'present',
                    '2025-12-18': 'present',
                    '2025-12-19': 'present',
                }
            });
        }, 300);
    });
};

// Update attendance for a specific staff member
export const updateAttendance = async (staffId, year, month, attendanceData) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                staffId,
                attendanceData
            });
        }, 500);
    });
};

// Fetch attendance statistics
export const fetchAttendanceStats = async (year, month) => {
    return new Promise(async (resolve) => {
        const attendanceData = await fetchAttendance(year, month);
        const daysInMonth = new Date(year, month, 0).getDate();
        const today = new Date();
        const daysElapsed = today.getMonth() + 1 === month && today.getFullYear() === year 
            ? today.getDate() 
            : daysInMonth;
        
        const totalStaff = attendanceData.length;
        let totalPresent = 0;
        let totalAbsent = 0;
        
        attendanceData.forEach((record) => {
            totalPresent += record.present || 0;
            totalAbsent += record.absent || 0;
        });
        
        const totalDaysWorked = totalPresent + totalAbsent;
        const averageAttendance = totalDaysWorked > 0 
            ? ((totalPresent / totalDaysWorked) * 100).toFixed(1) 
            : 0;
        
        // Count present/absent for today
        const todayYear = today.getFullYear();
        const todayMonth = String(today.getMonth() + 1).padStart(2, '0');
        const todayDay = String(today.getDate()).padStart(2, '0');
        const todayStr = `${todayYear}-${todayMonth}-${todayDay}`;
        let presentToday = 0;
        let absentToday = 0;
        
        attendanceData.forEach((record) => {
            if (record.attendanceRecords && record.attendanceRecords[todayStr]) {
                if (record.attendanceRecords[todayStr] === 'present') {
                    presentToday++;
                } else if (record.attendanceRecords[todayStr] === 'absent') {
                    absentToday++;
                }
            }
        });
        
        setTimeout(() => {
            resolve({
                totalStaff,
                totalDays: daysInMonth,
                daysElapsed,
                averageAttendance: parseFloat(averageAttendance),
                presentToday,
                absentToday
            });
        }, 300);
    });
};

// Fetch monthly attendance history for a staff member
export const fetchMonthlyAttendanceHistory = async (staffId) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    monthYear: 'December 2025',
                    totalDays: 19,
                    present: 19,
                    absent: 0,
                    leave: 0,
                    calculatedSalary: 25865,
                    paymentStatus: 'Current',
                    paidAmount: 0,
                    balance: 25865,
                },
                {
                    id: '2',
                    monthYear: 'November 2025',
                    totalDays: 30,
                    present: 30,
                    absent: 0,
                    leave: 0,
                    calculatedSalary: 42200,
                    paymentStatus: 'Unpaid',
                    paidAmount: 0,
                    balance: 42200,
                },
            ]);
        }, 300);
    });
};

