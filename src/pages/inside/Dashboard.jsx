// Dashboard page with analytics cards and donut chart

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
} from '@modules/inside/style';

const Dashboard = () => {
    // Sample chart data for analytics cards
    const sampleChartData = [
        { grey: 60, red: 40 },
        { grey: 70, red: 30 },
        { grey: 50, red: 50 },
        { grey: 80, red: 20 },
        { grey: 65, red: 35 },
        { grey: 75, red: 25 },
    ];

    // Donut chart data
    const donutDataRaw = [
        { name: 'Enterprise', value: 19934, color: '#EC4C37' },
        { name: 'Pro', value: 20934, color: '#FFFFFF' },
        { name: 'Basic', value: 12934, color: '#66686A' }
    ];

    // Calculate total and percentages for donut chart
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
                            title="Total Shipment"
                            value="8,153"
                            change={{
                                value: '+2.34%',
                                isPositive: true,
                                text: 'vs last week'
                            }}
                            icon="📦"
                            chartData={sampleChartData}
                        />
                        <AnalyticsCard
                            title="Delivery"
                            value="4,564"
                            change={{
                                value: '-1.24%',
                                isPositive: false,
                                text: 'vs last week'
                            }}
                            icon="🚚"
                            chartData={sampleChartData}
                        />
                        <AnalyticsCard
                            title="Return"
                            value="945"
                            change={{
                                value: '+2.34%',
                                isPositive: true,
                                text: 'vs last week'
                            }}
                            icon="↩️"
                            chartData={sampleChartData}
                        />
                        <AnalyticsCard
                            title="Pending"
                            value="1,243"
                            change={{
                                value: '-1.24%',
                                isPositive: false,
                                text: 'vs last week'
                            }}
                            icon="⏳"
                            chartData={sampleChartData}
                        />
                    </KPICardsGrid>
                </LeftColumn>

                <ChartsColumn>
                    <ChartCard $dark>
                        <ChartCardTitle>Top Performing Plans</ChartCardTitle>
                        <DonutChart data={donutData} $dark />
                    </ChartCard>
                </ChartsColumn>
            </FirstRowContainer>
        </DashboardContainer>
    );
};

export default Dashboard;

