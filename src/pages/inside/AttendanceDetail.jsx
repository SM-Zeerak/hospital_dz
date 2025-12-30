// Attendance detail page with tabs for calendar and monthly history

import { useState, useMemo, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Tabs, Tag, Avatar, Space, Button as AntdButton } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { StaffContainer, StaffHeader, ActionBar } from './style';
import { theme, responsive } from '@theme/theme';
import Container from '@components/ui/Container';
import Button from '@components/ui/Button';
import TableContainer from '@components/ui/TableContainer';
import Table from '@components/ui/Table';
import { fetchStaffAttendance, updateAttendance, fetchMonthlyAttendanceHistory } from '@services/attendance.service';
import { useNotification } from '@context/NotificationProvider';
import { useMessage } from '@context/MessageProvider';
import styled from 'styled-components';

const defaultTheme = theme;

const DetailContainer = styled(Container)`
    background: ${defaultTheme.colors.background.default};
    border-radius: ${defaultTheme.borderRadius.lg};
    border: 1px solid ${defaultTheme.colors.border};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04);
    padding: ${defaultTheme.spacing.lg};
    margin-top: ${defaultTheme.spacing.lg};
`;

const StaffInfoSection = styled.div`
    display: flex;
    align-items: center;
    gap: ${defaultTheme.spacing.md};
    padding-bottom: ${defaultTheme.spacing.md};
    border-bottom: 1px solid ${defaultTheme.colors.border};
    margin-bottom: ${defaultTheme.spacing.lg};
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
    gap: ${defaultTheme.spacing.xs};
    margin-bottom: ${defaultTheme.spacing.lg};
    max-width: 100%;
    
    @media (max-width: ${defaultTheme.breakpoints.sm}) {
        gap: ${defaultTheme.spacing.xs};
    }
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
    max-width: 50px;
    max-height: 50px;
    border: 1px solid ${({ $status, $isToday, theme: t = defaultTheme }) => 
        $isToday ? t.colors.primary : t.colors.border};
    border-radius: ${defaultTheme.borderRadius.sm};
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: ${responsive.fontSize.small.default};
    padding: ${defaultTheme.spacing.xs};
    cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
    background-color: ${({ $status, theme: t = defaultTheme }) => {
        switch ($status) {
            case 'present': return t.colors.success + '33';
            case 'absent': return t.colors.error + '33';
            case 'late': return t.colors.warning + '33';
            case 'leave': return t.colors.info + '33';
            default: return 'transparent';
        }
    }};
    color: ${({ $status, theme: t = defaultTheme }) => {
        switch ($status) {
            case 'present': return t.colors.success;
            case 'absent': return t.colors.error;
            case 'late': return t.colors.warning;
            case 'leave': return t.colors.info;
            default: return t.colors.text.primary;
        }
    }};
    font-weight: ${({ $isToday }) => ($isToday ? '700' : 'normal')};
    opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
    transition: all 0.2s ease;

    &:hover {
        transform: ${({ $disabled }) => ($disabled ? 'none' : 'scale(1.05)')};
        box-shadow: ${({ $disabled }) => ($disabled ? 'none' : '0 2px 8px rgba(0,0,0,0.1)')};
    }
`;

const DayNumber = styled.div`
    font-size: ${responsive.fontSize.small.default};
    font-weight: 500;
    line-height: 1.2;
`;

const StatusIndicator = styled.div`
    font-size: 10px;
    font-weight: 600;
    margin-top: 2px;
    line-height: 1;
`;

const AttendanceLegend = styled.div`
    display: flex;
    gap: ${defaultTheme.spacing.lg};
    padding-top: ${defaultTheme.spacing.md};
    border-top: 1px solid ${defaultTheme.colors.border};
    flex-wrap: wrap;
    margin-top: ${defaultTheme.spacing.lg};
`;

