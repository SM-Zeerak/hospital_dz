// Patient management page with patient admission form modal

import { useState, useMemo } from 'react';
import { Form, Modal, Input as AntdInput, Tag } from 'antd';
import { HiPlus } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { fetchDoctors } from '@services/doctors.service';
import { fetchPatients, createAdmission } from '@services/patients.service';
import { fetchRooms } from '@services/rooms.service';
import { ROOM_TYPES } from './RoomManagement';

const admissionSchema = z.object({
    patientName: z.string().min(1, 'Patient name is required'),
    patientAge: z.string().min(1, 'Age is required'),
    patientGender: z.string().min(1, 'Gender is required'),
    patientPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
    patientAddress: z.string().min(1, 'Address is required'),
    roomId: z.string().min(1, 'Room selection is required'),
    admissionDate: z.string().min(1, 'Admission date is required'),
    admissionTime: z.string().min(1, 'Admission time is required'),
    admissionReason: z.string().min(1, 'Admission reason is required'),
    referredBy: z.string().min(1, 'Referred by doctor is required'),
    advanceAmount: z.string().optional(),
    insuranceProvider: z.string().optional(),
});

export const GENDER_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

const PatientManagement = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: patientsData = [], isLoading } = useQuery({
        queryKey: ['patients'],
        queryFn: fetchPatients,
    });

    const { data: doctorsData = [], isLoading: isLoadingDoctors } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    const { data: roomsData = [] } = useQuery({
        queryKey: ['rooms'],
        queryFn: fetchRooms,
    });

    // Calculate statistics for analytics cards
    const roomStats = useMemo(() => {
        const total = patientsData.length;
        const occupied = patientsData.filter((patient) => patient.status === 'occupied').length;
        const available = patientsData.filter((patient) => patient.status === 'available').length;
        const byType = patientsData.reduce((acc, patient) => {
            acc[patient.roomType] = (acc[patient.roomType] || 0) + 1;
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
            occupied,
            available,
            byType,
            chartData: sampleChartData,
        };
    }, [patientsData]);

    // Get available rooms from Room Management
    const availableRoomOptions = useMemo(() => {
        return roomsData
            .filter((room) => room.status === 'available' && room.bedStatus === 'available')
            .map((room) => ({
                value: room.id,
                label: `${room.roomNumber} (Floor ${room.floor}, ${ROOM_TYPES.find((r) => r.value === room.type)?.label || room.type}) - Rs. ${room.bedCharges}/day`,
                room: room,
            }));
    }, [roomsData]);

    // Format doctors for dropdown
    const doctorOptions = useMemo(() => {
        return doctorsData.map((doctor) => ({
            value: doctor.id,
            label: `${doctor.firstName} ${doctor.lastName}${doctor.specialization ? ` - ${doctor.specialization}` : ''}`,
        }));
    }, [doctorsData]);

    const createMutation = useMutation({
        mutationFn: createAdmission,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patients'] });
            setIsModalOpen(false);
            form.resetFields();
        },
    });

    const handleSubmit = async (values) => {
        try {
            // Get selected room details
            const selectedRoom = roomsData.find((room) => room.id === values.roomId);
            
            // Format date and time if they are dayjs objects
            const formattedValues = {
                ...values,
                admissionDate: values.admissionDate?.format ? values.admissionDate.format('YYYY-MM-DD') : values.admissionDate,
                admissionTime: values.admissionTime?.format ? values.admissionTime.format('HH:mm') : values.admissionTime,
                roomNumber: selectedRoom?.roomNumber || '',
                roomType: selectedRoom?.type || '',
                floor: selectedRoom?.floor || '',
                charges: selectedRoom?.bedCharges || 0,
            };
            const validated = admissionSchema.parse(formattedValues);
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
        navigate(`/patients/${record.id}`, { state: { room: record } });
    };

    const columns = [
        {
            title: 'Patient Name',
            dataIndex: 'patientName',
            key: 'patientName',
        },
        {
            title: 'Room Number',
            dataIndex: 'roomNumber',
            key: 'roomNumber',
        },
        {
            title: 'Floor',
            dataIndex: 'floor',
            key: 'floor',
            render: (floor) => floor || 'N/A',
            responsive: ['md'],
        },
        {
            title: 'Room Type',
            dataIndex: 'roomType',
            key: 'roomType',
            render: (type) => ROOM_TYPES.find((r) => r.value === type)?.label || type,
            responsive: ['md'],
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const color = status === 'occupied' ? 'red' : 'green';
                const text = status === 'occupied' ? 'Occupied' : 'Available';
                return <Tag color={color}>{text}</Tag>;
            },
        },
        {
            title: 'Charges/Day',
            dataIndex: 'charges',
            key: 'charges',
            render: (charges) => charges ? `Rs. ${charges}` : 'N/A',
            responsive: ['lg'],
        },
        {
            title: 'Admission Date',
            dataIndex: 'admissionDate',
            key: 'admissionDate',
            render: (date) => date || 'N/A',
            responsive: ['lg'],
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
                        Admit Patient
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Rooms"
                        value={roomStats.total.toString()}
                        change={{
                            value: '+2.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="🏥"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Occupied"
                        value={roomStats.occupied.toString()}
                        change={{
                            value: '+5.1%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="🛏️"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Available"
                        value={roomStats.available.toString()}
                        change={{
                            value: '-2.3%',
                            isPositive: false,
                            text: 'vs last month'
                        }}
                        icon="✅"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Occupancy Rate"
                        value={`${Math.round((roomStats.occupied / roomStats.total) * 100)}%`}
                        change={{
                            value: '+3.8%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="📊"
                        chartData={roomStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Patient Management"
                    showSearch={true}
                    searchPlaceholder="Search patients by name, room number, type..."
                    dataSource={patientsData}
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

            <Modal
                title="Patient Admission"
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={900}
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
                                name="patientName"
                                label="Patient Name"
                                rules={[{ required: true, message: 'Please input patient name!' }]}
                            >
                                <Input size="large" placeholder="Enter patient name" />
                            </Form.Item>

                            <Form.Item
                                name="patientAge"
                                label="Age"
                                rules={[{ required: true, message: 'Please input age!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter age" />
                            </Form.Item>

                            <Form.Item
                                name="patientGender"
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
                                name="patientPhone"
                                label="Phone Number"
                                rules={[{ required: true, message: 'Please input phone number!' }]}
                            >
                                <Input size="large" placeholder="Enter phone number" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="patientAddress"
                                    label="Address"
                                    rules={[{ required: true, message: 'Please input address!' }]}
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="Enter address" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Admission Details</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="roomId"
                                    label="Select Room (From Room Management)"
                                    rules={[{ required: true, message: 'Please select a room!' }]}
                                >
                                    <Select
                                        size="large"
                                        placeholder="Select room from available rooms"
                                        options={availableRoomOptions}
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                        }
                                    />
                                </Form.Item>
                            </FormFullWidthField>

                            <Form.Item
                                name="admissionDate"
                                label="Admission Date"
                                rules={[{ required: true, message: 'Please select admission date!' }]}
                            >
                                <DatePicker $width="100%" size="large" placeholder="Select admission date" />
                            </Form.Item>

                            <Form.Item
                                name="admissionTime"
                                label="Admission Time"
                                rules={[{ required: true, message: 'Please select admission time!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    picker="time"
                                    format="HH:mm"
                                    placeholder="Select admission time"
                                    showNow={false}
                                />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="admissionReason"
                                    label="Admission Reason"
                                    rules={[{ required: true, message: 'Please input admission reason!' }]}
                                >
                                    <Input size="large" placeholder="Enter admission reason (e.g., URS, Surgery, etc.)" />
                                </Form.Item>
                            </FormFullWidthField>

                            <Form.Item
                                name="referredBy"
                                label="Referred By Doctor"
                                rules={[{ required: true, message: 'Please select referring doctor!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select doctor"
                                    options={doctorOptions}
                                    loading={isLoadingDoctors}
                                    showSearch
                                    filterOption={(input, option) =>
                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                name="advanceAmount"
                                label="Advance Amount"
                                tooltip="Optional field"
                            >
                                <Input size="large" type="number" placeholder="Enter advance amount" />
                            </Form.Item>

                            <Form.Item
                                name="insuranceProvider"
                                label="Insurance Provider"
                                tooltip="Optional field"
                            >
                                <Input size="large" placeholder="Enter insurance provider" />
                            </Form.Item>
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
                                    Admit Patient
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default PatientManagement;

