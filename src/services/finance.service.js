// Finance service - API functions for salary distribution and financial management

import { fetchAttendance, fetchAttendanceStats } from './attendance.service';

/**
 * Fetch salary distribution data for all staff
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} Array of salary distribution records
 */
export const fetchSalaryDistribution = async (year, month) => {
    try {
        const attendanceData = await fetchAttendance(year, month);

        // Transform attendance data to salary distribution format
        const salaryDistribution = attendanceData.map((record) => {
            const calculatedSalary = record.salaryTillToday || 0;
            const paidAmount = record.advanceSalary || 0;
            const balance = calculatedSalary - paidAmount;

            return {
                id: record.id,
                staffId: record.staffId,
                name: record.name,
                staffIdCode: record.staffIdCode,
                role: record.role,
                department: record.department,
                monthlySalary: record.monthlySalary,
                workingDaysPerMonth: record.workingDaysPerMonth,
                perDaySalary: record.perDaySalary,
                daysWorked: record.present,
                calculatedSalary,
                paidAmount,
                balance,
                paymentStatus: balance > 0 ? 'Pending' : 'Paid',
            };
        });

        return salaryDistribution;
    } catch (error) {
        console.error('Error fetching salary distribution:', error);
        throw error;
    }
};

/**
 * Fetch finance statistics for a specific month
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Object>} Finance statistics
 */
export const fetchFinanceStats = async (year, month) => {
    try {
        const salaryData = await fetchSalaryDistribution(year, month);
        const attendanceStats = await fetchAttendanceStats(year, month);

        const totalStaff = salaryData.length;
        const totalMonthlyBudget = salaryData.reduce((sum, record) => sum + (record.monthlySalary || 0), 0);
        const totalCalculatedSalary = salaryData.reduce((sum, record) => sum + (record.calculatedSalary || 0), 0);
        const totalPaidAmount = salaryData.reduce((sum, record) => sum + (record.paidAmount || 0), 0);
        const totalPendingPayments = salaryData.reduce((sum, record) => sum + (record.balance || 0), 0);

        return {
            totalStaff,
            totalMonthlyBudget,
            totalCalculatedSalary,
            totalPaidAmount,
            totalPendingPayments,
            averageAttendance: attendanceStats.averageAttendance || 0,
        };
    } catch (error) {
        console.error('Error fetching finance stats:', error);
        throw error;
    }
};

/**
 * Process salary payment for a staff member
 * @param {string} staffId - Staff ID
 * @param {number} amount - Payment amount
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @param {string} notes - Payment notes
 * @returns {Promise<Object>} Payment result
 */
export const processSalaryPayment = async (staffId, amount, year, month, notes = '') => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                paymentId: `PAY-${Date.now()}`,
                staffId,
                amount,
                paymentDate: new Date().toISOString(),
                paymentType: 'salary',
                notes,
                message: 'Payment processed successfully',
            });
        }, 500);
    });
};

/**
 * Fetch payment history for a specific staff member
 * @param {string} staffId - Staff ID
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} Payment history records
 */
export const fetchPaymentHistory = async (staffId, year, month) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Mock payment history data
            const history = [
                {
                    id: '1',
                    staffId,
                    amount: 25000,
                    paymentDate: `${year}-${String(month).padStart(2, '0')}-25`,
                    paymentType: 'salary',
                    notes: 'Monthly salary payment',
                    status: 'completed',
                },
                {
                    id: '2',
                    staffId,
                    amount: 10000,
                    paymentDate: `${year}-${String(month).padStart(2, '0')}-15`,
                    paymentType: 'advance',
                    notes: 'Advance salary - Emergency',
                    status: 'completed',
                    deductionType: 'installment',
                    installments: 2,
                },
            ];
            resolve(history);
        }, 300);
    });
};

/**
 * Fetch all payment history for a month
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} All payment records
 */
