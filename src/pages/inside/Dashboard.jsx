import { useMemo } from 'react';
import { HiOutlineUsers, HiOutlineCalendar, HiOutlineCurrencyDollar, HiOutlineHome } from 'react-icons/hi';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import DonutChart from '@components/ui/charts/DonutChart';
import {
    DashboardContainer,
    FirstRowContainer,
    LeftColumn,
    ChartsColumn,
    KPICardsGrid,
    ChartCard,
    ChartCardTitle
} from './style';

const Dashboard = () => {
    // Donut chart data for departments
    const donutDataRaw = [
        { name: 'OPD Clinics', value: 19934, color: '#4F46E5' },
        { name: 'Emergency', value: 10934, color: '#EF4444' },
        { name: 'IPD/Surgeries', value: 12934, color: '#10B981' }
    ];

    const donutTotal = donutDataRaw.reduce((sum, item) => sum + item.value, 0);
    const donutData = donutDataRaw.map(item => ({
        ...item,
        percentage: Math.round((item.value / donutTotal) * 100 * 100) / 100
    }));

    return (
        <DashboardContainer>
            <FirstRowContainer>
                <LeftColumn>
                    <KPICardsGrid $columns={2} $rows={2}>
                        <AnalyticsCard
                            title="Total Appointments"
                            value="18,417"
                            change={{
                                value: '7.34%',
                                isPositive: true,
                                text: 'more than last month'
                            }}
                            icon={<HiOutlineCalendar />}
                            iconBgColor="#EEF2FF"
                            iconColor="#4F46E5"
                        />
                        <AnalyticsCard
                            title="Patient Admissions"
                            value="2,320"
                            change={{
                                value: '3.18%',
                                isPositive: false,
                                text: 'going down'
                            }}
                            icon={<HiOutlineUsers />}
                            iconBgColor="#FEF2F2"
                            iconColor="#EF4444"
                            statusLabel="High Capacity"
                            statusType="error"
                        />
                        <AnalyticsCard
                            title="Revenue Growth"
                            value="Rs. 94.5k"
                            change={{
                                value: '0.32%',
                                isPositive: true,
                                text: 'looks pretty good'
                            }}
                            icon={<HiOutlineCurrencyDollar />}
                            iconBgColor="#ECFDF5"
                            iconColor="#10B981"
                        />
                        <AnalyticsCard
                            title="Available Rooms"
                            value="43"
                            icon={<HiOutlineHome />}
                            iconBgColor="#FFFBEB"
                            iconColor="#F59E0B"
                            statusLabel="12 Cleaning"
                        />
                    </KPICardsGrid>
                </LeftColumn>

                <ChartsColumn>
                    <ChartCard>
                        <ChartCardTitle>Department Revenue</ChartCardTitle>
                        <DonutChart data={donutData} />
                    </ChartCard>
                </ChartsColumn>
            </FirstRowContainer>
        </DashboardContainer>
    );
};

export default Dashboard;
