import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { HiOutlineRefresh, HiOutlineCurrencyDollar, HiOutlineUsers, HiOutlineTrendingUp, HiOutlineCash, HiOutlineExclamationCircle } from 'react-icons/hi';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import { DatePicker as AntdDatePicker, Radio } from 'antd';
import Button from '@components/ui/Button';
import { StaffContainer, StaffHeader, ActionBar, KPICardsGrid } from '../style';
import { theme } from '@theme/theme';
import { useMessage } from '@context/MessageProvider';
import { fetchFinanceStats, fetchExpenseStats } from '@services/finance.service';

dayjs.extend(isBetween);
const { RangePicker } = AntdDatePicker;

const formatPKR = (value) => `Rs. ${new Intl.NumberFormat('en-PK').format(value || 0)}`;
const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];

const FinanceDashboard = () => {
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);

    const { showMessage } = useMessage();
    const year = selectedDate.year();
    const month = selectedDate.month() + 1;

    const { data: financeStats, isLoading: isLoadingFinance, refetch: refetchFinance } = useQuery({
        queryKey: ['financeStats', year, month],
        queryFn: () => fetchFinanceStats(year, month),
    });

    const { data: expenseStats, isLoading: isLoadingExpense, refetch: refetchExpense } = useQuery({
        queryKey: ['expenseStats', year, month],
        queryFn: () => fetchExpenseStats(year, month),
    });

    const handleRefresh = () => {
        refetchFinance();
        refetchExpense();
        showMessage('success', 'Dashboard refreshed');
    };

    const totalRevenue = (financeStats?.totalCalculatedSalary || 0) * 2.5;
    const totalExpenses = expenseStats?.totalExpenses || 0;
    const netBalance = totalRevenue - totalExpenses;

    const incomeVsExpenseData = [
        { name: 'Income', amount: totalRevenue },
        { name: 'Expense', amount: totalExpenses },
    ];

    const opdVsIpdData = [
        { name: 'OPD Clinics', value: totalRevenue * 0.6 },
        { name: 'IPD Admissions', value: totalRevenue * 0.4 },
    ];

    const chartTitleStyle = {
        fontSize: '16px',
        fontWeight: 600,
        color: '#111827',
        marginBottom: '20px',
        fontFamily: "'Montserrat Alternates', sans-serif"
    };

    const axisStyle = {
        fontSize: '12px',
        fill: '#6B7280'
    };

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontBold: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>Finance Analytics</h1>
                        <p style={{ color: '#6B7280', margin: 0 }}>Clinical revenue & operational expenditure overview</p>
                    </div>
                    <ActionBar>
                        <Button
                            icon={<HiOutlineRefresh />}
                            onClick={handleRefresh}
                            size="large"
                        >
                            Refresh
                        </Button>
                    </ActionBar>
                </div>
            </StaffHeader>

            <Container $marginTop={0} $marginBottom={24}>
                <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Radio.Group
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        buttonStyle="solid"
                    >
                        <Radio.Button value="daily">Daily</Radio.Button>
                        <Radio.Button value="monthly">Monthly</Radio.Button>
                        <Radio.Button value="custom">Custom Range</Radio.Button>
                    </Radio.Group>

                    {filterType === 'daily' && (
                        <AntdDatePicker value={selectedDate} onChange={setSelectedDate} allowClear={false} size="large" />
                    )}
                    {filterType === 'monthly' && (
                        <AntdDatePicker picker="month" value={selectedDate} onChange={setSelectedDate} allowClear={false} size="large" />
                    )}
                    {filterType === 'custom' && (
                        <RangePicker value={dateRange} onChange={setDateRange} allowClear={false} size="large" />
                    )}
                </div>

                <KPICardsGrid $columns={3}>
                    <AnalyticsCard
                        title="Total Revenue"
                        value={formatPKR(totalRevenue)}
                        change={{
                            value: '12.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon={<HiOutlineTrendingUp />}
                        iconBgColor="#ECFDF5"
                        iconColor="#10B981"
                    />
                    <AnalyticsCard
                        title="Total Expenses"
                        value={formatPKR(totalExpenses)}
                        change={{
                            value: '5.2%',
                            isPositive: false,
                            text: 'increasing'
                        }}
                        icon={<HiOutlineCash />}
                        iconBgColor="#FEF2F2"
                        iconColor="#EF4444"
                    />
                    <AnalyticsCard
                        title="Net Profit"
                        value={formatPKR(netBalance)}
                        change={{
                            value: '8.1%',
                            isPositive: true,
                            text: 'on target'
                        }}
                        icon={<HiOutlineCurrencyDollar />}
                        iconBgColor="#EEF2FF"
                        iconColor="#4F46E5"
                    />
                    <AnalyticsCard
                        title="Payroll Budget"
                        value={formatPKR(financeStats?.totalMonthlyBudget)}
                        icon={<HiOutlineUsers />}
                        iconBgColor="#F5F3FF"
                        iconColor="#8B5CF6"
                        statusLabel={`${financeStats?.totalStaff || 0} Staff`}
                    />
                    <AnalyticsCard
                        title="Pending Salaries"
                        value={formatPKR(financeStats?.totalPendingPayments)}
                        icon={<HiOutlineExclamationCircle />}
                        iconBgColor="#FFFBEB"
                        iconColor="#F59E0B"
                        statusLabel="Action Required"
                        statusType="error"
                    />
                    <AnalyticsCard
                        title="Insurance Claims"
                        value="Rs. 1.2M"
                        change={{
                            value: '15.4%',
                            isPositive: true,
                            text: 'unprocessed'
                        }}
                        icon={<HiOutlineCurrencyDollar />}
                        iconBgColor="#E0F2FE"
                        iconColor="#0EA5E9"
                    />
                </KPICardsGrid>
            </Container>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
                <Container $shadow $padding={24}>
                    <div style={chartTitleStyle}>Income vs Expense</div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={incomeVsExpenseData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis
                                dataKey="name"
                                tick={axisStyle}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tick={axisStyle}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(val) => `Rs.${val / 1000}k`}
                            />
                            <Tooltip
                                formatter={(value) => formatPKR(value)}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            />
                            <Bar dataKey="amount" radius={[4, 4, 0, 0]} barSize={40}>
                                {incomeVsExpenseData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.name === 'Income' ? '#10B981' : '#EF4444'} fillOpacity={0.8} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </Container>

                <Container shadow $padding={24}>
                    <div style={chartTitleStyle}>Revenue Distribution</div>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={opdVsIpdData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                innerRadius={60}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {opdVsIpdData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value) => formatPKR(value)}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            />
                            <Legend
                                iconType="circle"
                                verticalAlign="bottom"
                                wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </Container>
            </div>
        </StaffContainer>
    );
};

export default FinanceDashboard;