const LegendItem = styled.div`
    display: flex;
    align-items: center;
    gap: ${defaultTheme.spacing.xs};
    font-size: ${responsive.fontSize.small.default};
    color: ${defaultTheme.colors.text.secondary};
`;

const LegendColorBox = styled.div`
    width: 16px;
    height: 16px;
    border-radius: ${defaultTheme.borderRadius.sm};
    background-color: ${({ $color }) => $color};
`;

const HistoryTableContainer = styled.div`
    margin-top: ${defaultTheme.spacing.md};
    width: 100%;
    overflow-x: auto;

    .ant-table {
        margin-top: 0;
    }
    
    .ant-table-thead > tr > th {
        padding: ${defaultTheme.spacing.sm} ${defaultTheme.spacing.sm};
        font-size: ${responsive.fontSize.small.default};
    }
    
    .ant-table-tbody > tr > td {
        padding: ${defaultTheme.spacing.sm} ${defaultTheme.spacing.sm};
        font-size: ${responsive.fontSize.small.default};
    }
    
    @media (max-width: ${defaultTheme.breakpoints.sm}) {
        .ant-table-thead > tr > th,
        .ant-table-tbody > tr > td {
            padding: ${defaultTheme.spacing.xs} ${defaultTheme.spacing.xs};
            font-size: 12px;
        }
    }
`;

