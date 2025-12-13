// Analytics Card Component - Reusable card for displaying analytics data

import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { Line } from '@ant-design/plots';
import {
    AnalyticsCardWrapper,
    AnalyticsCardContent,
    AnalyticsCardHeader,
    AnalyticsCardIcon,
    AnalyticsCardTitle,
    AnalyticsCardBottomRow,
    AnalyticsCardLeft,
    AnalyticsCardValue,
    AnalyticsCardChange,
    AnalyticsCardChart,
    MiniBarChart,
    MiniBarContainer,
    MiniBar,
    MiniBarGrey,
    MiniBarRed,
    MiniLineChart,
    LineChartLabel,
    LineGraphLayout,
    LineGraphLeft,
    LineGraphRight,
    LineGraphContainer,
    LineGraphStatusBadge,
    ColoredTrendLine
} from './style';

/**
 * Analytics Card Component - A simple, reusable card for displaying analytics data
 * @param {Object} header - The header of the card (optional, custom header)
 * @param {string} title - The title of the card
 * @param {string} value - The value of the card
 * @param {Object} change - The change object with value, isPositive, and text
 * @param {string} icon - The icon name for the card (used if header is not provided)
 * @param {Array} chartData - The chart data array (for bar chart: [{grey: number, red: number}], for line chart: array of numbers or objects)
 * @param {boolean} isLineGraph - Whether to display as line graph layout
 */
