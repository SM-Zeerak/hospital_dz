// Mark Attendance Modal Component - Calendar-based attendance marking

import { useState, useEffect, useMemo } from 'react';
import { Modal, Tag, Space } from 'antd';
import styled from 'styled-components';
import dayjs from 'dayjs';
import Container from '@components/ui/Container';
import Button from '@components/ui/Button';
import Table from '@components/ui/Table';
import { theme, responsive } from '@theme/theme';

const defaultTheme = theme;

const MarkAttendanceModalContainer = styled(Container)`
    display: flex;
    flex-direction: column;
    gap: ${defaultTheme.spacing.lg};
`;

const StaffInfoSection = styled.div`
    display: flex;
    align-items: center;
    gap: ${defaultTheme.spacing.md};
    padding-bottom: ${defaultTheme.spacing.md};
    border-bottom: 1px solid ${defaultTheme.colors.border};
`;

const StaffAvatar = styled.div`
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: ${defaultTheme.colors.primary};
    color: ${defaultTheme.colors.background.default};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 600;
    flex-shrink: 0;
`;

const StaffInfo = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${defaultTheme.spacing.xs};
`;

const StaffName = styled.div`
    font-size: ${responsive.fontSize.title.tablet};
    font-weight: 600;
    color: ${defaultTheme.colors.text.primary};
`;

const StaffId = styled.div`
    font-size: ${responsive.fontSize.body.tablet};
    color: ${defaultTheme.colors.text.secondary};
`;

const CalendarContainer = styled.div`
    width: 100%;
`;

const CalendarGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: ${defaultTheme.spacing.sm};
`;

const CalendarDayHeader = styled.div`
    text-align: center;
    font-weight: 600;
    font-size: ${responsive.fontSize.small.default};
    color: ${defaultTheme.colors.text.secondary};
    padding: ${defaultTheme.spacing.sm} 0;
`;

const CalendarDay = styled.div`
    aspect-ratio: 1;
    border: 1px solid ${({ $status, $isToday, theme: t = defaultTheme }) => 
        $isToday ? t.colors.primary : t.colors.border};
    border-radius: ${defaultTheme.borderRadius.md};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: ${defaultTheme.spacing.xs};
    background: ${({ $status, $isToday, theme: t = defaultTheme }) => {
        if ($isToday) return `${t.colors.primary}15`;
        if ($status === 'present') return `${t.colors.success}15`;
        if ($status === 'absent') return `${t.colors.error}15`;
        if ($status === 'late') return `${t.colors.warning}15`;
        return 'transparent';
    }};
    cursor: ${({ $clickable }) => $clickable ? 'pointer' : 'default'};
    opacity: ${({ $isFuture }) => $isFuture ? 0.5 : 1};
    transition: all 0.2s ease;
    
    &:hover {
        ${({ $clickable, theme: t = defaultTheme }) => $clickable && `
            border-color: ${t.colors.primary};
            background: ${t.colors.primary}10;
        `}
    }
`;

const DayNumber = styled.div`
    font-size: ${responsive.fontSize.body.tablet};
    font-weight: 500;
    color: ${defaultTheme.colors.text.primary};
`;

const DayStatus = styled.div`
    font-size: 10px;
    font-weight: 600;
    color: ${({ $color }) => $color};
    margin-top: 2px;
`;

const AttendanceLegend = styled.div`
    display: flex;
    gap: ${defaultTheme.spacing.lg};
    padding-top: ${defaultTheme.spacing.md};
    border-top: 1px solid ${defaultTheme.colors.border};
    flex-wrap: wrap;
`;

const LegendItem = styled.div`
    display: flex;
    align-items: center;
    gap: ${defaultTheme.spacing.sm};
    font-size: ${responsive.fontSize.body.tablet};
    color: ${defaultTheme.colors.text.primary};
`;

const LegendColor = styled.div`
    width: 24px;
    height: 24px;
    border-radius: ${defaultTheme.borderRadius.sm};
    background: ${({ $color }) => $color};
    border: 1px solid ${defaultTheme.colors.border};
`;

