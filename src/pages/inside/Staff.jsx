// Staff management page with table and create modal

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
import PermissionsSelector from '@components/forms/PermissionsSelector';

const staffSchema = z.object({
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
    previousPosition: z.string().optional(),
    monthlySalary: z.number().min(0, 'Monthly salary must be a positive number'),
    permissions: z.array(z.string()).min(1, 'At least one permission is required'),
});

export const STAFF_ROLES = [
    { value: 'nurse', label: 'Nurse' },
    { value: 'admin', label: 'Admin' },
    { value: 'receptionist', label: 'Receptionist' },
    { value: 'pharmacist', label: 'Pharmacist' },
    { value: 'lab_technician', label: 'Lab Technician' },
    { value: 'other', label: 'Other' },
];

export const STAFF_DEPARTMENTS = [
    { value: 'nursing', label: 'Nursing' },
    { value: 'administration', label: 'Administration' },
    { value: 'pharmacy', label: 'Pharmacy' },
    { value: 'laboratory', label: 'Laboratory' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'pediatrics', label: 'Pediatrics' },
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
const fetchStaff = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    email: 'nurse1@hospital.com',
                    role: 'nurse',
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
                    previousPosition: 'Staff Nurse',
                },
                {
                    id: '2',
                    email: 'admin1@hospital.com',
                    role: 'admin',
                    department: 'administration',
                    firstName: 'John',
                    lastName: 'Smith',
                    phone: '+1234567891',
                    dateOfBirth: '1985-03-20',
                    address: '456 Oak Ave, City',
                    degree: 'bachelor',
                    university: 'Business University',
                    graduationYear: '2007',
                    yearsOfExperience: '15',
                    previousPosition: 'Office Manager',
                },
            ]);
        }, 500);
    });
};

// Mock create - Replace with actual API call
const createStaff = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: Date.now().toString(), ...data });
        }, 1000);
    });
};

const Staff = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: staffData = [], isLoading } = useQuery({
        queryKey: ['staff'],
        queryFn: fetchStaff,
    });

    // Calculate statistics for analytics cards
    const staffStats = useMemo(() => {
        const total = staffData.length;
        const byRole = staffData.reduce((acc, staff) => {
            acc[staff.role] = (acc[staff.role] || 0) + 1;
            return acc;
        }, {});
        const byDepartment = staffData.reduce((acc, staff) => {
            acc[staff.department] = (acc[staff.department] || 0) + 1;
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
            byRole,
            byDepartment,
            chartData: sampleChartData,
        };
    }, [staffData]);

    const createMutation = useMutation({
        mutationFn: createStaff,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['staff'] });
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
                role: 'staff', // Set role as 'staff' for all staff members
                permissions: values.permissions || [],
                monthlySalary: values.monthlySalary ? parseFloat(values.monthlySalary) : 0,
            };
            const validated = staffSchema.parse(formattedValues);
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
        navigate(`/staff/${record.id}`, { state: { staff: record } });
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
            title: 'Department',
            dataIndex: 'department',
            key: 'department',
            render: (department) => STAFF_DEPARTMENTS.find((d) => d.value === department)?.label || department,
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
                        Create Staff
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Staff"
                        value={staffStats.total.toString()}
                        change={{
                            value: '+5.2%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👥"
                        chartData={staffStats.chartData}
                    />
                    <AnalyticsCard
                        title="Administration"
                        value={(staffStats.byDepartment.administration || 0).toString()}
                        change={{
                            value: '+2.1%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="📋"
                        chartData={staffStats.chartData}
                    />
                    <AnalyticsCard
                        title="Pharmacy"
                        value={(staffStats.byDepartment.pharmacy || 0).toString()}
                        change={{
                            value: '+1.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="💊"
                        chartData={staffStats.chartData}
                    />
                    <AnalyticsCard
                        title="Other Departments"
                        value={(staffStats.total - (staffStats.byDepartment.administration || 0) - (staffStats.byDepartment.pharmacy || 0)).toString()}
                        change={{
                            value: '+3.8%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="👤"
                        chartData={staffStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Staff List"
                    showSearch={true}
                    searchPlaceholder="Search staff by name, email, role..."
                    dataSource={staffData}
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
                title="Create Staff"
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
                                name="graduationYear"
                                label="Graduation Year"
                                rules={[{ required: true, message: 'Please input graduation year!' }]}
                            >
                                <Input size="large" placeholder="Enter graduation year" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="university"
                                    label="University"
                                    rules={[{ required: true, message: 'Please input university!' }]}
                                >
                                    <Input size="large" placeholder="Enter university name" />
                                </Form.Item>
                            </FormFullWidthField>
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
                                    options={STAFF_DEPARTMENTS}
                                />
                            </Form.Item>

                            <Form.Item
                                name="yearsOfExperience"
                                label="Years of Experience"
                                rules={[{ required: true, message: 'Please input years of experience!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter years of experience" />
                            </Form.Item>

                            <Form.Item
                                name="specialization"
                                label="Specialization"
                                tooltip="Optional field"
                            >
                                <Input size="large" placeholder="Enter specialization" />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="previousPosition"
                                    label="Previous Position"
                                    tooltip="Optional field"
                                >
                                    <Input size="large" placeholder="Enter previous position" />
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
                                    Create Staff
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Staff;