const AnalyticsCard = ({
    header = null,
    title,
    value,
    change,
    icon,
    chartData = [],
    isLineGraph = false
}) => {
    // Transform chartData for Ant Design Plots line chart
    const { lineChartData, peakPoint, lineConfig } = useMemo(() => {
        if (!chartData || chartData.length === 0) {
            return { lineChartData: [], peakPoint: null, lineConfig: null };
        }

        // Handle both array of numbers and array of objects
        const values = Array.isArray(chartData) && typeof chartData[0] === 'number'
            ? chartData
            : chartData.map(d => d.red || d.value || 0);

        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);

        const data = values.map((value, index) => ({
            index: index,
            value: value
        }));

        // Find peak point (highest value)
        const peakIndex = values.indexOf(maxValue);
        const peak = peakIndex >= 0 ? {
            x: peakIndex,
            y: maxValue,
            index: peakIndex
        } : null;

        // Determine color based on percentage change
        let strokeColor = '#34C759'; // Default green
        let areaColor = '#34C759'; // Default green

        if (change) {
            const changeValue = change.value || '0%';
            // Extract percentage number, preserving sign
            const percentage = parseFloat(changeValue.replace(/[+%]/g, '')) || 0;

            if (percentage === 0) {
                strokeColor = '#FFD700'; // Yellow for 0%
                areaColor = '#FFD700';
            } else if (percentage > 0) {
                strokeColor = '#34C759'; // Green for positive
                areaColor = '#34C759';
            } else {
                strokeColor = '#FF383C'; // Red for negative
                areaColor = '#FF383C';
            }
        }
        const range = maxValue - minValue;
        const padding = range > 0 ? range * 0.15 : 5;

        const config = {
            data,
            xField: 'index',
            yField: 'value',
            shapeField: 'smooth',
            smooth: true,
            animation: true,
            point: false,
            line: {
                style: {
                    stroke: strokeColor,
                    lineWidth: 2.5,
                },
            },
            area: {
                style: {
                    fill: `l(0) 0:${areaColor}33 1:${areaColor}00`,
                },
            },
            scale: {
                y: {
                    domainMin: Math.max(0, minValue - padding),
                    domainMax: maxValue + padding,
                },
            },
            interaction: {
                tooltip: {
                    marker: false,
                },
            },
            style: {
                lineWidth: 2.5,
            },
            axis: false,
        };

        return {
            lineChartData: data,
            peakPoint: peak,
            lineConfig: config
        };
    }, [chartData, change]);

    return (
        <AnalyticsCardWrapper $isLineGraph={isLineGraph}>
            <AnalyticsCardContent>
                {isLineGraph ? (
                    <LineGraphLayout>
                        <LineGraphLeft>
                            <AnalyticsCardTitle>{title}</AnalyticsCardTitle>
                            <AnalyticsCardValue>{value}</AnalyticsCardValue>
                        </LineGraphLeft>
                        <LineGraphRight>
                            {chartData.length > 0 && lineChartData.length > 0 && lineConfig ? (
                                <>
                                    <LineGraphContainer>
                                        {peakPoint && change && (
                                            <LineChartLabel
                                                $isPositive={change.isPositive}
                                            >
                                                -
                                                {change.value}
                                            </LineChartLabel>
                                        )}
                                        <MiniLineChart>
                                            <Line {...lineConfig} />
                                        </MiniLineChart>
                                    </LineGraphContainer>
                                    {change && (
                                        <LineGraphStatusBadge>
                                            {(() => {
                                                // Extract percentage from change.value
                                                const changeValue = change.value || '0%';
                                                const percentage = parseFloat(changeValue.replace(/[+%]/g, '')) || 0;

                                                // If percentage is 0, show "-0" without arrow
                                                if (percentage === 0) {
                                                    return `-0 ${change.text || ''}`;
                                                }

                                                // Otherwise show with "-" instead of arrow
                                                return (
                                                    <>
                                                        -
                                                        {change.value} {change.text}
                                                    </>
                                                );
                                            })()}
                                        </LineGraphStatusBadge>
                                    )}
                                </>
                            ) : (parseInt(value) === 0 || (change && chartData.length === 0)) ? (
                                <>
                                    <LineGraphContainer>
                                        <ColoredTrendLine
                                            $color={(() => {
                                                if (parseInt(value) === 0) return '#FFD700'; // Yellow for 0 value
                                                if (!change) return '#FFD700';
                                                // Extract percentage from change.value
                                                const changeValue = change.value || '0%';
                                                const percentage = parseFloat(changeValue.replace(/[+%]/g, '')) || 0;

                                                // Show yellow when percentage is 0%
                                                if (percentage === 0) return '#FFD700'; // Yellow for 0% change
                                                if (percentage > 0) return '#34C759'; // Green for positive change
                                                if (percentage < 0) return '#FF383C'; // Red for negative change
                                                return '#FFD700'; // Default to yellow
                                            })()}
                                            $angle={change ? (() => {
                                                // Extract percentage number from change.value (e.g., "+5%" -> 5, "-10%" -> -10)
                                                const changeValue = change.value || '0%';
                                                const percentage = parseFloat(changeValue.replace(/[+%]/g, '')) || 0;

                                                // Calculate angle: max 45 degrees for 100%, min -45 degrees for -100%
                                                // Clamp between -45 and 45 degrees
                                                const maxAngle = 45;
                                                const angle = Math.max(-maxAngle, Math.min(maxAngle, (percentage / 100) * maxAngle));
                                                return angle;
                                            })() : 0}
                                        />
                                    </LineGraphContainer>
                                    {change && (
                                        <LineGraphStatusBadge>
                                            {(() => {
                                                // Extract percentage from change.value
                                                const changeValue = change.value || '0%';
                                                const percentage = parseFloat(changeValue.replace(/[+%]/g, '')) || 0;

                                                // If percentage is 0, show "-0" without arrow
                                                if (percentage === 0) {
                                                    return `-0 ${change.text || ''}`;
                                                }

                                                // Otherwise show with "-" instead of arrow
                                                return (
                                                    <>
                                                        -
                                                        {change.value} {change.text}
                                                    </>
                                                );
                                            })()}
                                        </LineGraphStatusBadge>
                                    )}
                                </>
                            ) : null}
                        </LineGraphRight>
                    </LineGraphLayout>
                ) : (
                    <>
                        <AnalyticsCardHeader>
                            {header ? header : (
                                <>
                                    <AnalyticsCardIcon>
                                        {icon && <span>{icon}</span>}
                                    </AnalyticsCardIcon>
                                    <AnalyticsCardTitle>{title}</AnalyticsCardTitle>
                                </>
                            )}
                        </AnalyticsCardHeader>
                        <AnalyticsCardBottomRow>
                            <AnalyticsCardLeft>
                                <AnalyticsCardValue>{value}</AnalyticsCardValue>
                                {change && (
                                    <AnalyticsCardChange $positive={change.isPositive} $negative={!change.isPositive}>
                                        {change.isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                                        {change.value} {change.text}
                                    </AnalyticsCardChange>
                                )}
                            </AnalyticsCardLeft>
                            {chartData.length > 0 && (
                                <AnalyticsCardChart>
                                    <MiniBarChart>
                                        {chartData.map((percentages, index) => (
                                            <MiniBarContainer key={index}>
                                                <MiniBar>
                                                    <MiniBarGrey $greyPercentage={percentages.grey} />
                                                    <MiniBarRed
                                                        $redPercentage={percentages.red}
                                                        style={{ animationDelay: `${index * 0.1}s` }}
                                                    />
                                                </MiniBar>
                                            </MiniBarContainer>
                                        ))}
                                    </MiniBarChart>
                                </AnalyticsCardChart>
                            )}
                        </AnalyticsCardBottomRow>
                    </>
                )}
            </AnalyticsCardContent>
        </AnalyticsCardWrapper>
    );
};

AnalyticsCard.propTypes = {
    header: PropTypes.node,
    title: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    change: PropTypes.object,
    icon: PropTypes.string,
    chartData: PropTypes.array,
    isLineGraph: PropTypes.bool
};

export default AnalyticsCard;