const MonthlyHistoryContainer = styled.div`
    margin-top: ${defaultTheme.spacing.lg};
    padding-top: ${defaultTheme.spacing.lg};
    border-top: 1px solid ${defaultTheme.colors.border};
`;

const HistoryTitle = styled.div`
    font-size: ${responsive.fontSize.title.tablet};
    font-weight: 600;
    color: ${defaultTheme.colors.text.primary};
    margin-bottom: ${defaultTheme.spacing.md};
`;

const ModalActions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: ${defaultTheme.spacing.md};
    padding-top: ${defaultTheme.spacing.md};
    border-top: 1px solid ${defaultTheme.colors.border};
    margin-top: ${defaultTheme.spacing.lg};
`;

const ATTENDANCE_STATUSES = ['present', 'absent', 'late'];

const MarkAttendanceModal = ({ 
    open, 
    onCancel, 
    onSave, 
    staff, 
    year, 
    month,
    initialAttendance = {},
    loading = false,
    monthlyHistory = []
}) => {
    const [attendance, setAttendance] = useState({});

    useEffect(() => {
        if (open && initialAttendance) {
            setAttendance(initialAttendance);
        }
    }, [open, initialAttendance]);

    const handleDateClick = (date) => {
        const dateStr = date.format('YYYY-MM-DD');
        const currentStatus = attendance[dateStr] || null;
        
        let nextStatus;
        if (!currentStatus) {
            nextStatus = 'present';
        } else {
            const currentIndex = ATTENDANCE_STATUSES.indexOf(currentStatus);
            const nextIndex = (currentIndex + 1) % ATTENDANCE_STATUSES.length;
            nextStatus = ATTENDANCE_STATUSES[nextIndex];
        }

        setAttendance(prev => ({
            ...prev,
            [dateStr]: nextStatus
        }));
    };

    const handleSave = () => {
        if (onSave) {
            onSave(attendance);
        }
    };

    const calendarDays = useMemo(() => {
        if (!year || !month) return [];
        const startDate = dayjs(`${year}-${String(month).padStart(2, '0')}-01`);
        if (!startDate.isValid()) return [];
        const daysInMonth = startDate.daysInMonth();
        const firstDayOfWeek = startDate.day();
        
        const days = [];
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < firstDayOfWeek; i++) {
            days.push(null);
        }
        
        // Add all days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            days.push(startDate.date(day));
        }
        
        return days;
    }, [year, month]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'present':
                return theme.colors.success;
            case 'absent':
                return theme.colors.error;
            case 'late':
                return theme.colors.warning;
            default:
                return 'transparent';
        }
    };

    const getStatusCount = (status) => {
        return Object.values(attendance).filter(s => s === status).length;
    };

    const monthName = useMemo(() => {
        if (!year || !month) return '';
        const date = dayjs(`${year}-${String(month).padStart(2, '0')}-01`);
        if (!date.isValid()) return '';
        return date.format('MMMM YYYY');
    }, [year, month]);

    if (!staff) {
        return null;
    }

    return (
        <Modal
            title={`Mark Attendance - ${monthName}`}
            open={open}
            onCancel={onCancel}
            footer={null}
            width={700}
            destroyOnClose
            styles={{
                body: {
                    padding: theme.spacing.lg,
                },
            }}
        >
            <MarkAttendanceModalContainer>
                <StaffInfoSection>
                    <StaffAvatar>
                        {staff.name ? staff.name.charAt(0).toUpperCase() : 'S'}
                    </StaffAvatar>
                    <StaffInfo>
                        <StaffName>{staff.name || 'N/A'}</StaffName>
                        <StaffId>{staff.staffIdCode || 'N/A'} • {staff.cnic || 'N/A'}</StaffId>
                    </StaffInfo>
                </StaffInfoSection>

                <CalendarContainer>
                    <CalendarGrid>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <CalendarDayHeader key={day}>{day}</CalendarDayHeader>
                        ))}
                        
                        {calendarDays.map((date, index) => {
                            if (!date) {
                                return <div key={`empty-${index}`} />;
                            }
                            
                            const dateStr = date.format('YYYY-MM-DD');
                            const status = attendance[dateStr] || null;
                            const isToday = date.isSame(dayjs(), 'day');
                            const isFuture = date.isAfter(dayjs(), 'day');
                            
                            return (
                                <CalendarDay
                                    key={dateStr}
                                    $status={status}
                                    $isToday={isToday}
                                    $isFuture={isFuture}
                                    onClick={() => !isFuture && handleDateClick(date)}
                                    $clickable={!isFuture}
                                >
                                    <DayNumber>{date.date()}</DayNumber>
                                    {status && (
                                        <DayStatus $color={getStatusColor(status)}>
                                            {status === 'present' ? 'P' : status === 'absent' ? 'A' : 'L'}
                                        </DayStatus>
                                    )}
                                </CalendarDay>
                            );
                        })}
                    </CalendarGrid>
                </CalendarContainer>

                <AttendanceLegend>
                    <LegendItem>
                        <LegendColor $color={theme.colors.success} />
                        Present ({getStatusCount('present')})
                    </LegendItem>
                    <LegendItem>
                        <LegendColor $color={theme.colors.error} />
                        Absent ({getStatusCount('absent')})
                    </LegendItem>
                    <LegendItem>
                        <LegendColor $color={theme.colors.warning} />
                        Late ({getStatusCount('late')})
                    </LegendItem>
                </AttendanceLegend>

                {monthlyHistory && monthlyHistory.length > 0 && (
                    <MonthlyHistoryContainer>
                        <HistoryTitle>Monthly Attendance History</HistoryTitle>
                        <Table
                            dataSource={monthlyHistory}
                            columns={[
                                {
                                    title: 'Month & Year',
                                    dataIndex: 'monthYear',
                                    key: 'monthYear',
                                },
                                {
                                    title: 'Total Days',
                                    dataIndex: 'totalDays',
                                    key: 'totalDays',
                                    align: 'center',
                                },
                                {
                                    title: 'Present',
                                    dataIndex: 'present',
                                    key: 'present',
                                    align: 'center',
                                    render: (value) => (
                                        <Tag color="success">{value || 0}</Tag>
                                    ),
                                },
                                {
                                    title: 'Absent',
                                    dataIndex: 'absent',
                                    key: 'absent',
                                    align: 'center',
                                    render: (value) => (
                                        <Tag color="error">{value || 0}</Tag>
                                    ),
                                },
                                {
                                    title: 'Leave',
                                    dataIndex: 'leave',
                                    key: 'leave',
                                    align: 'center',
                                    render: (value) => (
                                        <Tag color="warning">{value || 0}</Tag>
                                    ),
                                },
                                {
                                    title: 'Calculated Salary',
                                    dataIndex: 'calculatedSalary',
                                    key: 'calculatedSalary',
                                    align: 'right',
                                    render: (value) => (
                                        <span style={{ color: theme.colors.text.primary }}>
                                            {`Rs. ${new Intl.NumberFormat('en-PK').format(value || 0)}`}
                                        </span>
                                    ),
                                },
                                {
                                    title: 'Payment Status',
                                    dataIndex: 'paymentStatus',
                                    key: 'paymentStatus',
                                    align: 'center',
                                    render: (status) => (
                                        <Tag color={status === 'Current' ? 'blue' : status === 'Paid' ? 'success' : 'default'}>
                                            {status}
                                        </Tag>
                                    ),
                                },
                                {
                                    title: 'Actions',
                                    key: 'actions',
                                    align: 'center',
                                    render: () => (
                                        <Space>
                                            <Button type="link" size="small">
                                                View
                                            </Button>
                                        </Space>
                                    ),
                                },
                            ]}
                            rowKey="id"
                            pagination={false}
                            size="small"
                            scrollable={true}
                        />
                    </MonthlyHistoryContainer>
                )}

                <ModalActions>
                    <Button type="default" onClick={onCancel} size="large">
                        Cancel
                    </Button>
                    <Button 
                        type="primary" 
                        onClick={handleSave} 
                        size="large"
                        loading={loading}
                    >
                        Save Changes
                    </Button>
                </ModalActions>
            </MarkAttendanceModalContainer>
        </Modal>
    );
};

export default MarkAttendanceModal;