export const fetchAllPaymentHistory = async (year, month) => {
    return new Promise(async (resolve) => {
        const salaryData = await fetchSalaryDistribution(year, month);

        // Mock payment history for all staff
        const allPayments = salaryData.flatMap((staff) => [
            {
                id: `pay-${staff.id}-1`,
                staffId: staff.id,
                staffName: staff.name,
                staffIdCode: staff.staffIdCode,
                role: staff.role,
                amount: staff.paidAmount || 0,
                paymentDate: `${year}-${String(month).padStart(2, '0')}-25`,
                paymentType: 'salary',
                notes: 'Monthly salary payment',
                status: staff.paidAmount > 0 ? 'completed' : 'pending',
            },
        ]).filter(payment => payment.status === 'completed');

        setTimeout(() => {
            resolve(allPayments);
        }, 300);
    });
};

/**
 * Fetch patient billing payments (revenue)
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} Payment records
 */
export const fetchPatientPayments = async (year, month) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Mock patient payments data
            const payments = [
                {
                    id: 'rev-1',
                    date: `${year}-${String(month).padStart(2, '0')}-02`,
                    category: 'OPD Collection',
                    method: 'Cash',
                    amount: 1500,
                    description: 'OPD Consultation - John Doe',
                    status: 'completed',
                    patientName: 'John Doe',
                    billId: 'BILL-101'
                },
                {
                    id: 'rev-2',
                    date: `${year}-${String(month).padStart(2, '0')}-02`,
                    category: 'Laboratory',
                    method: 'Card',
                    amount: 5000,
                    description: 'Blood Tests - Jane Smith',
                    status: 'completed',
                    patientName: 'Jane Smith',
                    billId: 'BILL-102'
                },
                {
                    id: 'rev-3',
                    date: `${year}-${String(month).padStart(2, '0')}-04`,
                    category: 'IPD Collection',
                    method: 'Bank Transfer',
                    amount: 125000,
                    description: 'Surgery Clearance - Alice Brown',
                    status: 'completed',
                    patientName: 'Alice Brown',
                    billId: 'BILL-103'
                }
            ];
            resolve(payments);
        }, 300);
    });
};

/**
 * Record a new patient payment
 * @param {Object} paymentData - Payment data
 * @returns {Promise<Object>} Created payment
 */
export const createPatientPayment = async (paymentData) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                payment: {
                    id: `rev-${Date.now()}`,
                    ...paymentData,
                    createdAt: new Date().toISOString(),
                },
                message: 'Payment recorded successfully',
            });
        }, 500);
    });
};

/**
 * Process advance salary request
 * @param {string} staffId - Staff ID
 * @param {number} amount - Advance amount
 * @param {string} deductionType - 'full' or 'installment'
 * @param {number} installments - Number of months (if installment type)
 * @param {string} reason - Reason for advance
 * @returns {Promise<Object>} Advance request result
 */
export const processAdvanceSalary = async (staffId, amount, deductionType, installments = 1, reason = '') => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const deductionSchedule = [];

            if (deductionType === 'full') {
                deductionSchedule.push({
                    month: new Date().getMonth() + 2, // Next month
                    year: new Date().getFullYear(),
                    amount: amount,
                });
            } else {
                const monthlyDeduction = amount / installments;
                for (let i = 1; i <= installments; i++) {
                    const date = new Date();
                    date.setMonth(date.getMonth() + i);
                    deductionSchedule.push({
                        month: date.getMonth() + 1,
                        year: date.getFullYear(),
                        amount: monthlyDeduction,
                    });
                }
            }

            resolve({
                success: true,
                advanceId: `ADV-${Date.now()}`,
                staffId,
                amount,
                deductionType,
                installments,
                reason,
                deductionSchedule,
                approvalDate: new Date().toISOString(),
                status: 'approved',
                message: 'Advance salary request approved',
            });
        }, 500);
    });
};

/**
 * Fetch advance salary requests
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} Advance requests
 */
export const fetchAdvanceRequests = async (year, month) => {
    return new Promise(async (resolve) => {
        const salaryData = await fetchSalaryDistribution(year, month);

        // Mock advance requests
        const advances = salaryData.slice(0, 3).map((staff, index) => ({
            id: `adv-${staff.id}`,
            staffId: staff.id,
            staffName: staff.name,
            staffIdCode: staff.staffIdCode,
            role: staff.role,
            amount: 10000 + (index * 5000),
            requestDate: `${year}-${String(month).padStart(2, '0')}-${10 + index}`,
            deductionType: index % 2 === 0 ? 'full' : 'installment',
            installments: index % 2 === 0 ? 1 : 2,
            reason: 'Emergency expenses',
            status: 'approved',
            remainingAmount: (10000 + (index * 5000)) / (index % 2 === 0 ? 1 : 2),
        }));

        setTimeout(() => {
            resolve(advances);
        }, 300);
    });
};

