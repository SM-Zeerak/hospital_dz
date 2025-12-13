// Donut Chart Component using AmCharts

import { useEffect, useRef } from 'react';
import { useTheme } from 'styled-components';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import {
    DonutChartContainer,
    DonutChartWrapper,
    DonutChartLabel,
    DonutChartLegend,
    DonutChartLegendItem,
    DonutChartLegendTopRow,
    DonutChartLegendLeft,
    DonutChartLegendBar,
    DonutChartLegendLabel,
    DonutChartLegendValue,
    DonutChartLegendPercentage
} from './style';

am4core.useTheme(am4themes_animated);

const DonutChart = ({ data = [], $dark = false }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);
    const theme = useTheme();
    const isDark = theme?.colors?.background?.default === '#141414';

    useEffect(() => {
        if (!chartRef.current) return;

        // Determine gap color based on card background
        const gapColor = $dark ? '#292929' : (isDark ? '#292929' : '#ffffff');

        // Create chart instance
        const chart = am4core.create(chartRef.current, am4charts.PieChart);

        // Initial animation - fade in and scale up
        chart.hiddenState.properties.opacity = 0;
        chart.hiddenState.properties.scale = 0.8;

        // Set chart size
        chart.width = am4core.percent(100);
        chart.height = am4core.percent(100);

        // Remove wave lines and ensure no extra elements
        chart.padding(0, 0, 0, 0);

        // Ensure chart doesn't clip content
        chart.maskBullets = false;

        // Allow chart to extend beyond bounds
        if (chart.chartContainer) {
            chart.chartContainer.overflow = "visible";
        }

        // Set overflow on SVG after chart is created
        setTimeout(() => {
            if (chartRef.current) {
                const svg = chartRef.current.querySelector('svg');
                if (svg) {
                    // Remove any clipPath that might be clipping content
                    const clipPaths = svg.querySelectorAll('clipPath, defs clipPath');
                    clipPaths.forEach(clip => clip.remove());

                    // Remove wave lines
                    const paths = svg.querySelectorAll('path');
                    paths.forEach(path => {
                        const d = path.getAttribute('d');
                        if (d && (d.includes('C') || d.includes('Q') || d.includes('S'))) {
                            if (!d.includes('A') && !d.includes('M 0')) {
                                path.remove();
                            }
                        }
                    });

                    // Remove any polyline or line elements
                    const polylines = svg.querySelectorAll('polyline, line');
                    polylines.forEach(el => {
                        if (!el.closest('g[class*="slice"]')) {
                            el.remove();
                        }
                    });

                    // Remove clip-path attributes from all elements
                    const allElements = svg.querySelectorAll('*');
                    allElements.forEach(el => {
                        if (el.hasAttribute('clip-path')) {
                            el.removeAttribute('clip-path');
                        }
                        el.style.clipPath = 'none';
                        el.style.overflow = 'visible';
                    });

                    // Set SVG overflow
                    svg.style.overflow = 'visible';
                    svg.style.position = 'relative';
                    svg.style.zIndex = '10';
                    svg.removeAttribute('clip-path');

                    // Expand viewBox to allow overflow
                    const viewBox = svg.getAttribute('viewBox');
                    if (viewBox) {
                        const [x, y, width, height] = viewBox.split(' ').map(Number);
                        svg.setAttribute('viewBox', `${x - 50} ${y - 50} ${width + 100} ${height + 100}`);
                    }

                    // Also set on all groups inside SVG
                    const groups = svg.querySelectorAll('g');
                    groups.forEach(g => {
                        g.style.overflow = 'visible';
                        g.removeAttribute('clip-path');
                    });
                }
            }
        }, 300);

        // Set inner radius for donut (50% makes it a donut)
        chart.innerRadius = am4core.percent(50);

        // Set radius
        chart.radius = am4core.percent(100);

        // Create series
        const series = chart.series.push(new am4charts.PieSeries());
        series.dataFields.value = "value";
        series.dataFields.category = "name";

        // Add animation to slices on initial load
        series.slices.template.hiddenState.properties.opacity = 0;
        series.slices.template.hiddenState.properties.scale = 0;
        series.slices.template.hiddenState.properties.pullOutDistance = 0.3;

        // Animation duration and easing for initial load
        series.slices.template.defaultState.transitionDuration = 800;
        series.slices.template.defaultState.transitionEasing = am4core.ease.cubicOut;

        // Animate each slice individually with a slight delay
        series.slices.template.adapter.add("hiddenState", function (hiddenState, target) {
            if (target.dataItem) {
                const index = target.dataItem.index;
                hiddenState.transitionDuration = 800;
                hiddenState.transitionDelay = index * 100;
            }
            return hiddenState;
        });

        // Add gaps between slices
        series.slices.template.stroke = am4core.color(gapColor);
        series.slices.template.strokeWidth = 10;
        series.slices.template.strokeOpacity = 1;

        // Set colors from data
        const adjustedColors = data.map(item => {
            return am4core.color(item.color);
        });
        series.colors.list = adjustedColors;

        // Configure slice appearance with corner radius
        series.slices.template.cornerRadius = 8;
        series.slices.template.innerCornerRadius = 8;

        // Remove labels and ticks
        series.labels.template.disabled = true;
        series.ticks.template.disabled = true;

        // Calculate total for percentage
        const total = data.reduce((sum, item) => sum + item.value, 0);

        // Enable tooltips
        series.slices.template.tooltipText = "[bold]{name}[/]\nValue: ${value.formatNumber('#,###')}\nPercentage: {percentage.formatNumber('#.00')}%";
        series.slices.template.showTooltipOn = "hover";

        // Configure tooltip styling
        series.slices.template.adapter.add("tooltip", function (tooltip, target) {
            if (tooltip && target && target.dataItem) {
                const sliceColor = target.dataItem.dataContext.color;
                const sliceColorStr = typeof sliceColor === 'string' ? sliceColor : sliceColor.hex;

                const isLightColor = sliceColorStr === '#FFFFFF' || sliceColorStr === '#ffffff' ||
                    sliceColorStr.toLowerCase() === '#ffffff';
                const textColor = isLightColor ? '#000000' : '#ffffff';

                tooltip.getFillFromObject = false;
                tooltip.fill = am4core.color(sliceColorStr);
                tooltip.fillOpacity = 1;
                tooltip.stroke = am4core.color("transparent");
                tooltip.strokeWidth = 0;
                tooltip.strokeOpacity = 0;

                if (tooltip.background) {
                    tooltip.background.cornerRadius = 12;
                    tooltip.background.fill = am4core.color(sliceColorStr);
                    tooltip.background.fillOpacity = 1;
                    tooltip.background.stroke = am4core.color("transparent");
                    tooltip.background.strokeWidth = 0;
                    tooltip.background.strokeOpacity = 0;
                }

                if (tooltip.pointer) {
                    tooltip.pointer.fill = am4core.color(sliceColorStr);
                    tooltip.pointer.fillOpacity = 1;
                    tooltip.pointer.stroke = am4core.color("transparent");
                    tooltip.pointer.strokeWidth = 0;
                }

                if (tooltip.label) {
                    tooltip.label.fill = am4core.color(textColor);
                }
            }
            return tooltip;
        });

        // Configure hover state
        const hoverState = series.slices.template.states.getKey("hover");
        hoverState.properties.pullOutDistance = 0.25;
        hoverState.properties.scale = 1.1;

        // Ensure slices can extend beyond chart bounds
        series.slices.template.zIndex = 100;
        hoverState.properties.zIndex = 1000;

        // Add smooth animation transitions
        series.slices.template.propertyFields.fill = "color";
        series.slices.template.stroke = am4core.color(gapColor);
        series.slices.template.strokeWidth = 10;

        // Animation settings
        series.slices.template.defaultState.transitionDuration = 600;
        hoverState.transitionDuration = 600;
        hoverState.transitionEasing = am4core.ease.cubicOut;
        series.slices.template.defaultState.transitionEasing = am4core.ease.cubicOut;

        // Set data
        chart.data = data.map(item => {
            const percentage = (item.value / total) * 100;
            return {
                name: item.name,
                value: item.value,
                percentage: percentage,
                color: item.color
            };
        });

        // Disable legend
        chart.legend = new am4charts.Legend();
        chart.legend.disabled = true;

        // Store instance
        chartInstance.current = chart;

        // Cleanup
        return () => {
            if (chartInstance.current) {
                chartInstance.current.dispose();
            }
        };
    }, [data, isDark, $dark]);

    // Calculate total for center label
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const totalFormatted = total >= 1000 ? `$${total / 1000}k` : `$${total}`;

    return (
        <DonutChartContainer $dark={$dark}>
            <DonutChartWrapper>
                <div
                    ref={chartRef}
                    style={{
                        width: '100%',
                        height: '100%',
                        position: 'relative',
                        zIndex: 10,
                        overflow: 'visible',
                        margin: '0 auto',
                        pointerEvents: 'auto'
                    }}
                />
                <DonutChartLabel $dark={$dark}>
                    <div>Total</div>
                    <div>{totalFormatted}</div>
                </DonutChartLabel>
            </DonutChartWrapper>
            <DonutChartLegend>
                {data.slice(0, 3).map((item, index) => {
                    const adjustedColor = item.color;

                    return (
                        <DonutChartLegendItem key={index}>
                            <DonutChartLegendTopRow>
                                <DonutChartLegendLeft>
                                    <DonutChartLegendBar $color={adjustedColor} $dark={$dark} />
                                    <DonutChartLegendLabel $isEnterprise={item.name === 'Enterprise'} $dark={$dark}>
                                        {item.name}
                                    </DonutChartLegendLabel>
                                </DonutChartLegendLeft>
                                <DonutChartLegendPercentage>
                                    {item.percentage}%
                                </DonutChartLegendPercentage>
                            </DonutChartLegendTopRow>
                            <DonutChartLegendValue $dark={$dark}>
                                ${item.value.toLocaleString()}
                            </DonutChartLegendValue>
                        </DonutChartLegendItem>
                    );
                })}
            </DonutChartLegend>
        </DonutChartContainer>
    );
};

export default DonutChart;




