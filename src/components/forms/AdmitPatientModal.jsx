// Admit Patient Modal for IPD admissions

import { useState, useEffect } from 'react';
import { Form, Modal, Input as AntdInput, Alert } from 'antd';
import { HiOutlineUserGroup, HiOutlineHome, HiOutlineCalendar, HiOutlineClock, HiOutlinePhone, HiOutlineExclamationCircle, HiOutlineDocumentText } from 'react-icons/hi';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import DatePicker from '@components/ui/DatePicker';
import FormWrapper from '@components/ui/FormWrapper';
import { FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, FormActionsContainer, FormActionsSpace } from '@modules/inside/style';
import { theme } from '@theme/theme';
import { generateAdmissionNumber, getAvailableRooms } from '@services/ipdPatients.service';
import { createPatient } from '@services/opdPatients.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import PatientSelectionModal from './PatientSelectionModal';
import DoctorSelectionModal from './DoctorSelectionModal';
import Container from '@components/ui/Container';
import Text from '@components/ui/Text';
import styled from 'styled-components';

const defaultTheme = theme;

const AdmissionNumberCard = styled.div`
    background: ${({ theme: t }) => (t?.colors?.primaryBg || defaultTheme.colors.primaryBg)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
`;

const AdmissionNumberLabel = styled.span`
    font-size: 14px;
    font-weight: 500;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
`;

const AdmissionNumberValue = styled.span`
    font-size: 18px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
`;

const SectionCard = styled.div`
    background: ${({ theme: t }) => (t?.colors?.background?.light || defaultTheme.colors.background.light)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const SectionTitle = styled.h3`
    font-size: 16px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    margin: 0 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} 0;
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const SelectButtonWrapper = styled.div`
    width: 100%;
    border: 2px solid ${({ $hasError, theme: t }) => ($hasError ? t?.colors?.error || defaultTheme.colors.error : t?.colors?.border || defaultTheme.colors.border)};
    background: ${({ $selected, theme: t }) => ($selected ? t?.colors?.primaryBg || defaultTheme.colors.primaryBg : 'transparent')};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    padding: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
        border-color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    }
`;