/**
 * Fetch other expenses for a month
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Array>} Expense records
 */
export const fetchExpenses = async (year, month) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Mock expense data
            const expenses = [
                {
                    id: 'exp-1',
                    category: 'Utilities',
                    description: 'Electricity Bill',
                    amount: 25000,
                    date: `${year}-${String(month).padStart(2, '0')}-05`,
                    status: 'paid',
                    paymentMethod: 'Bank Transfer',
                    notes: 'Monthly electricity charges',
                    utilityInfo: {
                        consumerId: '77889900',
                        billingMonth: 'December 2024',
                        dueDate: '2025-01-10'
                    }
                },
                {
                    id: 'exp-2',
                    category: 'Supplies',
                    description: 'Medical Supplies',
                    amount: 45000,
                    date: `${year}-${String(month).padStart(2, '0')}-10`,
                    status: 'paid',
                    paymentMethod: 'Cash',
                    notes: 'Bandages, syringes, gloves',
                },
                {
                    id: 'exp-3',
                    category: 'Maintenance',
                    description: 'Equipment Repair',
                    amount: 15000,
                    date: `${year}-${String(month).padStart(2, '0')}-15`,
                    status: 'pending',
                    paymentMethod: '',
                    notes: 'X-ray machine maintenance',
                },
                {
                    id: 'exp-4',
                    category: 'Utilities',
                    description: 'Water Bill',
                    amount: 8000,
                    date: `${year}-${String(month).padStart(2, '0')}-20`,
                    status: 'paid',
                    paymentMethod: 'Bank Transfer',
                    notes: 'Monthly water charges',
                    utilityInfo: {
                        consumerId: 'W-9900',
                        billingMonth: 'December 2024',
                        dueDate: '2025-01-15'
                    }
                },
            ];
            resolve(expenses);
        }, 300);
    });
};

/**
 * Create new expense
 * @param {Object} expenseData - Expense data
 * @returns {Promise<Object>} Created expense
 */
export const createExpense = async (expenseData) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                expense: {
                    id: `exp-${Date.now()}`,
                    ...expenseData,
                    createdAt: new Date().toISOString(),
                },
                message: 'Expense created successfully',
            });
        }, 500);
    });
};

/**
 * Update existing expense
 * @param {string} expenseId - Expense ID
 * @param {Object} expenseData - Updated expense data
 * @returns {Promise<Object>} Updated expense
 */
export const updateExpense = async (expenseId, expenseData) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                expense: {
                    id: expenseId,
                    ...expenseData,
                    updatedAt: new Date().toISOString(),
                },
                message: 'Expense updated successfully',
            });
        }, 500);
    });
};

/**
 * Delete expense
 * @param {string} expenseId - Expense ID
 * @returns {Promise<Object>} Delete result
 */
export const deleteExpense = async (expenseId) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                expenseId,
                message: 'Expense deleted successfully',
            });
        }, 500);
    });
};

/**
 * Get expense statistics
 * @param {number} year - Year
 * @param {number} month - Month (1-12)
 * @returns {Promise<Object>} Expense statistics
 */
export const fetchExpenseStats = async (year, month) => {
    return new Promise(async (resolve) => {
        const expenses = await fetchExpenses(year, month);

        const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        const paidExpenses = expenses.filter(exp => exp.status === 'paid').reduce((sum, exp) => sum + (exp.amount || 0), 0);
        const pendingExpenses = expenses.filter(exp => exp.status === 'pending').reduce((sum, exp) => sum + (exp.amount || 0), 0);

        const categoryBreakdown = expenses.reduce((acc, exp) => {
            if (!acc[exp.category]) {
                acc[exp.category] = 0;
            }
            acc[exp.category] += exp.amount;
            return acc;
        }, {});

        setTimeout(() => {
            resolve({
                totalExpenses,
                paidExpenses,
                pendingExpenses,
                categoryBreakdown,
                expenseCount: expenses.length,
            });
        }, 300);
    });
};
