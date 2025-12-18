// Patients management page with table showing patients and their appointment status

import { useState, useMemo } from 'react';
import { Form, Modal, Tag } from 'antd';
import { HiPlus } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import DatePicker from '@components/ui/DatePicker';
import FormWrapper from '@components/ui/FormWrapper';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import { StaffContainer, StaffHeader, ActionBar, FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, KPICardsGrid, FormActionsContainer, FormActionsSpace } from './style';
import { theme } from '@theme/theme';
import { fetchOPDPatients, createPatient } from '@services/opdPatients.service';
import { fetchAppointments } from '@services/appointments.service';
import Text from '@components/ui/Text';

const patientSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    gender: z.string().min(1, 'Gender is required'),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
    address: z.string().optional(),
    cnic: z.string().optional(),
});

export const GENDER_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

const Patients = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: patientsData = [], isLoading } = useQuery({
        queryKey: ['opdPatients'],
        queryFn: fetchOPDPatients,
    });

    const { data: appointmentsData = [] } = useQuery({
        queryKey: ['appointments'],
        queryFn: fetchAppointments,
    });

           // Combine patients with their appointment status
           const patientsWithAppointments = useMemo(() => {
               return patientsData.map((patient) => {
                   // Find appointments for this patient
                   const patientAppointments = appointmentsData.filter((apt) => {
                       const patientName = `${patient.firstName} ${patient.lastName}`;
                       return apt.patientName === patientName || 
                              (apt.patient && apt.patient.firstName === patient.firstName && apt.patient.lastName === patient.lastName) ||
                              apt.patientId === patient.id ||
                              apt.patient?.id === patient.id;
                   });
       
                   // Get latest appointment (prioritize scheduled/confirmed, then by date)
                   const latestAppointment = patientAppointments.length > 0 
                       ? patientAppointments.sort((a, b) => {
                           // Prioritize scheduled/confirmed appointments
                           const aPriority = (a.status === 'scheduled' || a.status === 'confirmed') ? 1 : 0;
                           const bPriority = (b.status === 'scheduled' || b.status === 'confirmed') ? 1 : 0;
                           if (aPriority !== bPriority) {
                               return bPriority - aPriority;
                           }
                           // Then sort by date
                           const dateA = new Date(a.preferredDate || a.appointmentDate || 0);
                           const dateB = new Date(b.preferredDate || b.appointmentDate || 0);
                           return dateB - dateA;
                       })[0]
                       : null;
       
                   const hasScheduledOrConfirmed = patientAppointments.some(
                       (apt) => apt.status === 'scheduled' || apt.status === 'confirmed'
                   );
       
                   return {
                       ...patient,
                       appointmentCount: patientAppointments.length,
                       latestAppointmentStatus: latestAppointment?.status || null,
                       latestAppointmentDate: latestAppointment?.preferredDate || latestAppointment?.appointmentDate || null,
                       latestAppointmentTime: latestAppointment?.appointmentTime || latestAppointment?.selectedTimeSlot || null,
                       hasScheduledOrConfirmed,
                   };
               });
           }, [patientsData, appointmentsData]);

    // Calculate statistics for analytics cards
    const patientStats = useMemo(() => {
        const total = patientsData.length;
        const withAppointments = patientsWithAppointments.filter((p) => p.appointmentCount > 0).length;
        const scheduledOrConfirmed = patientsWithAppointments.filter((p) => p.hasScheduledOrConfirmed).length;
        const byGender = patientsData.reduce((acc, patient) => {
            acc[patient.gender] = (acc[patient.gender] || 0) + 1;
            return acc;
        }, {});

        // Sample chart data for analytics cards
        const sampleChartData = [
            { grey: 60, red: 40 },
            { grey: 70, red: 30 },
            { grey: 50, red: 50 },
            { grey: 80, red: 20 },
            { grey: 65, red: 35 },
            { grey: 75, red: 25 },
        ];

        return {
            total,
            withAppointments,
            scheduledOrConfirmed,
            byGender,
            chartData: sampleChartData,
        };
    }, [patientsData, patientsWithAppointments]);

    const createMutation = useMutation({
        mutationFn: createPatient,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['opdPatients'] });
            setIsModalOpen(false);
            form.resetFields();
        },
    });

    const handleSubmit = async (values) => {
        try {
            // Format date if it's a dayjs object
            const formattedValues = {
                ...values,
                dateOfBirth: values.dateOfBirth?.format ? values.dateOfBirth.format('YYYY-MM-DD') : values.dateOfBirth,
            };
            const validated = patientSchema.parse(formattedValues);
            createMutation.mutate(validated);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const fieldErrors = {};
                error.errors.forEach((err) => {
                    fieldErrors[err.path[0]] = { errors: [{ message: err.message }] };
                });
                form.setFields(fieldErrors);
            }
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
    };

    const handleRowClick = (record) => {
        navigate(`/patients/${record.id}`, { state: { patient: record } });
    };

    const columns = [
        {
            title: 'Patient ID',
            dataIndex: 'patientId',
            key: 'patientId',
            render: (id) => (
                <Text $fontWeight="600" $color={theme.colors.primary}>{id}</Text>
            ),
        },
        {
            title: 'Name',
            key: 'name',
            render: (_, record) => `${record.firstName || ''} ${record.lastName || ''}`.trim() || 'N/A',
        },
        {
            title: 'Phone',
            dataIndex: 'phone',
            key: 'phone',
            responsive: ['md'],
        },
        {
            title: 'Gender',
            dataIndex: 'gender',
            key: 'gender',
            render: (gender) => GENDER_OPTIONS.find((g) => g.value === gender)?.label || gender,
            responsive: ['md'],
        },
        {
            title: 'Appointment Date',
            key: 'appointmentDate',
            render: (_, record) => {
                if (record.latestAppointmentDate) {
                    return (
                        <div>
                            <div style={{ fontWeight: 500, color: theme.colors.text.primary }}>
                                {dayjs(record.latestAppointmentDate).format('MMM DD, YYYY')}
                            </div>
                            {record.latestAppointmentTime && (
                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                                    {record.latestAppointmentTime.includes('AM') || record.latestAppointmentTime.includes('PM') 
                                        ? record.latestAppointmentTime
                                        : (() => {
                                            const [hours, minutes] = record.latestAppointmentTime.split(':');
                                            const hour = parseInt(hours);
                                            const ampm = hour >= 12 ? 'PM' : 'AM';
                                            const hour12 = hour % 12 || 12;
                                            return `${hour12}:${minutes} ${ampm}`;
                                        })()
                                    }
                                </div>
                            )}
                        </div>
                    );
                }
                return <span style={{ color: theme.colors.text.disabled }}>No appointment</span>;
            },
            responsive: ['md'],
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                if (!record.latestAppointmentStatus) {
                    return <Tag color="default">No Appointment</Tag>;
                }
                const status = record.latestAppointmentStatus.toLowerCase();
                const statusColors = {
                    scheduled: 'blue',
                    confirmed: 'green',
                    completed: 'default',
                    cancelled: 'red',
                    pending: 'orange',
                };
                const statusLabels = {
                    scheduled: 'Scheduled',
                    confirmed: 'Confirmed',
                    completed: 'Completed',
                    cancelled: 'Cancelled',
                    pending: 'Pending',
                };
                return (
                    <Tag color={statusColors[status] || 'default'}>
                        {statusLabels[status] || record.latestAppointmentStatus}
                    </Tag>
                );
            },
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Button
                        type="primary"
                        icon={<HiPlus />}
                        onClick={() => setIsModalOpen(true)}
                        size="large"
                    >
                        Add Patient
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Patients"
                        value={patientStats.total.toString()}
                        change={{
                            value: '+12.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👥"
                        chartData={patientStats.chartData}
                    />
                    <AnalyticsCard
                        title="With Appointments"
                        value={patientStats.withAppointments.toString()}
                        change={{
                            value: '+8.3%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="📅"
                        chartData={patientStats.chartData}
                    />
                    <AnalyticsCard
                        title="Scheduled/Confirmed"
                        value={patientStats.scheduledOrConfirmed.toString()}
                        change={{
                            value: '+5.2%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="✅"
                        chartData={patientStats.chartData}
                    />
                    <AnalyticsCard
                        title="Male Patients"
                        value={(patientStats.byGender.male || 0).toString()}
                        change={{
                            value: '+2.1%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👨"
                        chartData={patientStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Patients"
                    showSearch={true}
                    searchPlaceholder="Search patients by name, ID, phone..."
                    dataSource={patientsWithAppointments}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    onRow={(record) => ({
                        onClick: () => handleRowClick(record),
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

            {/* Add Patient Modal */}
            <Modal
                title="Add New Patient"
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={700}
                destroyOnClose
                styles={{
                    body: {
                        padding: theme.spacing.lg,
                        maxHeight: 'calc(100vh - 200px)',
                        overflowY: 'auto',
                    },
                }}
            >
                <FormWrapper>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                        autoComplete="off"
                        scrollToFirstError
                    >
                        <FormSectionTitle>Patient Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="firstName"
                                label="First Name"
                                rules={[{ required: true, message: 'Please input first name!' }]}
                            >
                                <Input size="large" placeholder="Enter first name" />
                            </Form.Item>

                            <Form.Item
                                name="lastName"
                                label="Last Name"
                                rules={[{ required: true, message: 'Please input last name!' }]}
                            >
                                <Input size="large" placeholder="Enter last name" />
                            </Form.Item>

                            <Form.Item
                                name="phone"
                                label="Phone Number"
                                rules={[{ required: true, message: 'Please input phone number!' }]}
                            >
                                <Input size="large" placeholder="Enter phone number" />
                            </Form.Item>

                            <Form.Item
                                name="gender"
                                label="Gender"
                                rules={[{ required: true, message: 'Please select gender!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select gender"
                                    options={GENDER_OPTIONS}
                                />
                            </Form.Item>

                            <Form.Item
                                name="dateOfBirth"
                                label="Date of Birth"
                                rules={[{ required: true, message: 'Please select date of birth!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date of birth"
                                    disabledDate={(current) => current && current > new Date()}
                                />
                            </Form.Item>

                            <Form.Item
                                name="email"
                                label="Email"
                                rules={[{ type: 'email', message: 'Invalid email address!' }]}
                            >
                                <Input size="large" placeholder="Enter email (optional)" />
                            </Form.Item>

                            <Form.Item
                                name="cnic"
                                label="CNIC"
                            >
                                <Input size="large" placeholder="Enter CNIC (optional)" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="address"
                                    label="Address"
                                >
                                    <Input size="large" placeholder="Enter address (optional)" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button type="default" onClick={handleCancel} size="large">
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={createMutation.isPending}
                                >
                                    Add Patient
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Patients;