const ErrorText = styled.p`
    color: ${({ theme: t }) => (t?.colors?.error || defaultTheme.colors.error)};
    font-size: 12px;
    margin-top: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const TREATMENT_TYPES = [
    { value: 'observation', label: 'Observation' },
    { value: 'medication', label: 'Medication' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'therapy', label: 'Therapy' },
    { value: 'emergency_care', label: 'Emergency Care' },
    { value: 'post_operative', label: 'Post-Operative Care' },
    { value: 'other', label: 'Other' },
];

const AdmitPatientModal = ({ isOpen, onClose, onSubmit }) => {
    const [form] = Form.useForm();
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [availableBeds, setAvailableBeds] = useState([]);
    const [showPatientModal, setShowPatientModal] = useState(false);
    const [showDoctorModal, setShowDoctorModal] = useState(false);
    const [isNewPatient, setIsNewPatient] = useState(false);
    const [errors, setErrors] = useState({});
    const [admissionNumber, setAdmissionNumber] = useState('');
    const queryClient = useQueryClient();

    const { data: availableRooms = [] } = useQuery({
        queryKey: ['availableRooms'],
        queryFn: getAvailableRooms,
        enabled: isOpen,
    });

    useEffect(() => {
        if (isOpen) {
            const number = generateAdmissionNumber();
            setAdmissionNumber(number);
            form.setFieldsValue({
                admissionDate: dayjs(),
                admissionTime: dayjs().format('HH:mm'),
            });
        } else {
            resetForm();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const createPatientMutation = useMutation({
        mutationFn: createPatient,
        onSuccess: (newPatient) => {
            queryClient.invalidateQueries({ queryKey: ['opdPatients'] });
            setSelectedPatient(newPatient);
            setIsNewPatient(false);
            form.setFieldsValue({
                patientId: newPatient.id,
                patientName: `${newPatient.firstName} ${newPatient.lastName}`.trim(),
            });
        },
    });

    const resetForm = () => {
        form.resetFields();
        setSelectedPatient(null);
        setSelectedDoctor(null);
        setSelectedRoom(null);
        setAvailableBeds([]);
        setErrors({});
        setAdmissionNumber('');
        setIsNewPatient(false);
    };

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        form.setFieldsValue({
            patientId: patient.id,
            patientName: `${patient.firstName} ${patient.lastName}`.trim(),
        });
        setShowPatientModal(false);
    };

    const handleDoctorSelect = (doctor) => {
        setSelectedDoctor(doctor);
        form.setFieldsValue({
            doctorId: doctor.id,
            doctorName: `Dr. ${doctor.firstName} ${doctor.lastName}`.trim(),
        });
        setShowDoctorModal(false);
    };

    const handleRoomChange = (roomId) => {
        const room = availableRooms.find((r) => r.id === roomId);
        if (room) {
            setSelectedRoom(room);
            const beds = room.beds?.filter((bed) => bed.status === 'available') || [];
            setAvailableBeds(beds);
            form.setFieldsValue({
                roomId: room.id,
                roomNumber: room.roomNumber,
                roomChargesPerDay: room.pricePerDay || room.roomChargesPerDay || 0,
                bedNumber: undefined,
            });
        } else {
            setSelectedRoom(null);
            setAvailableBeds([]);
            form.setFieldsValue({
                roomId: undefined,
                roomNumber: undefined,
                roomChargesPerDay: 0,
                bedNumber: undefined,
            });
        }
    };

    const handleSubmit = async (values) => {
        const formValues = form.getFieldsValue();
        const validationErrors = {};
        
        // Validate patient selection or new patient data
        if (isNewPatient) {
            if (!formValues.patientName) validationErrors.patientName = 'Patient name is required';
            if (!formValues.patientPhone) validationErrors.patientPhone = 'Phone number is required';
            if (!formValues.patientGender) validationErrors.patientGender = 'Gender is required';
        } else {
            if (!formValues.patientId && !selectedPatient) validationErrors.patientId = 'Please select a patient';
        }
        
        if (!formValues.doctorId && !selectedDoctor) validationErrors.doctorId = 'Please select a doctor';
        if (!formValues.roomId) validationErrors.roomId = 'Please select a room';
        if (!formValues.bedNumber) validationErrors.bedNumber = 'Bed number is required';
        if (!formValues.admissionDate) validationErrors.admissionDate = 'Admission date is required';
        if (!formValues.admissionTime) validationErrors.admissionTime = 'Admission time is required';
        if (!formValues.admissionReason) validationErrors.admissionReason = 'Admission reason is required';
        if (!formValues.emergencyContactName) validationErrors.emergencyContactName = 'Emergency contact name is required';
        if (!formValues.emergencyContactPhone) validationErrors.emergencyContactPhone = 'Emergency contact phone is required';
        if (!formValues.emergencyContactRelation) validationErrors.emergencyContactRelation = 'Emergency contact relation is required';

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});

        try {
            let patientId = formValues.patientId;
            let patientName = formValues.patientName;
            
            // If creating a new patient, create it first
            if (isNewPatient && !selectedPatient) {
                try {
                    const newPatientData = {
                        firstName: formValues.patientName?.split(' ')[0] || formValues.patientName || '',
                        lastName: formValues.patientName?.split(' ').slice(1).join(' ') || '',
                        phone: formValues.patientPhone || '',
                        gender: formValues.patientGender || '',
                    };
                    
                    const newPatient = await createPatientMutation.mutateAsync(newPatientData);
                    patientId = newPatient.id;
                    patientName = `${newPatient.firstName} ${newPatient.lastName}`.trim();
                } catch (error) {
                    console.error('Error creating patient:', error);
                    setErrors({ submit: 'Failed to create patient. Please try again.' });
                    return;
                }
            } else if (selectedPatient && !isNewPatient) {
                patientId = selectedPatient.id;
                patientName = `${selectedPatient.firstName} ${selectedPatient.lastName}`.trim();
            }

            const formattedValues = {
                ...values,
                patientId,
                admissionNumber,
                admissionDate: values.admissionDate?.format ? values.admissionDate.format('YYYY-MM-DD') : values.admissionDate,
                admissionTime: values.admissionTime || dayjs().format('HH:mm'),
                estimatedDischargeDate: values.estimatedDischargeDate?.format ? values.estimatedDischargeDate.format('YYYY-MM-DD') : values.estimatedDischargeDate,
                patientName,
                doctorName: selectedDoctor ? `Dr. ${selectedDoctor.firstName} ${selectedDoctor.lastName}`.trim() : values.doctorName,
                emergencyContact: {
                    name: values.emergencyContactName,
                    phone: values.emergencyContactPhone,
                    relation: values.emergencyContactRelation,
                },
                treatments: values.treatmentType ? [
                    {
                        id: `TRT-${Date.now()}`,
                        treatmentType: values.treatmentType,
                        description: values.treatmentDescription || '',
                        medications: values.treatmentMedications ? [values.treatmentMedications] : [],
                        notes: values.treatmentNotes || '',
                        startDate: new Date().toISOString(),
                        prescribedBy: values.doctorId,
                        prescribedByName: values.doctorName,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    },
                ] : [],
                status: 'active',
                totalCost: 0,
                advancePayment: parseFloat(values.advancePayment) || 0,
                paymentDetails: values.advancePayment > 0 ? [
                    {
                        id: `PAY-${Date.now()}`,
                        date: new Date().toISOString(),
                        amount: parseFloat(values.advancePayment),
                        paymentMethod: 'cash',
                        description: 'Advance payment at admission',
                    },
                ] : [],
                balanceDue: -(parseFloat(values.advancePayment) || 0),
            };

            await onSubmit(formattedValues);
            onClose();
            resetForm();
        } catch (error) {
            console.error('Error admitting patient:', error);
            setErrors({ submit: error.message || 'Failed to admit patient. Please try again.' });
        }
    };

    return (
        <>
            <Modal
                title="Admit Patient"
                open={isOpen}
                onCancel={onClose}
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
                        {/* Admission Number */}
                        <AdmissionNumberCard>
                            <HiOutlineDocumentText style={{ fontSize: '20px', color: theme.colors.primary }} />
                            <AdmissionNumberLabel>Admission Number:</AdmissionNumberLabel>
                            <AdmissionNumberValue>{admissionNumber}</AdmissionNumberValue>
                        </AdmissionNumberCard>

                        {/* Patient Selection */}
                        <FormSectionTitle>Patient Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="patientId"
                                    label="Patient *"
                                    rules={[{ required: !isNewPatient, message: 'Please select a patient or add new patient!' }]}
                                >
                                    <Container $display="flex" $gap={theme.spacing.sm}>
                                        <SelectButtonWrapper
                                            onClick={() => {
                                                setIsNewPatient(false);
                                                setShowPatientModal(true);
                                            }}
                                            $selected={!!selectedPatient && !isNewPatient}
                                            $hasError={!!errors.patientId && !isNewPatient}
                                            style={{ flex: 1 }}
                                        >
                                            {selectedPatient && !isNewPatient ? (
                                                <Container $display="flex" $flexDirection="column" $gap={theme.spacing.xs}>
                                                    <Text $fontWeight="500">
                                                        {selectedPatient.firstName} {selectedPatient.lastName}
                                                    </Text>
                                                    <Text $fontSize="12px" $color={theme.colors.text.secondary}>
                                                        {selectedPatient.phone || selectedPatient.cnic}
                                                    </Text>
                                                </Container>
                                            ) : (
                                                <Text $color={theme.colors.text.secondary}>Click to select patient</Text>
                                            )}
                                        </SelectButtonWrapper>
                                        <Button
                                            type={isNewPatient ? 'primary' : 'default'}
                                            onClick={() => {
                                                setSelectedPatient(null);
                                                setIsNewPatient(true);
                                                form.setFieldsValue({
                                                    patientId: undefined,
                                                    patientName: '',
                                                    patientPhone: '',
                                                    patientGender: '',
                                                });
                                            }}
                                            size="large"
                                        >
                                            Add New
                                        </Button>
                                    </Container>
                                    {errors.patientId && !isNewPatient && <ErrorText>{errors.patientId}</ErrorText>}
                                </Form.Item>
                            </FormFullWidthField>

                            {isNewPatient ? (
                                <>
                                    <Form.Item
                                        name="patientName"
                                        label="Patient Name *"
                                        rules={[{ required: true, message: 'Please input patient name!' }]}
                                    >
                                        <Input size="large" placeholder="Enter patient full name" />
                                    </Form.Item>

                                    <Form.Item
                                        name="patientPhone"
                                        label="Phone Number *"
                                        rules={[{ required: true, message: 'Please input phone number!' }]}
                                    >
                                        <Input size="large" placeholder="Enter phone number" />
                                    </Form.Item>

                                    <Form.Item
                                        name="patientGender"
                                        label="Gender *"
                                        rules={[{ required: true, message: 'Please select gender!' }]}
                                    >
                                        <Select
                                            size="large"
                                            placeholder="Select gender"
                                            options={[
                                                { value: 'male', label: 'Male' },
                                                { value: 'female', label: 'Female' },
                                                { value: 'other', label: 'Other' },
                                            ]}
                                        />
                                    </Form.Item>
                                </>
                            ) : selectedPatient ? (
                                <FormFullWidthField>
                                    <Container 
                                        $padding={theme.spacing.md} 
                                        $backgroundColor={theme.colors.background.light} 
                                        $borderRadius={theme.borderRadius.md}
                                        $border={`1px solid ${theme.colors.border}`}
                                        $display="flex"
                                        $flexDirection="column"
                                        $gap={theme.spacing.xs}
                                    >
                                        <Text $fontWeight="600" $color={theme.colors.text.primary}>
                                            Selected Patient:
                                        </Text>
                                        <Text $color={theme.colors.text.secondary} $fontSize="14px">
                                            {selectedPatient.firstName} {selectedPatient.lastName} - {selectedPatient.phone || 'N/A'} ({selectedPatient.patientId || selectedPatient.id || 'N/A'})
                                        </Text>
                                    </Container>
                                </FormFullWidthField>
                            ) : null}
                        </FormFieldsGrid>

                        {/* Doctor Selection */}
                        <FormSectionDivider />
                        <FormSectionTitle>Doctor Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="doctorId"
                                    label="Attending Doctor *"
                                    rules={[{ required: true, message: 'Please select a doctor!' }]}
                                >
                                    <SelectButtonWrapper
                                        onClick={() => setShowDoctorModal(true)}
                                        $selected={!!selectedDoctor}
                                        $hasError={!!errors.doctorId}
                                    >
                                        {selectedDoctor ? (
                                            <div>
                                                <div style={{ fontWeight: 500 }}>
                                                    Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                                                </div>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                                                    {selectedDoctor.department?.replace('_', ' ')}
                                                </div>
                                            </div>
                                        ) : (
                                            <div style={{ color: theme.colors.text.secondary }}>Click to select doctor</div>
                                        )}
                                    </SelectButtonWrapper>
                                    {errors.doctorId && <ErrorText>{errors.doctorId}</ErrorText>}
                                </Form.Item>
                            </FormFullWidthField>
                        </FormFieldsGrid>

                        {/* Room and Bed Selection */}
                        <FormSectionDivider />
                        <FormSectionTitle>Room & Bed Selection</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="roomId"
                                label="Room *"
                                rules={[{ required: true, message: 'Please select a room!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select Room"
                                    onChange={handleRoomChange}
                                    options={availableRooms.map((room) => ({
                                        value: room.id,
                                        label: `${room.roomNumber} - ${room.ward} (Floor ${room.floor}) - ${room.bedCapacity - (room.occupiedBeds || 0)} beds available`,
                                    }))}
                                />
                                {errors.roomId && <ErrorText>{errors.roomId}</ErrorText>}
                            </Form.Item>

                            <Form.Item
                                name="bedNumber"
                                label="Bed Number *"
                                rules={[{ required: true, message: 'Please select a bed!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder={selectedRoom ? 'Select Bed' : 'Select room first'}
                                    disabled={!selectedRoom}
                                    options={availableBeds.map((bed) => ({
                                        value: bed.bedNumber,
                                        label: `Bed ${bed.bedNumber}`,
                                    }))}
                                />
                                {errors.bedNumber && <ErrorText>{errors.bedNumber}</ErrorText>}
                                {selectedRoom && availableBeds.length === 0 && (
                                    <ErrorText>No available beds in this room</ErrorText>
                                )}
                            </Form.Item>

                            {selectedRoom && (
                                <Form.Item label="Room Charges">
                                    <Input
                                        size="large"
                                        value={`PKR ${(selectedRoom.pricePerDay || selectedRoom.roomChargesPerDay || 0).toLocaleString()}/day`}
                                        disabled
                                    />
                                </Form.Item>
                            )}
                        </FormFieldsGrid>

                        {/* Admission Date and Time */}
                        <FormSectionDivider />
                        <FormSectionTitle>Admission Details</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="admissionDate"
                                label="Admission Date *"
                                rules={[{ required: true, message: 'Please select admission date!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date"
                                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="admissionTime"
                                label="Admission Time *"
                                rules={[{ required: true, message: 'Please enter admission time!' }]}
                            >
                                <Input
                                    size="large"
                                    type="time"
                                    placeholder="Select time"
                                />
                            </Form.Item>

                            <Form.Item
                                name="estimatedDischargeDate"
                                label="Estimated Discharge Date"
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date (optional)"
                                    disabledDate={(current) => {
                                        const admissionDate = form.getFieldValue('admissionDate');
                                        if (admissionDate) {
                                            return current && current < dayjs(admissionDate);
                                        }
                                        return current && current < dayjs().startOf('day');
                                    }}
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        {/* Medical Information */}
                        <FormSectionDivider />
                        <SectionCard>
                            <SectionTitle>Medical Information</SectionTitle>
                            <FormFieldsGrid>
                                <FormFullWidthField>
                                    <Form.Item
                                        name="admissionReason"
                                        label="Admission Reason *"
                                        rules={[{ required: true, message: 'Please enter admission reason!' }]}
                                    >
                                        <AntdInput.TextArea
                                            rows={2}
                                            placeholder="Why is the patient being admitted?"
                                        />
                                    </Form.Item>
                                </FormFullWidthField>

                                <FormFullWidthField>
                                    <Form.Item
                                        name="diagnosis"
                                        label="Initial Diagnosis"
                                    >
                                        <AntdInput.TextArea
                                            rows={2}
                                            placeholder="Preliminary diagnosis (if any)"
                                        />
                                    </Form.Item>
                                </FormFullWidthField>
                            </FormFieldsGrid>
                        </SectionCard>

                        {/* Treatment Plan */}
                        <FormSectionDivider />
                        <SectionCard>
                            <SectionTitle>Initial Treatment Plan</SectionTitle>
                            <FormFieldsGrid>
                                <Form.Item
                                    name="treatmentType"
                                    label="Treatment Type"
                                >
                                    <Select
                                        size="large"
                                        placeholder="Select treatment type"
                                        options={TREATMENT_TYPES}
                                    />
                                </Form.Item>

                                <FormFullWidthField>
                                    <Form.Item
                                        name="treatmentDescription"
                                        label="Treatment Description"
                                    >
                                        <AntdInput.TextArea
                                            rows={2}
                                            placeholder="Describe the treatment plan..."
                                        />
                                    </Form.Item>
                                </FormFullWidthField>

                                <Form.Item
                                    name="treatmentMedications"
                                    label="Medications (if any)"
                                >
                                    <Input
                                        size="large"
                                        placeholder="e.g., Paracetamol, Amoxicillin"
                                    />
                                </Form.Item>
                            </FormFieldsGrid>
                        </SectionCard>

                        {/* Emergency Contact */}
                        <FormSectionDivider />
                        <SectionCard>
                            <SectionTitle>
                                <HiOutlineExclamationCircle style={{ color: theme.colors.error }} />
                                Emergency Contact *
                            </SectionTitle>
                            <FormFieldsGrid>
                                <Form.Item
                                    name="emergencyContactName"
                                    label="Contact Name *"
                                    rules={[{ required: true, message: 'Please enter contact name!' }]}
                                >
                                    <Input size="large" placeholder="Full name" />
                                </Form.Item>

                                <Form.Item
                                    name="emergencyContactPhone"
                                    label="Phone Number *"
                                    rules={[{ required: true, message: 'Please enter phone number!' }]}
                                >
                                    <Input size="large" placeholder="03XX-XXXXXXX" />
                                </Form.Item>

                                <Form.Item
                                    name="emergencyContactRelation"
                                    label="Relation *"
                                    rules={[{ required: true, message: 'Please enter relation!' }]}
                                >
                                    <Input size="large" placeholder="e.g., Father, Mother" />
                                </Form.Item>
                            </FormFieldsGrid>
                        </SectionCard>

                        {/* Advance Payment */}
                        <FormSectionDivider />
                        <FormSectionTitle>Financial Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="advancePayment"
                                label="Advance Payment (PKR) - Optional"
                            >
                                <Input
                                    size="large"
                                    type="number"
                                    placeholder="0"
                                    min="0"
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        {/* Additional Notes */}
                        <FormSectionDivider />
                        <FormFullWidthField>
                            <Form.Item
                                name="notes"
                                label="Additional Notes"
                            >
                                <AntdInput.TextArea
                                    rows={2}
                                    placeholder="Any additional information..."
                                />
                            </Form.Item>
                        </FormFullWidthField>

                        {errors.submit && (
                            <Alert
                                message={errors.submit}
                                type="error"
                                showIcon
                                style={{ marginBottom: theme.spacing.md }}
                            />
                        )}

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button type="default" onClick={onClose} size="large">
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                >
                                    Admit Patient
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Patient Selection Modal */}
            <PatientSelectionModal
                isOpen={showPatientModal}
                onClose={() => setShowPatientModal(false)}
                onSelect={handlePatientSelect}
            />

            {/* Doctor Selection Modal */}
            <DoctorSelectionModal
                isOpen={showDoctorModal}
                onClose={() => setShowDoctorModal(false)}
                onSelect={handleDoctorSelect}
            />
        </>
    );
};

export default AdmitPatientModal;

