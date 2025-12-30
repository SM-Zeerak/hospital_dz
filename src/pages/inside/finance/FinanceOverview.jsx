// Finance Overview - Main dashboard with charts and summary

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import DatePicker from '@components/ui/DatePicker';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import { HiOutlineRefresh, HiOutlineArrowRight } from 'react-icons/hi';
import { StaffContainer, StaffHeader, ActionBar, KPICardsGrid } from '../style';
import { theme } from '@theme/theme';
import { fetchFinanceStats, fetchSalaryDistribution, fetchExpenses } from '@services/finance.service';
import { useMessage } from '@context/MessageProvider';

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe'];

const FinanceOverview = () => {
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const { showMessage } = useMessage();
    const navigate = useNavigate();

    const year = selectedDate?.year() || dayjs().year();
    const month = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: statsData, refetch } = useQuery({
        queryKey: ['financeStats', year, month],
        queryFn: () => fetchFinanceStats(year, month),
    });

    const { data: salaryData = [] } = useQuery({
        queryKey: ['salaryDistribution', year, month],
        queryFn: () => fetchSalaryDistribution(year, month),
    });

    const { data: expenses = [] } = useQuery({
        queryKey: ['expenses', year, month],
        queryFn: () => fetchExpenses(year, month),
    });

    const handleRefresh = () => {
        refetch();
        showMessage('success', 'Data refreshed successfully.');
    };

    // Prepare chart data
    const departmentData = salaryData.reduce((acc, staff) => {
        const dept = staff.department || 'Other';
        if (!acc[dept]) {
            acc[dept] = { department: dept, totalSalary: 0, count: 0 };
        }
        acc[dept].totalSalary += staff.calculatedSalary || 0;
        acc[dept].count += 1;
        return acc;
    }, {});

    const departmentChartData = Object.values(departmentData);

    const expenseCategoryData = expenses.reduce((acc, expense) => {
        const cat = expense.category;
        if (!acc[cat]) {
            acc[cat] = { name: cat, value: 0 };
        }
        acc[cat].value += expense.amount;
        return acc;
    }, {});

    const expenseChartData = Object.values(expenseCategoryData);

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const financialSummaryData = [
        { name: 'Salary Budget', amount: statsData?.totalMonthlyBudget || 0 },
        { name: 'Calculated Salary', amount: statsData?.totalCalculatedSalary || 0 },
        { name: 'Paid Amount', amount: statsData?.totalPaidAmount || 0 },
        { name: 'Other Expenses', amount: totalExpenses },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <DatePicker
                        picker="month"
                        value={selectedDate}
                        onChange={(date) => setSelectedDate(date || dayjs())}
                        size="large"
                        $width="200px"
                    />
                    <Button
                        icon={<HiOutlineRefresh />}
                        onClick={handleRefresh}
                        size="large"
                    >
                        Refresh
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* KPI Cards */}
            <Container $marginTop={0} $marginBottom={24}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Staff"
                        value={(statsData?.totalStaff || 0).toString()}
                        icon="👥"
                    />
                    <AnalyticsCard
                        title="Monthly Budget"
                        value={formatPKR(statsData?.totalMonthlyBudget || 0)}
                        icon="💰"
                    />
                    <AnalyticsCard
                        title="Total Expenses"
                        value={formatPKR(totalExpenses)}
                        icon="💸"
                    />
                    <AnalyticsCard
                        title="Pending Payments"
                        value={formatPKR(statsData?.totalPendingPayments || 0)}
                        icon="⏳"
                    />
                </KPICardsGrid>
            </Container>

            {/* Charts */}
            <Container $marginBottom={24}>
                <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 600 }}>Financial Summary</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={financialSummaryData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatPKR(value)} />
                        <Legend />
                        <Bar dataKey="amount" fill={theme.colors.primary} name="Amount (PKR)" />
                    </BarChart>
                </ResponsiveContainer>
            </Container>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '24px' }}>
                {/* Department Salary Distribution */}
                <Container>
                    <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 600 }}>Salary by Department</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={departmentChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="department" />
                            <YAxis />
                            <Tooltip formatter={(value) => formatPKR(value)} />
                            <Legend />
                            <Bar dataKey="totalSalary" fill="#3b82f6" name="Total Salary (PKR)" />
                        </BarChart>
                    </ResponsiveContainer>
                </Container>

                {/* Expense Categories */}
                <Container>
                    <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 600 }}>Expenses by Category</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={expenseChartData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={(entry) => `${entry.name}: ${formatPKR(entry.value)}`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {expenseChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatPKR(value)} />
                        </PieChart>
                    </ResponsiveContainer>
                </Container>
            </div>

            {/* Quick Links */}
            <Container>
                <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 600 }}>Quick Access</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                    <Button
                        type="default"
                        size="large"
                        onClick={() => navigate('/finance/salary-distribution')}
                        icon={<HiOutlineArrowRight />}
                        style={{ justifyContent: 'space-between', height: '60px' }}
                    >
                        <span>Salary Distribution</span>
                    </Button>
                    <Button
                        type="default"
                        size="large"
                        onClick={() => navigate('/finance/payment-history')}
                        icon={<HiOutlineArrowRight />}
                        style={{ justifyContent: 'space-between', height: '60px' }}
                    >
                        <span>Payment History</span>
                    </Button>
                    <Button
                        type="default"
                        size="large"
                        onClick={() => navigate('/finance/advance-salary')}
                        icon={<HiOutlineArrowRight />}
                        style={{ justifyContent: 'space-between', height: '60px' }}
                    >
                        <span>Advance Salary</span>
                    </Button>
                    <Button
                        type="default"
                        size="large"
                        onClick={() => navigate('/finance/expenses')}
                        icon={<HiOutlineArrowRight />}
                        style={{ justifyContent: 'space-between', height: '60px' }}
                    >
                        <span>Other Expenses</span>
                    </Button>
                    <Button
                        type="default"
                        size="large"
                        onClick={() => navigate('/finance/ledger')}
                        icon={<HiOutlineArrowRight />}
                        style={{ justifyContent: 'space-between', height: '60px' }}
                    >
                        <span>Financial Ledger</span>
                    </Button>
                </div>
            </Container>
        </StaffContainer>
    );
};

export default FinanceOverview;
