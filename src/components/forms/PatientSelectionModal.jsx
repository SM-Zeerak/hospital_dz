// Patient selection modal for appointment form

import { useState, useEffect, useMemo } from 'react';
import { Modal, Input as AntdInput } from 'antd';
import { HiOutlineSearch, HiOutlineUser, HiOutlinePhone, HiOutlineX, HiPlus } from 'react-icons/hi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import DatePicker from '@components/ui/DatePicker';
import FormWrapper from '@components/ui/FormWrapper';
import { Form } from 'antd';
import { z } from 'zod';
import { fetchOPDPatients, createPatient } from '@services/opdPatients.service';
import { theme } from '@theme/theme';
import { FormSectionTitle, FormFieldsGrid, FormFullWidthField, FormActionsContainer, FormActionsSpace } from '@modules/inside/style';

const GENDER_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

const patientSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    gender: z.string().min(1, 'Gender is required'),
});

const PatientSelectionModal = ({ isOpen, onClose, onSelect, selectedPatientId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddPatient, setShowAddPatient] = useState(false);
    const [form] = Form.useForm();
    const queryClient = useQueryClient();

    const { data: patientsData = [], isLoading } = useQuery({
        queryKey: ['opdPatients'],
        queryFn: fetchOPDPatients,
        enabled: isOpen,
    });

    const createPatientMutation = useMutation({
        mutationFn: createPatient,
        onSuccess: (newPatient) => {
            queryClient.invalidateQueries({ queryKey: ['opdPatients'] });
            setShowAddPatient(false);
            form.resetFields();
            onSelect(newPatient);
            onClose();
        },
    });

    // Filter patients based on search term
    const filteredPatients = useMemo(() => {
        if (!searchTerm.trim()) {
            return patientsData.slice(0, 50); // Show first 50 by default
        }

        const searchLower = searchTerm.toLowerCase();
        return patientsData.filter((patient) => {
            const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
            const phone = patient.phone?.toLowerCase() || '';
            const cnic = patient.cnic?.toLowerCase() || '';
            const patientId = patient.patientId?.toLowerCase() || '';

            return (
                fullName.includes(searchLower) ||
                phone.includes(searchLower) ||
                cnic.includes(searchLower) ||
                patientId.includes(searchLower)
            );
        });
    }, [searchTerm, patientsData]);

    const handleSelectPatient = (patient) => {
        onSelect(patient);
        onClose();
    };

    const handleAddPatient = async (values) => {
        try {
            const validated = patientSchema.parse(values);
            createPatientMutation.mutate(validated);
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

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'N/A';
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return age;
    };

    return (
        <>
            <Modal
                title="Select Patient"
                open={isOpen && !showAddPatient}
                onCancel={onClose}
                footer={null}
                width={800}
                destroyOnClose
                styles={{
                    body: {
                        padding: theme.spacing.lg,
                        maxHeight: 'calc(100vh - 200px)',
                        overflowY: 'auto',
                    },
                }}
            >
                <div style={{ marginBottom: theme.spacing.md }}>
                    <div style={{ position: 'relative' }}>
                        <HiOutlineSearch
                            style={{
                                position: 'absolute',
                                left: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                zIndex: 10,
                                color: theme.colors.text.secondary,
                                fontSize: '20px',
                                pointerEvents: 'none',
                            }}
                        />
                        <Input
                            size="large"
                            placeholder="Search by name, phone, CNIC, or patient ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            $paddingLeft="40px"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: theme.colors.text.secondary,
                                }}
                            >
                                <HiOutlineX style={{ fontSize: '18px' }} />
                            </button>
                        )}
                    </div>
                </div>

                <div style={{ marginBottom: theme.spacing.md, fontSize: '14px', color: theme.colors.text.secondary }}>
                    {searchTerm ? (
                        <>Showing {filteredPatients.length} result{filteredPatients.length !== 1 ? 's' : ''}</>
                    ) : (
                        <>Showing {Math.min(patientsData.length, 50)} of {patientsData.length} patients</>
                    )}
                </div>

                <div
                    style={{
                        border: `1px solid ${theme.colors.border}`,
                        borderRadius: theme.borderRadius.md,
                        maxHeight: '400px',
                        overflowY: 'auto',
                    }}
                >
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: theme.spacing.xl, color: theme.colors.text.secondary }}>
                            Loading patients...
                        </div>
                    ) : filteredPatients.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: theme.spacing.xl }}>
                            <HiOutlineUser style={{ fontSize: '48px', color: theme.colors.text.secondary, marginBottom: theme.spacing.md }} />
                            <p style={{ fontWeight: 500, marginBottom: theme.spacing.xs, color: theme.colors.text.primary }}>
                                No patients found
                            </p>
                            {searchTerm && (
                                <>
                                    <p style={{ fontSize: '14px', color: theme.colors.text.secondary, marginBottom: theme.spacing.md }}>
                                        No results for "{searchTerm}"
                                    </p>
                                    <Button
                                        type="primary"
                                        icon={<HiPlus />}
                                        onClick={() => setShowAddPatient(true)}
                                    >
                                        Add New Patient
                                    </Button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div>
                            {filteredPatients.map((patient) => (
                                <button
                                    key={patient.id}
                                    onClick={() => handleSelectPatient(patient)}
                                    style={{
                                        width: '100%',
                                        padding: theme.spacing.md,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        background: selectedPatientId === patient.id ? theme.colors.primary + '10' : 'transparent',
                                        border: 'none',
                                        borderBottom: `1px solid ${theme.colors.border}`,
                                        cursor: 'pointer',
                                        transition: 'background 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (selectedPatientId !== patient.id) {
                                            e.currentTarget.style.background = theme.colors.background.light;
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (selectedPatientId !== patient.id) {
                                            e.currentTarget.style.background = 'transparent';
                                        }
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
                                        <div
                                            style={{
                                                padding: theme.spacing.sm,
                                                background: theme.colors.primary + '20',
                                                borderRadius: theme.borderRadius.md,
                                            }}
                                        >
                                            <HiOutlineUser style={{ fontSize: '20px', color: theme.colors.primary }} />
                                        </div>
                                        <div style={{ textAlign: 'left' }}>
                                            <h3 style={{ fontWeight: 600, margin: 0, marginBottom: '4px', color: theme.colors.text.primary }}>
                                                {patient.firstName} {patient.lastName}
                                            </h3>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm, marginBottom: '4px' }}>
                                                <span style={{ fontSize: '14px', color: theme.colors.text.secondary, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <HiOutlinePhone style={{ fontSize: '14px' }} />
                                                    {patient.phone}
                                                </span>
                                                {patient.cnic && (
                                                    <>
                                                        <span style={{ fontSize: '12px', color: theme.colors.text.secondary }}>•</span>
                                                        <span style={{ fontSize: '14px', color: theme.colors.text.secondary }}>
                                                            CNIC: {patient.cnic}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                                                <span style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                                                    ID: {patient.patientId}
                                                </span>
                                                <span style={{ fontSize: '12px', color: theme.colors.text.secondary }}>•</span>
                                                <span style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                                                    {calculateAge(patient.dateOfBirth)} years, {patient.gender}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {selectedPatientId === patient.id && (
                                        <span style={{ color: theme.colors.primary, fontWeight: 500, fontSize: '14px' }}>Selected</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {!isLoading && filteredPatients.length > 0 && (
                    <div style={{ marginTop: theme.spacing.md, paddingTop: theme.spacing.md, borderTop: `1px solid ${theme.colors.border}` }}>
                        <Button
                            type="default"
                            icon={<HiPlus />}
                            onClick={() => setShowAddPatient(true)}
                            style={{ width: '100%' }}
                        >
                            Can't find patient? Add new patient
                        </Button>
                    </div>
                )}
            </Modal>

            {/* Add Patient Modal */}
            <Modal
                title="Add New Patient"
                open={showAddPatient}
                onCancel={() => {
                    setShowAddPatient(false);
                    form.resetFields();
                }}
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
                        onFinish={handleAddPatient}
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
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setShowAddPatient(false);
                                        form.resetFields();
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={createPatientMutation.isPending}
                                >
                                    Add Patient
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </>
    );
};

export default PatientSelectionModal;