const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'leave'];

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const AttendanceDetail = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const staff = location.state?.staff;
    const [activeTab, setActiveTab] = useState('calendar');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [attendance, setAttendance] = useState({});
    const queryClient = useQueryClient();
    const { showMessage } = useMessage();
    const { showNotification } = useNotification();

    const year = selectedDate?.year() || dayjs().year();
    const month = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: staffAttendanceData } = useQuery({
        queryKey: ['staffAttendance', id, year, month],
        queryFn: () => fetchStaffAttendance(id, year, month),
        enabled: !!id,
    });

    const { data: monthlyHistory = [] } = useQuery({
        queryKey: ['monthlyAttendanceHistory', id],
        queryFn: () => fetchMonthlyAttendanceHistory(id),
        enabled: !!id,
    });

    const updateAttendanceMutation = useMutation({
        mutationFn: ({ staffId, attendanceData }) => updateAttendance(staffId, year, month, attendanceData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['staffAttendance', id, year, month] });
            queryClient.invalidateQueries({ queryKey: ['monthlyAttendanceHistory', id] });
            queryClient.invalidateQueries({ queryKey: ['attendance', year, month] });
            showNotification('success', 'Attendance Updated', 'Attendance has been successfully updated.');
        },
        onError: () => {
            showMessage('error', 'Failed to update attendance. Please try again.');
        },
    });

    useEffect(() => {
        if (staffAttendanceData?.attendanceRecords) {
            setAttendance(staffAttendanceData.attendanceRecords);
        }
    }, [staffAttendanceData]);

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
        if (id) {
            updateAttendanceMutation.mutate({
                staffId: id,
                attendanceData: attendance,
            });
        }
    };

    const calendarDays = useMemo(() => {
        if (!year || !month) return [];
        const startDate = dayjs(`${year}-${month.toString().padStart(2, '0')}-01`);
        if (!startDate.isValid()) return [];

        const daysInMonth = startDate.daysInMonth();
        const firstDayOfWeek = startDate.day();
        
        const days = [];
        
        for (let i = 0; i < firstDayOfWeek; i++) {
            days.push(null);
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            days.push(day); // Push day number, not dayjs object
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
            case 'leave':
                return theme.colors.info;
            default:
                return 'transparent';
        }
    };

    const getStatusCount = (status) => {
        return Object.values(attendance).filter(s => s === status).length;
    };

    const monthlyHistoryColumns = [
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
            render: (value) => formatPKR(value),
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
                <AntdButton type="link" size="small">
                    View
                </AntdButton>
            ),
        },
    ];

    if (!staff) {
        return (
            <StaffContainer>
                <div style={{ padding: theme.spacing.xl, textAlign: 'center' }}>
                    Staff member not found
                </div>
                <Button onClick={() => navigate('/attendance')}>Back to Attendance</Button>
            </StaffContainer>
        );
    }

    const tabItems = [
        {
            key: 'calendar',
            label: 'Mark Attendance',
            children: (
                <DetailContainer>
                    <CalendarContainer>
                        <CalendarGrid>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <CalendarDayHeader key={day}>{day}</CalendarDayHeader>
                            ))}
                            {calendarDays.map((day, index) => {
                                const date = day ? dayjs(`${year}-${month.toString().padStart(2, '0')}-${String(day).padStart(2, '0')}`) : null;
                                const dateStr = date ? date.format('YYYY-MM-DD') : null;
                                const status = dateStr ? attendance[dateStr] : null;
                                const isToday = date ? date.isSame(dayjs(), 'day') : false;
                                const isDisabled = date ? date.isAfter(dayjs(), 'day') : false;

                                return (
                                    <CalendarDay 
                                        key={index} 
                                        $status={status} 
                                        $isToday={isToday} 
                                        $disabled={isDisabled}
                                        onClick={() => !isDisabled && date && handleDateClick(date)}
                                    >
                                        {day ? (
                                            <>
                                                <DayNumber>{day}</DayNumber>
                                                {status && <StatusIndicator>{status.charAt(0).toUpperCase()}</StatusIndicator>}
                                            </>
                                        ) : null}
                                    </CalendarDay>
                                );
                            })}
                        </CalendarGrid>
                    </CalendarContainer>

                    <AttendanceLegend>
                        <LegendItem>
                            <LegendColorBox $color={getStatusColor('present')} />
                            Present ({getStatusCount('present')})
                        </LegendItem>
                        <LegendItem>
                            <LegendColorBox $color={getStatusColor('absent')} />
                            Absent ({getStatusCount('absent')})
                        </LegendItem>
                        <LegendItem>
                            <LegendColorBox $color={getStatusColor('late')} />
                            Late ({getStatusCount('late')})
                        </LegendItem>
                        <LegendItem>
                            <LegendColorBox $color={getStatusColor('leave')} />
                            Leave ({getStatusCount('leave')})
                        </LegendItem>
                    </AttendanceLegend>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
                        <Button type="default" onClick={() => navigate('/attendance')} size="large">
                            Cancel
                        </Button>
                        <Button 
                            type="primary" 
                            onClick={handleSave} 
                            size="large"
                            loading={updateAttendanceMutation.isPending}
                        >
                            Save Changes
                        </Button>
                    </div>
                </DetailContainer>
            ),
        },
        {
            key: 'history',
            label: 'Monthly History',
            children: (
                <HistoryTableContainer>
                    <TableContainer
                        title="Monthly Attendance History"
                        showSearch={false}
                        dataSource={monthlyHistory}
                        columns={monthlyHistoryColumns}
                        rowKey="id"
                        pagination={false}
                    />
                </HistoryTableContainer>
            ),
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Button
                        icon={<HiArrowLeft />}
                        onClick={() => navigate('/attendance')}
                        size="large"
                    >
                        Back to Attendance
                    </Button>
                </ActionBar>
            </StaffHeader>

            <DetailContainer>
                <StaffInfoSection>
                    <StaffAvatar>
                        {staff.name ? staff.name.charAt(0).toUpperCase() : 'S'}
                    </StaffAvatar>
                    <StaffInfo>
                        <StaffName>{staff.name || 'N/A'}</StaffName>
                        <StaffId>{staff.staffIdCode || 'N/A'} • {staff.cnic || 'N/A'}</StaffId>
                    </StaffInfo>
                </StaffInfoSection>

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={tabItems}
                    size="large"
                />
            </DetailContainer>
        </StaffContainer>
    );
};

export default AttendanceDetail;

