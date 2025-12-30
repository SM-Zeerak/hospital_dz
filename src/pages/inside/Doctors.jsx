// Doctors management page with table and create modal

import { useState, useMemo } from 'react';
import { Form, Modal, Input as AntdInput } from 'antd';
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

const doctorSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    department: z.string().min(1, 'Department is required'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    address: z.string().min(1, 'Address is required'),
    degree: z.string().min(1, 'Degree is required'),
    university: z.string().min(1, 'University is required'),
    graduationYear: z.string().min(1, 'Graduation year is required'),
    yearsOfExperience: z.string().min(1, 'Years of experience is required'),
    specialization: z.string().min(1, 'Specialization is required'),
    licenseNumber: z.string().min(1, 'License number is required'),
    previousHospital: z.string().optional(),
    monthlySalary: z.number().min(0, 'Monthly salary must be a positive number'),
    workingDaysPerMonth: z.number().min(1, 'Working days per month must be at least 1').max(31, 'Working days cannot exceed 31'),
});

export const DOCTOR_DEPARTMENTS = [
    { value: 'cardiology', label: 'Cardiology' },
    { value: 'neurology', label: 'Neurology' },
    { value: 'orthopedics', label: 'Orthopedics' },
    { value: 'pediatrics', label: 'Pediatrics' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'oncology', label: 'Oncology' },
    { value: 'dermatology', label: 'Dermatology' },
    { value: 'psychiatry', label: 'Psychiatry' },
    { value: 'other', label: 'Other' },
];

export const DOCTOR_DEGREES = [
    { value: 'mbbs', label: 'MBBS' },
    { value: 'md', label: 'MD' },
    { value: 'ms', label: 'MS' },
    { value: 'dm', label: 'DM' },
    { value: 'mch', label: 'MCh' },
    { value: 'phd', label: 'PhD' },
];


// Mock create - Replace with actual API call
const createDoctor = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: Date.now().toString(), ...data });
        }, 1000);
    });
};

