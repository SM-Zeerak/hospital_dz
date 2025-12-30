// Nurses management page with table and create modal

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
import PermissionsSelector from '@components/forms/PermissionsSelector';

const nurseSchema = z.object({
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
    specialization: z.string().optional(),
    licenseNumber: z.string().min(1, 'License number is required'),
    monthlySalary: z.number().min(0, 'Monthly salary must be a positive number'),
    permissions: z.array(z.string()).min(1, 'At least one permission is required'),
});

export const NURSE_DEPARTMENTS = [
    { value: 'nursing', label: 'Nursing' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'pediatrics', label: 'Pediatrics' },
    { value: 'icu', label: 'ICU' },
    { value: 'maternity', label: 'Maternity' },
    { value: 'other', label: 'Other' },
];

export const DEGREES = [
    { value: 'diploma', label: 'Diploma' },
    { value: 'bachelor', label: 'Bachelor\'s Degree' },
    { value: 'master', label: 'Master\'s Degree' },
    { value: 'phd', label: 'PhD' },
    { value: 'certificate', label: 'Certificate' },
];

// Mock data - Replace with actual API call
const fetchNurses = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    email: 'nurse1@hospital.com',
                    department: 'nursing',
                    firstName: 'Sarah',
                    lastName: 'Johnson',
                    phone: '+1234567890',
                    dateOfBirth: '1990-05-15',
                    address: '123 Main St, City',
                    degree: 'bachelor',
                    university: 'Medical University',
                    graduationYear: '2012',
                    yearsOfExperience: '10',
                    specialization: 'Pediatric Nursing',
                    licenseNumber: 'NUR-12345',
                },
                {
                    id: '2',
                    email: 'nurse2@hospital.com',
                    department: 'emergency',
                    firstName: 'Emily',
                    lastName: 'Davis',
                    phone: '+1234567891',
                    dateOfBirth: '1988-08-20',
                    address: '456 Oak Ave, City',
                    degree: 'bachelor',
                    university: 'Nursing College',
                    graduationYear: '2010',
                    yearsOfExperience: '12',
                    specialization: 'Emergency Care',
                    licenseNumber: 'NUR-12346',
                },
            ]);
        }, 500);
    });
};

// Mock create - Replace with actual API call
const createNurse = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: Date.now().toString(), ...data });
        }, 1000);
    });
};

