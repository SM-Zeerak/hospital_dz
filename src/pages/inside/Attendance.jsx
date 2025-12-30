// Attendance management page with calendar-based marking and salary tracking
import { useState } from 'react';
import { Space, Tag, Avatar, Modal, Form } from 'antd';
import { HiOutlineRefresh, HiOutlineCog, HiOutlineUsers, HiOutlineCalendar, HiOutlineClock, HiOutlineChartBar, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import DatePicker from '@components/ui/DatePicker';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import FormWrapper from '@components/ui/FormWrapper';
import {
    AttendanceContainer,
    AttendanceHeader,
    AttendanceTitle,
    AttendanceHeaderActions,
    AttendanceActionButtons,
    KPICardsGrid,
    SalaryButton,
    FormSectionTitle,
    FormFieldsGrid,
    FormActionsContainer,
    FormActionsSpace
} from './style';
import { theme } from '@theme/theme';
import { fetchAttendance, fetchAttendanceStats } from '@services/attendance.service';
import { useMessage } from '@context/MessageProvider';

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const Attendance = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [activeSalaryView, setActiveSalaryView] = useState('distribution');
    const [isSalaryCycleModalOpen, setIsSalaryCycleModalOpen] = useState(false);
    const [salaryCycleStartDate, setSalaryCycleStartDate] = useState(dayjs().startOf('month'));
    const queryClient = useQueryClient();
    const { showMessage } = useMessage();

    const year = selectedDate?.year() || dayjs().year();
    const month = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: attendanceData = [], isLoading } = useQuery({
        queryKey: ['attendance', year, month],
        queryFn: () => fetchAttendance(year, month),
    });

    const { data: statsData, isLoading: isLoadingStats } = useQuery({
        queryKey: ['attendanceStats', year, month],
        queryFn: () => fetchAttendanceStats(year, month),
    });

    const handleRefresh = () => {
        queryClient.invalidateQueries({ queryKey: ['attendance', year, month] });
        queryClient.invalidateQueries({ queryKey: ['attendanceStats', year, month] });
        showMessage('success', 'Data refreshed successfully.');
    };

    const handleMarkAttendance = (staff) => {
        navigate(`/attendance/${staff.id}`, { state: { staff } });
    };

    const handleSalaryCycleSubmit = (values) => {
        setSalaryCycleStartDate(values.startDate || dayjs().startOf('month'));
        setIsSalaryCycleModalOpen(false);
        form.resetFields();
        showMessage('success', 'Salary cycle date updated successfully.');
    };

    const handleSalaryCycleCancel = () => {
        setIsSalaryCycleModalOpen(false);
        form.resetFields();
    };

    const handleSalaryCycleClick = () => {
        form.setFieldsValue({
            startDate: salaryCycleStartDate,
        });
        setIsSalaryCycleModalOpen(true);
    };

    const columns = [
        {
            title: 'STAFF INFO',
            key: 'staffInfo',
            render: (_, record) => (
                <Space>
                    <Avatar>{record.name ? record.name.charAt(0).toUpperCase() : 'S'}</Avatar>
                    <div>
                        <div style={{ fontWeight: 600, color: '#111827' }}>
                            {record.name || 'N/A'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6B7280' }}>
                            {record.staffIdCode || 'N/A'} • {record.cnic || 'N/A'}
                        </div>
                    </div>
                </Space>
            ),
        },
        {
            title: 'TOTAL DAYS',
            key: 'totalDays',
            align: 'center',
            width: 100,
            render: (_, record) => (
                <Tag color="default" style={{ borderRadius: '50%', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {record.totalDays || 0}
                </Tag>
            ),
        },
        {
            title: 'PRESENT',
            key: 'present',
            align: 'center',
            width: 100,
            render: (_, record) => (
                <Tag color="success" style={{ borderRadius: '50%', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {record.present || 0}
                </Tag>
            ),
        },
        {
            title: 'ABSENT',
            key: 'absent',
            align: 'center',
            width: 100,
            render: (_, record) => (
                <Tag color="error" style={{ borderRadius: '50%', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {record.absent || 0}
                </Tag>
            ),
        },
        {
            title: 'LEAVE',
            key: 'leave',
            align: 'center',
            width: 100,
            render: (_, record) => (
                <Tag color="warning" style={{ borderRadius: '50%', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {record.leave || 0}
                </Tag>
            ),
        },
        {
            title: 'MONTHLY SALARY',
            key: 'monthlySalary',
            align: 'right',
            width: 140,
            responsive: ['lg'],
            render: (_, record) => (
                <span style={{ color: '#111827', whiteSpace: 'nowrap' }}>
                    {formatPKR(record.monthlySalary || 0)}
                </span>
            ),
        },
        {
            title: 'TOTAL DUE',
            key: 'salaryTillToday',
            align: 'right',
            width: 140,
            render: (_, record) => (
                <span style={{ color: '#4F46E5', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.salaryTillToday || 0)}
                </span>
            ),
        },
        {
            title: 'BALANCE',
            key: 'balance',
            align: 'right',
            width: 120,
            render: (_, record) => (
                <span style={{ color: '#EF4444', whiteSpace: 'nowrap' }}>
                    {formatPKR(record.balance || 0)}
                </span>
            ),
        },
    ];

    return (
        <AttendanceContainer>
            <AttendanceHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <AttendanceTitle style={{ fontFamily: "'Montserrat Alternates', sans-serif" }}>Attendance & Payroll</AttendanceTitle>
                        <p style={{ color: '#6B7280', margin: 0 }}>Track staff presence and salary distributions</p>
                    </div>
                    <AttendanceHeaderActions>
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
                    </AttendanceHeaderActions>
                </div>
            </AttendanceHeader>

            <Container $marginTop={0}>
                <div style={{ marginBottom: '24px' }}>
                    <AttendanceActionButtons>
                        <SalaryButton
                            $active={activeSalaryView === 'distribution'}
                            onClick={() => setActiveSalaryView('distribution')}
                            size="large"
                        >
                            Salary Distribution
                        </SalaryButton>
                        <SalaryButton
                            $active={activeSalaryView === 'summary'}
                            onClick={() => setActiveSalaryView('summary')}
                            size="large"
                        >
                            Salary Summary
                        </SalaryButton>
                        <SalaryButton
                            $active={activeSalaryView === 'cycle'}
                            onClick={() => setActiveSalaryView('cycle')}
                            icon={<HiOutlineCog />}
                            size="large"
                        >
                            Cycle Settings
                        </SalaryButton>
                    </AttendanceActionButtons>
                </div>

                <KPICardsGrid $columns={3}>
                    <AnalyticsCard
                        title="Active Staff"
                        value={(statsData?.totalStaff || 0).toString()}
                        change={{
                            value: '1.2%',
                            isPositive: true,
                            text: 'retention rate'
                        }}
                        icon={<HiOutlineUsers />}
                        iconBgColor="#EFF6FF"
                        iconColor="#3B82F6"
                    />
                    <AnalyticsCard
                        title="Avg Attendance"
                        value={`${(statsData?.averageAttendance || 0).toFixed(1)}%`}
                        change={{
                            value: '0.5%',
                            isPositive: true,
                            text: 'consistency'
                        }}
                        icon={<HiOutlineChartBar />}
                        iconBgColor="#ECFDF5"
                        iconColor="#10B981"
                    />
                    <AnalyticsCard
                        title="Days Elapsed"
                        value={(statsData?.daysElapsed || 0).toString()}
                        icon={<HiOutlineClock />}
                        iconBgColor="#F5F3FF"
                        iconColor="#8B5CF6"
                        statusLabel={`${(statsData?.totalDays || 0) - (statsData?.daysElapsed || 0)} Remaining`}
                    />
                    <AnalyticsCard
                        title="Present Today"
                        value={(statsData?.presentToday || 0).toString()}
                        icon={<HiOutlineCheckCircle />}
                        iconBgColor="#F0FDF4"
                        iconColor="#22C55E"
                    />
                    <AnalyticsCard
                        title="Absent Today"
                        value={(statsData?.absentToday || 0).toString()}
                        icon={<HiOutlineXCircle />}
                        iconBgColor="#FEF2F2"
                        iconColor="#EF4444"
                        statusLabel="Critical"
                        statusType="error"
                    />
                    <AnalyticsCard
                        title="Month Cycle"
                        value={(statsData?.totalDays || 0).toString()}
                        icon={<HiOutlineCalendar />}
                        iconBgColor="#FFFBEB"
                        iconColor="#F59E0B"
                    />
                </KPICardsGrid>
            </Container>

            {activeSalaryView === 'distribution' && (
                <Container $marginTop={24}>
                    <TableContainer
                        title="Attendance Matrix"
                        showSearch={true}
                        searchPlaceholder="Search by name, staff ID, or CNIC..."
                        dataSource={attendanceData}
                        columns={columns}
                        rowKey="id"
                        loading={isLoading}
                        onRow={(record) => ({
                            onClick: () => handleMarkAttendance(record),
                            style: { cursor: 'pointer' },
                        })}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                            showQuickJumper: false,
                            responsive: true,
                        }}
                    />
                </Container>
            )}

            {activeSalaryView === 'summary' && (
                <Container $marginTop={24}>
                    <TableContainer
                        title="Calculated Payroll"
                        showSearch={true}
                        searchPlaceholder="Search by name, staff ID..."
                        dataSource={attendanceData.map((record) => ({
                            ...record,
                            perDaySalary: record.monthlySalary / (record.workingDaysPerMonth || 30),
                            calculatedSalary: record.present * (record.monthlySalary / (record.workingDaysPerMonth || 30)),
                        }))}
                        columns={[
                            {
                                title: 'STAFF INFO',
                                key: 'staffInfo',
                                render: (_, record) => (
                                    <Space>
                                        <Avatar>{record.name ? record.name.charAt(0).toUpperCase() : 'S'}</Avatar>
                                        <div>
                                            <div style={{ fontWeight: 600, color: '#111827' }}>
                                                {record.name || 'N/A'}
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#6B7280' }}>
                                                {record.staffIdCode || 'N/A'}
                                            </div>
                                        </div>
                                    </Space>
                                ),
                            },
                            {
                                title: 'MONTHLY SALARY',
                                key: 'monthlySalary',
                                align: 'right',
                                render: (_, record) => formatPKR(record.monthlySalary || 0),
                            },
                            {
                                title: 'RESENT DAYS',
                                key: 'present',
                                align: 'center',
                                render: (_, record) => (
                                    <Tag color="success">{record.present || 0}</Tag>
                                ),
                            },
                            {
                                title: 'PAYOUT AMOUNT',
                                key: 'calculatedSalary',
                                align: 'right',
                                render: (_, record) => (
                                    <span style={{ color: '#4F46E5', fontWeight: 600 }}>
                                        {formatPKR(record.calculatedSalary || 0)}
                                    </span>
                                ),
                            },
                        ]}
                        rowKey="id"
                        loading={isLoading}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                            showQuickJumper: false,
                            responsive: true,
                        }}
                    />
                </Container>
            )}

            {activeSalaryView === 'cycle' && (
                <Container $marginTop={24}>
                    <div style={{ padding: '60px', textAlign: 'center', background: '#fff', borderRadius: '12px' }}>
                        <p style={{ fontSize: '18px', color: '#4B5563', marginBottom: '24px' }}>
                            Current Salary Cycle: <strong style={{ color: '#111827' }}>{salaryCycleStartDate.format('MMMM DD, YYYY')}</strong>
                        </p>
                        <Button
                            type="primary"
                            onClick={handleSalaryCycleClick}
                            size="large"
                        >
                            Configure Cycle Date
                        </Button>
                    </div>
                </Container>
            )}

            <Modal
                title="Salary Cycle Configuration"
                open={isSalaryCycleModalOpen}
                onCancel={handleSalaryCycleCancel}
                footer={null}
                width={500}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSalaryCycleSubmit}
                        autoComplete="off"
                    >
                        <FormSectionTitle>Cycle Settings</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="startDate"
                                label="Cycle Start Date"
                                rules={[{ required: true, message: 'Please select cycle start date!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select start date"
                                    format="MMMM DD, YYYY"
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button type="default" onClick={handleSalaryCycleCancel} size="large">
                                    Close
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Update Cycle
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </AttendanceContainer >
    );
};

export default Attendance;
