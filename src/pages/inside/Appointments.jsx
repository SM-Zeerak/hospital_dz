// Appointment form page - Patient selects doctor and books appointment

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Modal, Input as AntdInput, Space, Tag, Upload, Checkbox, Radio, Card, Descriptions } from 'antd';
import { HiPlus, HiOutlineCalendar, HiOutlineClock, HiOutlineUser, HiOutlinePhone, HiOutlineMail } from 'react-icons/hi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import dayjs from 'dayjs';
import { UploadOutlined } from '@ant-design/icons';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import DatePicker from '@components/ui/DatePicker';
import FormWrapper from '@components/ui/FormWrapper';
import Container from '@components/ui/Container';
import { AppointmentContainer, AppointmentHeader, ActionBar, FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, FormActionsContainer, FormActionsSpace, DoctorPreviewCard, DoctorInfo, TimeSlotGrid, TimeSlotButton } from './style';
import { theme } from '@theme/theme';
import { fetchDoctors } from '@services/doctors.service';
import { fetchAppointments, createAppointment, fetchDoctorAvailability, fetchTimeSlots } from '@services/appointments.service';
import { useMessage } from '@context/MessageProvider';
import { useNotification } from '@context/NotificationProvider';

const appointmentSchema = z.object({
    doctorId: z.string().min(1, 'Doctor selection is required'),
    appointmentType: z.string().min(1, 'Appointment type is required'),
    preferredDate: z.string().min(1, 'Preferred date is required'),
    selectedTimeSlot: z.string().min(1, 'Time slot is required'),
    appointmentMode: z.string().min(1, 'Appointment mode is required'),
    clinicLocation: z.string().optional(),
    patientName: z.string().min(1, 'Full name is required'),
    patientEmail: z.string().email('Invalid email address'),
    patientPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
    patientDateOfBirth: z.string().optional(),
    patientAge: z.string().optional(),
    patientGender: z.string().min(1, 'Gender is required'),
    patientAddress: z.string().optional(),
    reasonForVisit: z.string().min(1, 'Reason for visit is required'),
    symptoms: z.string().optional(),
    existingConditions: z.string().optional(),
    currentMedications: z.string().optional(),
    previousDoctor: z.string().optional(),
    insuranceProvider: z.string().optional(),
    policyNumber: z.string().optional(),
    paymentMethod: z.string().optional(),
    preferredLanguage: z.string().optional(),
    specialAssistance: z.string().optional(),
    additionalNotes: z.string().optional(),
    emergencyContactName: z.string().optional(),
    emergencyContactRelation: z.string().optional(),
    emergencyContactPhone: z.string().optional(),
    agreeToTerms: z.boolean().refine((val) => val === true, 'You must agree to terms and conditions'),
    consentDataStorage: z.boolean().optional(),
    consentNotifications: z.boolean().optional(),
});

export const APPOINTMENT_TYPES = [
    { value: 'new_visit', label: 'New Visit' },
    { value: 'follow_up', label: 'Follow-up' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'consultation', label: 'Consultation' },
];

export const APPOINTMENT_MODES = [
    { value: 'in_clinic', label: 'In-clinic' },
    { value: 'video_call', label: 'Video Call' },
    { value: 'phone', label: 'Phone' },
];

export const GENDER_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'online', label: 'Online' },
    { value: 'insurance', label: 'Insurance' },
];

const LANGUAGES = [
    { value: 'urdu', label: 'Urdu' },
    { value: 'english', label: 'English' },
    { value: 'punjabi', label: 'Punjabi' },
    { value: 'sindhi', label: 'Sindhi' },
];

