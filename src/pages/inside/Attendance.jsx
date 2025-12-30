// Attendance management page with calendar-based marking and salary tracking

import { useState } from 'react';
import { Space, Tag, Avatar, Modal, Form } from 'antd';
import { HiOutlineRefresh, HiOutlineCog } from 'react-icons/hi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import DatePicker from '@components/ui/DatePicker';
import Input from '@components/ui/Input';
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
                        <div style={{ fontWeight: 600, color: theme.colors.text.primary }}>
                            {record.name || 'N/A'}
                        </div>
                        <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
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
                <span style={{ color: theme.colors.text.primary, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.monthlySalary || 0)}
                </span>
            ),
        },
        {
            title: 'SALARY TILL TODAY',
            key: 'salaryTillToday',
            align: 'right',
            width: 140,
            render: (_, record) => (
                <span style={{ color: theme.colors.primary, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.salaryTillToday || 0)}
                </span>
            ),
        },
        {
            title: 'ADVANCE SALARY',
            key: 'advanceSalary',
            align: 'right',
            width: 130,
            responsive: ['lg'],
            render: (_, record) => (
                <span style={{ color: theme.colors.text.primary, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.advanceSalary || 0)}
                </span>
            ),
        },
        {
            title: 'BALANCE',
            key: 'balance',
            align: 'right',
            width: 120,
            render: (_, record) => (
                <span style={{ color: theme.colors.error, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.balance || 0)}
                </span>
            ),
        },
    ];

    return (
        <AttendanceContainer>
            <AttendanceHeader>
                <AttendanceTitle>Staff Attendance</AttendanceTitle>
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
                    <AttendanceActionButtons>
                        <SalaryButton
                            $active={activeSalaryView === 'cycle'}
                            onClick={() => setActiveSalaryView('cycle')}
                            icon={<HiOutlineCog />}
                            size="large"
                        >
                            Salary Cycle
                        </SalaryButton>
                        <SalaryButton
                            $active={activeSalaryView === 'summary'}
                            onClick={() => setActiveSalaryView('summary')}
                            size="large"
                        >
                            Salary Summary
                        </SalaryButton>
                        <SalaryButton
                            $active={activeSalaryView === 'distribution'}
                            onClick={() => setActiveSalaryView('distribution')}
                            size="large"
                        >
                            Salary Distribution
                        </SalaryButton>
                    </AttendanceActionButtons>
                </AttendanceHeaderActions>
            </AttendanceHeader>

            <Container $marginTop={24}>
                <KPICardsGrid $columns={6}>
                    <AnalyticsCard
                        title="Total Staff"
                        value={(statsData?.totalStaff || 0).toString()}
                        icon="👥"
                    />
                    <AnalyticsCard
                        title="Total Days in Month"
                        value={(statsData?.totalDays || 0).toString()}
                        icon="📅"
                    />
                    <AnalyticsCard
                        title="Days Elapsed"
                        value={(statsData?.daysElapsed || 0).toString()}
                        icon="⏱️"
                    />
                    <AnalyticsCard
                        title="Average Attendance"
                        value={`${(statsData?.averageAttendance || 0).toFixed(1)}%`}
                        icon="📊"
                    />
                    <AnalyticsCard
                        title="Present Today"
                        value={(statsData?.presentToday || 0).toString()}
                        icon="✅"
                    />
                    <AnalyticsCard
                        title="Absent Today"
                        value={(statsData?.absentToday || 0).toString()}
                        icon="❌"
                    />
                </KPICardsGrid>
            </Container>

            {activeSalaryView === 'distribution' && (
                <Container $marginTop={24}>
                    <TableContainer
                        title="Staff Attendance"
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
            )
            }

            {
                activeSalaryView === 'summary' && (
                    <Container $marginTop={24}>
                        <TableContainer
                            title="Salary Summary"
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
                                                <div style={{ fontWeight: 600, color: theme.colors.text.primary }}>
                                                    {record.name || 'N/A'}
                                                </div>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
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
                                    title: 'PER DAY',
                                    key: 'perDaySalary',
                                    align: 'right',
                                    render: (_, record) => formatPKR(record.perDaySalary || 0),
                                },
                                {
                                    title: 'PRESENT DAYS',
                                    key: 'present',
                                    align: 'center',
                                    render: (_, record) => (
                                        <Tag color="success">{record.present || 0}</Tag>
                                    ),
                                },
                                {
                                    title: 'CALCULATED SALARY',
                                    key: 'calculatedSalary',
                                    align: 'right',
                                    render: (_, record) => (
                                        <span style={{ color: theme.colors.primary, fontWeight: 600 }}>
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
                )
            }

            {
                activeSalaryView === 'cycle' && (
                    <Container $marginTop={24}>
                        <div style={{ padding: theme.spacing.xl, textAlign: 'center' }}>
                            <p style={{ fontSize: '16px', color: theme.colors.text.secondary }}>
                                Salary cycle starts from: <strong>{salaryCycleStartDate.format('MMMM DD, YYYY')}</strong>
                            </p>
                            <Button
                                type="primary"
                                onClick={handleSalaryCycleClick}
                                size="large"
                                style={{ marginTop: theme.spacing.md }}
                            >
                                Change Salary Cycle Date
                            </Button>
                        </div>
                    </Container>
                )
            }

            <Modal
                title="Set Salary Cycle"
                open={isSalaryCycleModalOpen}
                onCancel={handleSalaryCycleCancel}
                footer={null}
                width={500}
                destroyOnClose
                styles={{
                    body: {
                        padding: theme.spacing.lg,
                    },
                }}
            >
                <FormWrapper>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSalaryCycleSubmit}
                        autoComplete="off"
                    >
                        <FormSectionTitle>Salary Cycle Configuration</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="startDate"
                                label="Salary Cycle Start Date"
                                rules={[{ required: true, message: 'Please select salary cycle start date!' }]}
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
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Save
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