const Doctors = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: doctorsData = [], isLoading } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    // Calculate statistics for analytics cards
    const doctorsStats = useMemo(() => {
        const total = doctorsData.length;
        const byDepartment = doctorsData.reduce((acc, doctor) => {
            acc[doctor.department] = (acc[doctor.department] || 0) + 1;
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
            byDepartment,
            chartData: sampleChartData,
        };
    }, [doctorsData]);

    const createMutation = useMutation({
        mutationFn: createDoctor,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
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
                monthlySalary: values.monthlySalary ? parseFloat(values.monthlySalary) : 0,
                workingDaysPerMonth: values.workingDaysPerMonth ? parseInt(values.workingDaysPerMonth) : 30,
            };
            const validated = doctorSchema.parse(formattedValues);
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
        navigate(`/doctors/${record.id}`, { state: { doctor: record } });
    };

    const columns = [
        {
            title: 'Name',
            key: 'name',
            render: (_, record) => `${record.firstName || ''} ${record.lastName || ''}`.trim() || 'N/A',
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            responsive: ['md'],
        },
        {
            title: 'Department',
            dataIndex: 'department',
            key: 'department',
            render: (department) => DOCTOR_DEPARTMENTS.find((d) => d.value === department)?.label || department,
            responsive: ['md'],
        },
        {
            title: 'Specialization',
            dataIndex: 'specialization',
            key: 'specialization',
            render: (specialization) => specialization || 'N/A',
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
                        Create Doctor
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Doctors"
                        value={doctorsStats.total.toString()}
                        change={{
                            value: '+8.3%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👨‍⚕️"
                        chartData={doctorsStats.chartData}
                    />
                    <AnalyticsCard
                        title="Cardiology"
                        value={(doctorsStats.byDepartment.cardiology || 0).toString()}
                        change={{
                            value: '+4.2%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="❤️"
                        chartData={doctorsStats.chartData}
                    />
                    <AnalyticsCard
                        title="Surgery"
                        value={(doctorsStats.byDepartment.surgery || 0).toString()}
                        change={{
                            value: '+6.1%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="⚕️"
                        chartData={doctorsStats.chartData}
                    />
                    <AnalyticsCard
                        title="Pediatrics"
                        value={(doctorsStats.byDepartment.pediatrics || 0).toString()}
                        change={{
                            value: '+3.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👶"
                        chartData={doctorsStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Doctors List"
                    showSearch={true}
                    searchPlaceholder="Search doctors by name, email, department..."
                    dataSource={doctorsData}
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
                title="Create Doctor"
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
                        <FormSectionTitle>Personal Information</FormSectionTitle>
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
                                name="email"
                                label="Email Address"
                                rules={[
                                    { required: true, message: 'Please input email address!' },
                                    { type: 'email', message: 'Invalid email address' },
                                ]}
                            >
                                <Input size="large" placeholder="Enter email address" />
                            </Form.Item>

                            <Form.Item
                                name="password"
                                label="Password"
                                rules={[{ required: true, message: 'Please input password!' }]}
                            >
                                <Input password size="large" placeholder="Enter password" />
                            </Form.Item>

                            <Form.Item
                                name="phone"
                                label="Phone Number"
                                rules={[{ required: true, message: 'Please input phone number!' }]}
                            >
                                <Input size="large" placeholder="Enter phone number" />
                            </Form.Item>

                            <Form.Item
                                name="dateOfBirth"
                                label="Date of Birth"
                                rules={[{ required: true, message: 'Please select date of birth!' }]}
                            >
                                <DatePicker $width="100%" size="large" placeholder="Select date of birth" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="address"
                                    label="Address"
                                    rules={[{ required: true, message: 'Please input address!' }]}
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="Enter address" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Education</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="degree"
                                label="Medical Degree"
                                rules={[{ required: true, message: 'Please select degree!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select medical degree"
                                    options={DOCTOR_DEGREES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="graduationYear"
                                label="Graduation Year"
                                rules={[{ required: true, message: 'Please input graduation year!' }]}
                            >
                                <Input size="large" placeholder="Enter graduation year" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="university"
                                    label="Medical School/University"
                                    rules={[{ required: true, message: 'Please input university!' }]}
                                >
                                    <Input size="large" placeholder="Enter medical school/university name" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Career Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="department"
                                label="Department"
                                rules={[{ required: true, message: 'Please select department!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select department"
                                    options={DOCTOR_DEPARTMENTS}
                                />
                            </Form.Item>

                            <Form.Item
                                name="specialization"
                                label="Specialization"
                                rules={[{ required: true, message: 'Please input specialization!' }]}
                            >
                                <Input size="large" placeholder="Enter specialization" />
                            </Form.Item>

                            <Form.Item
                                name="licenseNumber"
                                label="Medical License Number"
                                rules={[{ required: true, message: 'Please input license number!' }]}
                            >
                                <Input size="large" placeholder="Enter medical license number" />
                            </Form.Item>

                            <Form.Item
                                name="yearsOfExperience"
                                label="Years of Experience"
                                rules={[{ required: true, message: 'Please input years of experience!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter years of experience" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="previousHospital"
                                    label="Previous Hospital"
                                    tooltip="Optional field"
                                >
                                    <Input size="large" placeholder="Enter previous hospital name" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Salary Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="monthlySalary"
                                label="Monthly Salary (Rs.)"
                                rules={[{ required: true, message: 'Please input monthly salary!' }]}
                            >
                                <Input type="number" size="large" placeholder="Enter monthly salary" />
                            </Form.Item>
                            <Form.Item
                                name="workingDaysPerMonth"
                                label="Working Days Per Month"
                                rules={[{ required: true, message: 'Please input working days per month!' }]}
                                tooltip="Number of days the doctor will work in a month"
                            >
                                <Input type="number" size="large" placeholder="e.g., 20, 25, 30" min={1} max={31} />
                            </Form.Item>
                            <Form.Item
                                label="Per Day Salary (Calculated)"
                                shouldUpdate={(prevValues, currentValues) => 
                                    prevValues.monthlySalary !== currentValues.monthlySalary || 
                                    prevValues.workingDaysPerMonth !== currentValues.workingDaysPerMonth
                                }
                            >
                                {({ getFieldValue }) => {
                                    const monthlySalary = parseFloat(getFieldValue('monthlySalary')) || 0;
                                    const workingDays = parseFloat(getFieldValue('workingDaysPerMonth')) || 0;
                                    const perDaySalary = workingDays > 0 ? (monthlySalary / workingDays).toFixed(2) : 0;
                                    return (
                                        <Input 
                                            value={`Rs. ${new Intl.NumberFormat('en-PK').format(perDaySalary)}`} 
                                            disabled 
                                            size="large"
                                            style={{ color: theme.colors.primary, fontWeight: 600 }}
                                        />
                                    );
                                }}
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
                                    Create Doctor
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Doctors;