const Appointments = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
    const queryClient = useQueryClient();
    const { showMessage } = useMessage();
    const { showNotification } = useNotification();

    const { data: doctorsData = [], isLoading: isLoadingDoctors } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    const { data: appointmentsData = [], isLoading: isLoadingAppointments } = useQuery({
        queryKey: ['appointments'],
        queryFn: fetchAppointments,
    });

    // Format doctors for dropdown with availability indicator
    const doctorOptions = useMemo(() => {
        return doctorsData.map((doctor) => {
            const isAvailable = true; // Mock availability - replace with actual logic
            return {
                value: doctor.id,
                label: `${doctor.firstName} ${doctor.lastName}${doctor.specialization ? ` - ${doctor.specialization}` : ''}${isAvailable ? ' (Available)' : ' (Busy)'}`,
                doctor: doctor,
            };
        });
    }, [doctorsData]);

    // Handle doctor selection
    const handleDoctorSelect = async (doctorId) => {
        const doctor = doctorsData.find((doc) => doc.id === doctorId);
        setSelectedDoctor(doctor);
        
        // Fetch available time slots for selected doctor
        if (doctorId) {
            const slots = await fetchTimeSlots(doctorId);
            setAvailableTimeSlots(slots);
        } else {
            setAvailableTimeSlots([]);
        }
    };

    // Watch form values
    const selectedDoctorId = Form.useWatch('doctorId', form);
    const preferredDate = Form.useWatch('preferredDate', form);

    // Update time slots when doctor or date changes
    useEffect(() => {
        if (selectedDoctorId && preferredDate) {
            fetchTimeSlots(selectedDoctorId, preferredDate).then(setAvailableTimeSlots);
        } else {
            setAvailableTimeSlots([]);
        }
    }, [selectedDoctorId, preferredDate]);

    const createMutation = useMutation({
        mutationFn: createAppointment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            setIsModalOpen(false);
            setIsSummaryModalOpen(false);
            form.resetFields();
            setSelectedDoctor(null);
            setSelectedTimeSlot(null);
            setAvailableTimeSlots([]);
            showNotification('success', 'Appointment Booked', 'Your appointment has been successfully booked.');
        },
        onError: (error) => {
            showMessage('error', 'Failed to book appointment. Please try again.');
        },
    });

    const handleSubmit = async (values) => {
        try {
            // Format date if it's a dayjs object
            const formattedValues = {
                ...values,
                preferredDate: values.preferredDate?.format ? values.preferredDate.format('YYYY-MM-DD') : values.preferredDate,
                patientDateOfBirth: values.patientDateOfBirth?.format ? values.patientDateOfBirth.format('YYYY-MM-DD') : values.patientDateOfBirth,
            };
            
            const validated = appointmentSchema.parse(formattedValues);
            
            // Show summary modal before submitting
            setIsSummaryModalOpen(true);
            form.setFieldsValue(validated);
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

    const handleConfirmSubmit = () => {
        const values = form.getFieldsValue();
        createMutation.mutate(values);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setIsSummaryModalOpen(false);
        form.resetFields();
        setSelectedDoctor(null);
        setSelectedTimeSlot(null);
        setAvailableTimeSlots([]);
    };

    const handleRowClick = (record) => {
        navigate(`/appointments/${record.id}`, { state: { appointment: record } });
    };

    const columns = [
        {
            title: 'Patient Name',
            dataIndex: 'patientName',
            key: 'patientName',
        },
        {
            title: 'Doctor',
            dataIndex: 'doctorName',
            key: 'doctorName',
        },
        {
            title: 'Date',
            dataIndex: 'preferredDate',
            key: 'preferredDate',
            render: (date) => dayjs(date).format('DD/MM/YYYY'),
        },
        {
            title: 'Time',
            dataIndex: 'selectedTimeSlot',
            key: 'selectedTimeSlot',
        },
        {
            title: 'Type',
            dataIndex: 'appointmentType',
            key: 'appointmentType',
            render: (type) => APPOINTMENT_TYPES.find((t) => t.value === type)?.label || type,
        },
        {
            title: 'Mode',
            dataIndex: 'appointmentMode',
            key: 'appointmentMode',
            render: (mode) => APPOINTMENT_MODES.find((m) => m.value === mode)?.label || mode,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const colorMap = {
                    pending: 'orange',
                    confirmed: 'green',
                    cancelled: 'red',
                    completed: 'blue',
                };
                return <Tag color={colorMap[status] || 'default'}>{status?.toUpperCase() || 'PENDING'}</Tag>;
            },
        },
    ];

    return (
        <AppointmentContainer>
            <AppointmentHeader>
                <ActionBar>
                    <Button
                        type="primary"
                        icon={<HiPlus />}
                        onClick={() => setIsModalOpen(true)}
                        size="large"
                    >
                        Book Appointment
                    </Button>
                </ActionBar>
            </AppointmentHeader>

            <Container $marginTop={24}>
                <TableContainer
                    title="Appointments"
                    showSearch={true}
                    searchPlaceholder="Search appointments by patient name, doctor..."
                    dataSource={appointmentsData}
                    columns={columns}
                    rowKey="id"
                    loading={isLoadingAppointments}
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

            {/* Book Appointment Modal */}
            <Modal
                title="Book Appointment"
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
                width={1000}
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
                        {/* Doctor Selection Section */}
                        <FormSectionTitle>Doctor Selection</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="doctorId"
                                    label="Select Doctor"
                                    rules={[{ required: true, message: 'Please select a doctor!' }]}
                                >
                                    <Select
                                        size="large"
                                        placeholder="Search and select doctor"
                                        options={doctorOptions}
                                        loading={isLoadingDoctors}
                                        showSearch
                                        filterOption={(input, option) =>
                                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                        }
                                        onChange={handleDoctorSelect}
                                    />
                                </Form.Item>
                            </FormFullWidthField>

                            {selectedDoctor && (
                                <FormFullWidthField>
                                    <DoctorPreviewCard>
                                        <DoctorInfo>
                                            <Descriptions column={1} size="small" bordered>
                                                <Descriptions.Item label="Doctor Name">
                                                    {selectedDoctor.firstName} {selectedDoctor.lastName}
                                                </Descriptions.Item>
                                                <Descriptions.Item label="Specialty">
                                                    {selectedDoctor.specialization || 'N/A'}
                                                </Descriptions.Item>
                                                <Descriptions.Item label="Department">
                                                    {selectedDoctor.department || 'N/A'}
                                                </Descriptions.Item>
                                                <Descriptions.Item label="Experience">
                                                    {selectedDoctor.yearsOfExperience || 'N/A'} years
                                                </Descriptions.Item>
                                                <Descriptions.Item label="Qualification">
                                                    {selectedDoctor.degree?.toUpperCase() || 'N/A'}
                                                </Descriptions.Item>
                                            </Descriptions>
                                        </DoctorInfo>
                                    </DoctorPreviewCard>
                                </FormFullWidthField>
                            )}

                            <Form.Item
                                name="preferredDoctorGender"
                                label="Preferred Doctor Gender (Optional)"
                            >
                                <Select
                                    size="large"
                                    placeholder="Any available doctor"
                                    options={[
                                        { value: 'any', label: 'Any Available Doctor' },
                                        { value: 'male', label: 'Male' },
                                        { value: 'female', label: 'Female' },
                                    ]}
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Appointment Details</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="appointmentType"
                                label="Appointment Type"
                                rules={[{ required: true, message: 'Please select appointment type!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select appointment type"
                                    options={APPOINTMENT_TYPES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="preferredDate"
                                label="Preferred Appointment Date"
                                rules={[{ required: true, message: 'Please select preferred date!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date"
                                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="appointmentMode"
                                label="Mode of Appointment"
                                rules={[{ required: true, message: 'Please select appointment mode!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select mode"
                                    options={APPOINTMENT_MODES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="clinicLocation"
                                label="Clinic / Hospital Location"
                            >
                                <Select
                                    size="large"
                                    placeholder="Select location"
                                    options={[
                                        { value: 'main', label: 'Main Hospital' },
                                        { value: 'branch1', label: 'Branch 1' },
                                        { value: 'branch2', label: 'Branch 2' },
                                    ]}
                                />
                            </Form.Item>

                            {availableTimeSlots.length > 0 && (
                                <FormFullWidthField>
                                    <Form.Item
                                        name="selectedTimeSlot"
                                        label="Available Time Slots"
                                        rules={[{ required: true, message: 'Please select a time slot!' }]}
                                    >
                                        <TimeSlotGrid>
                                            {availableTimeSlots.map((slot) => (
                                                <TimeSlotButton
                                                    key={slot.value}
                                                    type={selectedTimeSlot === slot.value ? 'primary' : 'default'}
                                                    onClick={() => {
                                                        setSelectedTimeSlot(slot.value);
                                                        form.setFieldValue('selectedTimeSlot', slot.value);
                                                    }}
                                                >
                                                    {slot.label}
                                                </TimeSlotButton>
                                            ))}
                                        </TimeSlotGrid>
                                    </Form.Item>
                                </FormFullWidthField>
                            )}
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Patient Personal Details</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="patientName"
                                label="Full Name"
                                rules={[{ required: true, message: 'Please input full name!' }]}
                            >
                                <Input size="large" placeholder="Enter full name" />
                            </Form.Item>

                            <Form.Item
                                name="patientEmail"
                                label="Email Address"
                                rules={[
                                    { required: true, message: 'Please input email!' },
                                    { type: 'email', message: 'Invalid email address!' },
                                ]}
                            >
                                <Input size="large" type="email" placeholder="Enter email address" />
                            </Form.Item>

                            <Form.Item
                                name="patientPhone"
                                label="Phone Number"
                                rules={[{ required: true, message: 'Please input phone number!' }]}
                            >
                                <Input size="large" placeholder="Enter phone number" />
                            </Form.Item>

                            <Form.Item
                                name="patientDateOfBirth"
                                label="Date of Birth"
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date of birth"
                                    disabledDate={(current) => current && current > dayjs().endOf('day')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="patientAge"
                                label="Age"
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

                            <FormFullWidthField>
                                <Form.Item
                                    name="patientAddress"
                                    label="Address (Optional)"
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="Enter address" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Medical Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="reasonForVisit"
                                    label="Reason for Visit"
                                    rules={[{ required: true, message: 'Please input reason for visit!' }]}
                                >
                                    <Input size="large" placeholder="Brief description of reason for visit" />
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="symptoms"
                                    label="Symptoms / Concerns (Optional)"
                                >
                                    <AntdInput.TextArea rows={3} size="large" placeholder="Describe symptoms or concerns" />
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="existingConditions"
                                    label="Existing Medical Conditions (Optional)"
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="List any existing medical conditions" />
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="currentMedications"
                                    label="Current Medications (Optional)"
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="List current medications" />
                                </Form.Item>
                            </FormFullWidthField>

                            <Form.Item
                                name="previousDoctor"
                                label="Previous Doctor Visited (Optional)"
                            >
                                <Input size="large" placeholder="Enter previous doctor name" />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Insurance / Payment</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="insuranceProvider"
                                label="Insurance Provider Name (Optional)"
                            >
                                <Input size="large" placeholder="Enter insurance provider" />
                            </Form.Item>

                            <Form.Item
                                name="policyNumber"
                                label="Policy Number (Optional)"
                            >
                                <Input size="large" placeholder="Enter policy number" />
                            </Form.Item>

                            <Form.Item
                                name="paymentMethod"
                                label="Payment Method"
                            >
                                <Select
                                    size="large"
                                    placeholder="Select payment method"
                                    options={PAYMENT_METHODS}
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Attachments (Optional)</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="medicalReports"
                                    label="Upload Medical Reports / Prescriptions"
                                >
                                    <Upload
                                        beforeUpload={() => false}
                                        multiple
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    >
                                        <Button icon={<UploadOutlined />}>Upload Files</Button>
                                    </Upload>
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="medicalImages"
                                    label="Upload Images (X-rays, scans, etc.)"
                                >
                                    <Upload
                                        beforeUpload={() => false}
                                        multiple
                                        accept=".jpg,.jpeg,.png,.dicom"
                                    >
                                        <Button icon={<UploadOutlined />}>Upload Images</Button>
                                    </Upload>
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Preferences & Notes</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="preferredLanguage"
                                label="Preferred Language"
                            >
                                <Select
                                    size="large"
                                    placeholder="Select language"
                                    options={LANGUAGES}
                                />
                            </Form.Item>

                            <FormFullWidthField>
                                <Form.Item
                                    name="specialAssistance"
                                    label="Special Assistance Requirements (Optional)"
                                >
                                    <AntdInput.TextArea rows={2} size="large" placeholder="Any special assistance needed" />
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="additionalNotes"
                                    label="Additional Notes for Doctor (Optional)"
                                >
                                    <AntdInput.TextArea rows={3} size="large" placeholder="Any additional information for the doctor" />
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Emergency Contact (Optional)</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="emergencyContactName"
                                label="Contact Name"
                            >
                                <Input size="large" placeholder="Enter contact name" />
                            </Form.Item>

                            <Form.Item
                                name="emergencyContactRelation"
                                label="Relationship"
                            >
                                <Input size="large" placeholder="Enter relationship" />
                            </Form.Item>

                            <Form.Item
                                name="emergencyContactPhone"
                                label="Contact Number"
                            >
                                <Input size="large" placeholder="Enter contact number" />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Confirmation & Consent</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="agreeToTerms"
                                    valuePropName="checked"
                                    rules={[
                                        {
                                            validator: (_, value) =>
                                                value ? Promise.resolve() : Promise.reject(new Error('You must agree to terms and conditions')),
                                        },
                                    ]}
                                >
                                    <Checkbox>I agree to Terms & Conditions</Checkbox>
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="consentDataStorage"
                                    valuePropName="checked"
                                >
                                    <Checkbox>I consent for Medical Data Storage</Checkbox>
                                </Form.Item>
                            </FormFullWidthField>

                            <FormFullWidthField>
                                <Form.Item
                                    name="consentNotifications"
                                    valuePropName="checked"
                                >
                                    <Checkbox>I consent to Receive Appointment Notifications</Checkbox>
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
                                    Review & Submit
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Appointment Summary Modal */}
            <Modal
                title="Appointment Summary"
                open={isSummaryModalOpen}
                onCancel={() => setIsSummaryModalOpen(false)}
                footer={null}
                width={700}
            >
                <FormWrapper>
                    <Descriptions column={1} bordered>
                        <Descriptions.Item label="Doctor">
                            {selectedDoctor ? `${selectedDoctor.firstName} ${selectedDoctor.lastName}` : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Appointment Type">
                            {APPOINTMENT_TYPES.find((t) => t.value === form.getFieldValue('appointmentType'))?.label || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Date">
                            {form.getFieldValue('preferredDate') ? dayjs(form.getFieldValue('preferredDate')).format('DD/MM/YYYY') : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Time">
                            {form.getFieldValue('selectedTimeSlot') || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Mode">
                            {APPOINTMENT_MODES.find((m) => m.value === form.getFieldValue('appointmentMode'))?.label || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Patient Name">
                            {form.getFieldValue('patientName') || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                            {form.getFieldValue('patientPhone') || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Email">
                            {form.getFieldValue('patientEmail') || 'N/A'}
                        </Descriptions.Item>
                    </Descriptions>
                    <FormActionsContainer>
                        <FormActionsSpace>
                            <Button type="default" onClick={() => setIsSummaryModalOpen(false)} size="large">
                                Back to Edit
                            </Button>
                            <Button
                                type="primary"
                                onClick={handleConfirmSubmit}
                                size="large"
                                loading={createMutation.isPending}
                            >
                                Confirm & Submit
                            </Button>
                        </FormActionsSpace>
                    </FormActionsContainer>
                </FormWrapper>
            </Modal>
        </AppointmentContainer>
    );
};

export default Appointments;