const Nurses = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: nursesData = [], isLoading } = useQuery({
        queryKey: ['nurses'],
        queryFn: fetchNurses,
    });

    // Calculate statistics for analytics cards
    const nursesStats = useMemo(() => {
        const total = nursesData.length;
        const byDepartment = nursesData.reduce((acc, nurse) => {
            acc[nurse.department] = (acc[nurse.department] || 0) + 1;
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
    }, [nursesData]);

    const createMutation = useMutation({
        mutationFn: createNurse,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['nurses'] });
            setIsModalOpen(false);
            form.resetFields();
        },
    });

    const handleSubmit = async (values) => {
        try {
            // Format date if it's a dayjs object
            const formattedValues = {
                ...values,
                role: 'nurse', // Ensure role is fixed to 'nurse'
                dateOfBirth: values.dateOfBirth?.format ? values.dateOfBirth.format('YYYY-MM-DD') : values.dateOfBirth,
                permissions: values.permissions || [],
                monthlySalary: values.monthlySalary ? parseFloat(values.monthlySalary) : 0,
            };
            const validated = nurseSchema.parse(formattedValues);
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
        navigate(`/nurses/${record.id}`, { state: { nurse: record } });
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
            render: (department) => NURSE_DEPARTMENTS.find((d) => d.value === department)?.label || department,
            responsive: ['md'],
        },
        {
            title: 'Specialization',
            dataIndex: 'specialization',
            key: 'specialization',
            render: (specialization) => specialization || 'N/A',
            responsive: ['lg'],
        },
        {
            title: 'Permissions',
            key: 'permissions',
            render: (_, record) => {
                const permissions = record.permissions || [];
                if (permissions.length === 0) return 'No permissions';
                if (permissions.length <= 2) {
                    return permissions.join(', ');
                }
                return `${permissions.length} permissions`;
            },
            responsive: ['lg'],
        },
        {
            title: 'License Number',
            dataIndex: 'licenseNumber',
            key: 'licenseNumber',
            responsive: ['lg'],
        },
        {
            title: 'Experience',
            key: 'experience',
            render: (_, record) => `${record.yearsOfExperience || 0} years`,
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
                        Add Nurse
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={3}>
                    <AnalyticsCard
                        title="Total Nurses"
                        value={nursesStats.total.toString()}
                        change={{
                            value: '+5.2%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon="👩‍⚕️"
                        chartData={nursesStats.chartData}
                    />
                    <AnalyticsCard
                        title="By Department"
                        value={Object.keys(nursesStats.byDepartment).length.toString()}
                        change={{
                            value: '+2',
                            isPositive: true,
                            text: 'departments',
                        }}
                        icon="🏥"
                        chartData={nursesStats.chartData}
                    />
                    <AnalyticsCard
                        title="Active Nurses"
                        value={nursesStats.total.toString()}
                        change={{
                            value: '100%',
                            isPositive: true,
                            text: 'active',
                        }}
                        icon="✅"
                        chartData={nursesStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            {/* Nurses Table */}
            <Container $marginTop={24}>
                <TableContainer
                    title="Nurses"
                    showSearch={false}
                    dataSource={nursesData}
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
                    }}
                />
            </Container>

            {/* Create Nurse Modal */}
            <Modal
                title="Add Nurse"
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
                                label="Email"
                                rules={[{ required: true, type: 'email', message: 'Please input valid email!' }]}
                            >
                                <Input size="large" placeholder="Enter email" />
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
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date"
                                />
                            </Form.Item>

                            <Form.Item
                                name="address"
                                label="Address"
                                rules={[{ required: true, message: 'Please input address!' }]}
                            >
                                <Input size="large" placeholder="Enter address" />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Professional Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="department"
                                label="Department"
                                rules={[{ required: true, message: 'Please select department!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select department"
                                    options={NURSE_DEPARTMENTS}
                                />
                            </Form.Item>

                            <Form.Item
                                name="specialization"
                                label="Specialization"
                            >
                                <Input size="large" placeholder="Enter specialization (optional)" />
                            </Form.Item>

                            <Form.Item
                                name="licenseNumber"
                                label="License Number"
                                rules={[{ required: true, message: 'Please input license number!' }]}
                            >
                                <Input size="large" placeholder="Enter license number" />
                            </Form.Item>

                            <Form.Item
                                name="degree"
                                label="Degree"
                                rules={[{ required: true, message: 'Please select degree!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select degree"
                                    options={DEGREES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="university"
                                label="University"
                                rules={[{ required: true, message: 'Please input university!' }]}
                            >
                                <Input size="large" placeholder="Enter university" />
                            </Form.Item>

                            <Form.Item
                                name="graduationYear"
                                label="Graduation Year"
                                rules={[{ required: true, message: 'Please input graduation year!' }]}
                            >
                                <Input size="large" placeholder="Enter graduation year" />
                            </Form.Item>

                            <Form.Item
                                name="yearsOfExperience"
                                label="Years of Experience"
                                rules={[{ required: true, message: 'Please input years of experience!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter years" />
                            </Form.Item>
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
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Account Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="password"
                                label="Password"
                                rules={[{ required: true, message: 'Please input password!' }]}
                            >
                                <Input password size="large" placeholder="Enter password (min. 6 characters)" />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <Form.Item
                            name="permissions"
                            label="Access Permissions"
                            rules={[{ required: true, message: 'Please select at least one permission!' }]}
                            style={{ marginBottom: 0 }}
                        >
                            <PermissionsSelector />
                        </Form.Item>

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
                                    Add Nurse
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Nurses;

