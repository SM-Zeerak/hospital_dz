// Appointment form page - Patient selects doctor and books appointment

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Modal, Input as AntdInput, Space, Tag, Upload, Checkbox, Radio, Card, Descriptions, Tabs } from 'antd';
import { HiPlus, HiOutlineCalendar, HiOutlineClock, HiOutlineUser, HiOutlinePhone, HiOutlineMail, HiOutlineEye, HiOutlinePrinter } from 'react-icons/hi';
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
import { AppointmentContainer, AppointmentHeader, ActionBar, FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, FormActionsContainer, FormActionsSpace, DoctorPreviewCard, DoctorInfo, TimeSlotGrid, TimeSlotButton, PageTitle, PageSubtitle } from './style';
import { theme } from '@theme/theme';
import { fetchDoctors } from '@services/doctors.service';
import { fetchAppointments, createAppointment, fetchDoctorAvailability, fetchTimeSlots } from '@services/appointments.service';
import { fetchDoctorSchedules, createDoctorSchedule, updateDoctorSchedule, deleteDoctorSchedule } from '@services/doctorSchedules.service';
import { createPatient } from '@services/opdPatients.service';
import { useMessage } from '@context/MessageProvider';
import { useNotification } from '@context/NotificationProvider';
import PatientSelectionModal from '@components/forms/PatientSelectionModal';
import Text from '@components/ui/Text';

const appointmentSchema = z.object({
    doctorId: z.string().min(1, 'Doctor selection is required'),
    preferredDate: z.string().min(1, 'Preferred date is required'),
    selectedTimeSlot: z.string().min(1, 'Time slot is required'),
    patientId: z.union([z.string(), z.undefined()]).optional(),
    patientName: z.union([z.string(), z.undefined()]).optional(),
    patientPhone: z.union([z.string(), z.undefined()]).optional(),
    patientGender: z.union([z.string(), z.undefined()]).optional(),
    reasonForVisit: z.string().min(1, 'Reason for visit is required'),
}).refine((data) => {
    // If patientId is provided and not empty, patient is selected
    if (data.patientId) {
        const patientIdStr = String(data.patientId || '').trim();
        if (patientIdStr.length > 0) {
            return true;
        }
    }
    // If no patientId, then patientName, patientPhone, and patientGender are required for new patient
    const name = data.patientName ? String(data.patientName || '').trim() : '';
    const phone = data.patientPhone ? String(data.patientPhone || '') : '';
    const gender = data.patientGender ? String(data.patientGender || '') : '';
    
    return name.length > 0 && phone.length >= 10 && gender.length > 0;
}, {
    message: 'Please select a patient or provide patient information (name, phone, and gender)',
    path: ['patientName'],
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

const DAYS_OF_WEEK = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' },
];

const Appointments = () => {
    const [form] = Form.useForm();
    const [scheduleForm] = Form.useForm();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('appointments');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
    const [isNewPatient, setIsNewPatient] = useState(false);
    const queryClient = useQueryClient();
    const { showMessage } = useMessage();
    const { showNotification } = useNotification();

    const { data: doctorsData = [], isLoading: isLoadingDoctors } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    const { data: appointmentsDataRaw = [], isLoading: isLoadingAppointments } = useQuery({
        queryKey: ['appointments'],
        queryFn: fetchAppointments,
    });

    // Transform appointments data to match table format
    const appointmentsData = useMemo(() => {
        return appointmentsDataRaw.map((apt) => ({
            ...apt,
            appointmentId: apt.appointmentId || `#APT${apt.id?.slice(-8) || 'N/A'}`,
            appointmentDate: apt.appointmentDate || apt.preferredDate,
            appointmentTime: apt.appointmentTime || apt.selectedTimeSlot,
            type: apt.type || apt.appointmentType || 'consultation',
            status: apt.status || 'scheduled',
            patient: apt.patient || (apt.patientName ? {
                firstName: apt.patientName.split(' ')[0] || '',
                lastName: apt.patientName.split(' ').slice(1).join(' ') || '',
                phone: apt.patientPhone || '',
            } : null),
            doctor: apt.doctor || (apt.doctorName ? {
                firstName: apt.doctorName.replace('Dr. ', '').split(' ')[0] || '',
                lastName: apt.doctorName.replace('Dr. ', '').split(' ').slice(1).join(' ') || '',
                department: apt.doctorDepartment || 'general',
            } : null),
        }));
    }, [appointmentsDataRaw]);

    const { data: schedulesData = [], isLoading: isLoadingSchedules } = useQuery({
        queryKey: ['doctorSchedules'],
        queryFn: fetchDoctorSchedules,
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
        
        // Clear time slots when doctor changes - they will be updated by useEffect when date is selected
        setAvailableTimeSlots([]);
    };

    // Watch form values
    const selectedDoctorId = Form.useWatch('doctorId', form);
    const preferredDate = Form.useWatch('preferredDate', form);

    // Update time slots when doctor or date changes based on schedule
    useEffect(() => {
        if (selectedDoctorId && preferredDate) {
            // Format date if it's a dayjs object
            const dateString = preferredDate?.format ? preferredDate.format('YYYY-MM-DD') : preferredDate;
            if (schedulesData && schedulesData.length > 0 && dateString && appointmentsData) {
                fetchTimeSlots(selectedDoctorId, dateString, schedulesData, appointmentsData)
                    .then(setAvailableTimeSlots)
                    .catch((error) => {
                        console.error('Error fetching time slots:', error);
                        setAvailableTimeSlots([]);
                    });
            } else {
                setAvailableTimeSlots([]);
            }
        } else {
            setAvailableTimeSlots([]);
        }
    }, [selectedDoctorId, preferredDate, schedulesData, appointmentsData]);

    const createMutation = useMutation({
        mutationFn: createAppointment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['opdPatients'] });
            setIsModalOpen(false);
            form.resetFields();
            setSelectedDoctor(null);
            setSelectedPatient(null);
            setIsNewPatient(false);
            setSelectedTimeSlot(null);
            setAvailableTimeSlots([]);
            showNotification('success', 'Appointment Created', 'Appointment has been successfully created.');
        },
        onError: (error) => {
            showMessage('error', 'Failed to book appointment. Please try again.');
        },
    });

    const handleSubmit = async (values) => {
        try {
            let patientId = values.patientId;
            let patientName = values.patientName;
            let patientPhone = values.patientPhone;
            let patientGender = values.patientGender;

            // If creating a new patient, create it first
            if (isNewPatient && !selectedPatient) {
                try {
                    const newPatientData = {
                        firstName: values.patientName?.split(' ')[0] || values.patientName || '',
                        lastName: values.patientName?.split(' ').slice(1).join(' ') || '',
                        phone: values.patientPhone || '',
                        gender: values.patientGender || '',
                    };
                    
                    const newPatient = await createPatient(newPatientData);
                    patientId = newPatient.id;
                    patientName = `${newPatient.firstName} ${newPatient.lastName}`.trim();
                    patientPhone = newPatient.phone || '';
                    patientGender = newPatient.gender || '';
                    
                    // Update query cache
                    queryClient.invalidateQueries({ queryKey: ['opdPatients'] });
                } catch (error) {
                    console.error('Error creating patient:', error);
                    showMessage('error', 'Failed to create patient. Please try again.');
                    return;
                }
            } else if (selectedPatient && !isNewPatient) {
                // If patient is selected, use their data
                patientId = selectedPatient.id;
                patientName = `${selectedPatient.firstName} ${selectedPatient.lastName}`.trim();
                patientPhone = selectedPatient.phone || '';
                patientGender = selectedPatient.gender || '';
            }

            // Format date if it's a dayjs object
            const formattedValues = {
                ...values,
                patientId,
                patientName,
                patientPhone,
                patientGender,
                preferredDate: values.preferredDate?.format ? values.preferredDate.format('YYYY-MM-DD') : values.preferredDate,
            };
            
            // Get doctor name for display
            const doctor = doctorsData.find((doc) => doc.id === formattedValues.doctorId);
            const appointmentData = {
                ...formattedValues,
                doctorName: doctor ? `${doctor.firstName} ${doctor.lastName}` : 'N/A',
            };
            
            const validated = appointmentSchema.parse(appointmentData);
            createMutation.mutate(validated);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const fieldErrors = {};
                error.errors.forEach((err) => {
                    const fieldName = err.path[0];
                    if (!fieldErrors[fieldName]) {
                        fieldErrors[fieldName] = { errors: [] };
                    }
                    fieldErrors[fieldName].errors.push({ message: err.message });
                });
                form.setFields(fieldErrors);
            } else {
                console.error('Error submitting form:', error);
                showMessage('error', 'Failed to submit form. Please check all fields.');
            }
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
        setSelectedDoctor(null);
        setSelectedPatient(null);
        setIsNewPatient(false);
        setSelectedTimeSlot(null);
        setAvailableTimeSlots([]);
    };

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setIsNewPatient(false);
        form.setFieldsValue({
            patientId: patient.id,
            patientName: `${patient.firstName || ''} ${patient.lastName || ''}`.trim(),
            patientPhone: patient.phone || '',
            patientGender: patient.gender || '',
        });
    };

    const handleNewPatient = () => {
        setSelectedPatient(null);
        setIsNewPatient(true);
        form.setFieldsValue({
            patientId: undefined,
            patientName: '',
            patientPhone: '',
            patientGender: '',
        });
    };

    const handleRowClick = (record) => {
        navigate(`/appointments/${record.id}`, { state: { appointment: record } });
    };

    // Schedule management handlers
    const scheduleSchema = z.object({
        doctorId: z.string().min(1, 'Doctor selection is required'),
        dayOfWeek: z.string().min(1, 'Day of week is required'),
        startTime: z.string().min(1, 'Start time is required'),
        endTime: z.string().min(1, 'End time is required'),
        breakStartTime: z.string().optional(),
        breakEndTime: z.string().optional(),
        isAvailable: z.boolean().optional(),
        maxAppointments: z.string().min(1, 'Max appointments is required'),
        appointmentDuration: z.string().min(1, 'Appointment duration is required'),
    });

    const createScheduleMutation = useMutation({
        mutationFn: createDoctorSchedule,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorSchedules'] });
            setIsScheduleModalOpen(false);
            scheduleForm.resetFields();
            setEditingSchedule(null);
            showNotification('success', 'Schedule Created', 'Doctor schedule has been successfully created.');
        },
    });

    const updateScheduleMutation = useMutation({
        mutationFn: ({ id, data }) => updateDoctorSchedule(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorSchedules'] });
            setIsScheduleModalOpen(false);
            scheduleForm.resetFields();
            setEditingSchedule(null);
            showNotification('success', 'Schedule Updated', 'Doctor schedule has been successfully updated.');
        },
    });

    const deleteScheduleMutation = useMutation({
        mutationFn: deleteDoctorSchedule,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctorSchedules'] });
            showNotification('success', 'Schedule Deleted', 'Doctor schedule has been successfully deleted.');
        },
    });

    const handleScheduleSubmit = async (values) => {
        try {
            // Format time values if they are dayjs objects
            const formattedValues = {
                ...values,
                startTime: values.startTime?.format ? values.startTime.format('HH:mm') : values.startTime,
                endTime: values.endTime?.format ? values.endTime.format('HH:mm') : values.endTime,
                breakStartTime: values.breakStartTime?.format ? values.breakStartTime.format('HH:mm') : values.breakStartTime,
                breakEndTime: values.breakEndTime?.format ? values.breakEndTime.format('HH:mm') : values.breakEndTime,
            };
            
            // Get doctor name for display
            const doctor = doctorsData.find((doc) => doc.id === formattedValues.doctorId);
            const scheduleData = {
                ...formattedValues,
                doctorName: doctor ? `${doctor.firstName} ${doctor.lastName}` : 'N/A',
            };
            
            const validated = scheduleSchema.parse(scheduleData);
            if (editingSchedule) {
                updateScheduleMutation.mutate({ id: editingSchedule.id, data: validated });
            } else {
                createScheduleMutation.mutate(validated);
            }
        } catch (error) {
            if (error instanceof z.ZodError) {
                const fieldErrors = {};
                error.errors.forEach((err) => {
                    fieldErrors[err.path[0]] = { errors: [{ message: err.message }] };
                });
                scheduleForm.setFields(fieldErrors);
            }
        }
    };

    const handleScheduleCancel = () => {
        setIsScheduleModalOpen(false);
        scheduleForm.resetFields();
        setEditingSchedule(null);
    };

    const handleEditSchedule = (record) => {
        setEditingSchedule(record);
        scheduleForm.setFieldsValue({
            doctorId: record.doctorId,
            dayOfWeek: record.dayOfWeek,
            startTime: record.startTime ? dayjs(record.startTime, 'HH:mm') : null,
            endTime: record.endTime ? dayjs(record.endTime, 'HH:mm') : null,
            breakStartTime: record.breakStartTime ? dayjs(record.breakStartTime, 'HH:mm') : null,
            breakEndTime: record.breakEndTime ? dayjs(record.breakEndTime, 'HH:mm') : null,
            isAvailable: record.isAvailable,
            maxAppointments: record.maxAppointments.toString(),
            appointmentDuration: record.appointmentDuration.toString(),
        });
        setIsScheduleModalOpen(true);
    };

    const handleDeleteSchedule = (id) => {
        Modal.confirm({
            title: 'Delete Schedule',
            content: 'Are you sure you want to delete this schedule?',
            onOk: () => {
                deleteScheduleMutation.mutate(id);
            },
        });
    };

    const scheduleColumns = [
        {
            title: 'Doctor',
            dataIndex: 'doctorName',
            key: 'doctorName',
        },
        {
            title: 'Day',
            dataIndex: 'dayOfWeek',
            key: 'dayOfWeek',
            render: (day) => DAYS_OF_WEEK.find((d) => d.value === day)?.label || day,
        },
        {
            title: 'Start Time',
            dataIndex: 'startTime',
            key: 'startTime',
            render: (time) => time || 'N/A',
        },
        {
            title: 'End Time',
            dataIndex: 'endTime',
            key: 'endTime',
            render: (time) => time || 'N/A',
        },
        {
            title: 'Break Time',
            key: 'breakTime',
            render: (_, record) => {
                if (record.breakStartTime && record.breakEndTime) {
                    return `${record.breakStartTime} - ${record.breakEndTime}`;
                }
                return 'N/A';
            },
            responsive: ['lg'],
        },
        {
            title: 'Max Appointments',
            dataIndex: 'maxAppointments',
            key: 'maxAppointments',
            responsive: ['lg'],
        },
        {
            title: 'Duration (min)',
            dataIndex: 'appointmentDuration',
            key: 'appointmentDuration',
            responsive: ['md'],
        },
        {
            title: 'Status',
            dataIndex: 'isAvailable',
            key: 'isAvailable',
            render: (isAvailable) => (
                <Tag color={isAvailable ? 'green' : 'red'}>
                    {isAvailable ? 'Available' : 'Unavailable'}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button
                        type="link"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEditSchedule(record);
                        }}
                    >
                        Edit
                    </Button>
                    <Button
                        type="link"
                        danger
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSchedule(record.id);
                        }}
                    >
                        Delete
                    </Button>
                </Space>
            ),
        },
    ];

    const handleViewAppointment = (appointment) => {
        handleRowClick(appointment);
    };

    const handlePrintAppointment = (appointment) => {
        // TODO: Implement print functionality
        showNotification('info', 'Print', 'Print functionality will be implemented soon');
    };

    // Convert appointments to table format for TableContainer
    const appointmentTableColumns = [
        {
            title: 'Appointment ID',
            key: 'appointmentId',
            render: (_, record) => {
                const appointmentId = record.appointmentId || `#APT${record.id?.slice(-8) || 'N/A'}`;
                return <Text $fontWeight="600" $color={theme.colors.primary}>{appointmentId}</Text>;
            },
            responsive: ['md'],
        },
        {
            title: 'Patient',
            key: 'patient',
            render: (_, record) => {
                const patientName = record.patient
                    ? `${record.patient.firstName || ''} ${record.patient.lastName || ''}`.trim()
                    : record.patientName || 'N/A';
                const patientPhone = record.patient?.phone || record.patientPhone || '';
                return (
                    <div>
                        <Text $fontWeight="500" $color={theme.colors.text.primary}>{patientName}</Text>
                        {patientPhone && <Text $fontSize="12px" $color={theme.colors.text.secondary}>{patientPhone}</Text>}
                    </div>
                );
            },
        },
        {
            title: 'Doctor',
            key: 'doctor',
            render: (_, record) => {
                const doctorName = record.doctor
                    ? `Dr. ${record.doctor.firstName || ''} ${record.doctor.lastName || ''}`.trim()
                    : record.doctorName || 'N/A';
                return <Text $color={theme.colors.text.primary}>{doctorName}</Text>;
            },
            responsive: ['md'],
        },
        {
            title: 'Date',
            key: 'date',
            render: (_, record) => {
                const date = record.appointmentDate || record.preferredDate;
                if (!date) return 'N/A';
                return dayjs(date).format('MMM DD, YYYY');
            },
            responsive: ['lg'],
        },
        {
            title: 'Time',
            key: 'time',
            render: (_, record) => {
                const time = record.appointmentTime || record.selectedTimeSlot;
                if (!time) return 'N/A';
                if (time.includes('AM') || time.includes('PM')) {
                    return time;
                }
                if (time.includes(':')) {
                    const [hours, minutes] = time.split(':');
                    const hour = parseInt(hours);
                    const ampm = hour >= 12 ? 'PM' : 'AM';
                    const hour12 = hour % 12 || 12;
                    return `${hour12}:${minutes} ${ampm}`;
                }
                return time;
            },
        },
        {
            title: 'Type',
            key: 'type',
            render: (_, record) => {
                const type = record.type || record.appointmentType;
                if (!type) return 'N/A';
                const typeMap = {
                    new_visit: 'New Visit',
                    follow_up: 'Follow-up',
                    emergency: 'Emergency',
                    consultation: 'Consultation',
                };
                return <span>{typeMap[type] || type}</span>;
            },
            responsive: ['lg'],
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                const status = record.status || 'scheduled';
                const statusColors = {
                    scheduled: 'blue',
                    confirmed: 'green',
                    completed: 'default',
                    cancelled: 'red',
                    pending: 'orange',
                };
                const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
                return <Tag color={statusColors[status?.toLowerCase()] || 'default'}>{statusLabel}</Tag>;
            },
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="text"
                        icon={<HiOutlineEye />}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleViewAppointment(record);
                        }}
                        title="View"
                    />
                    <Button
                        type="text"
                        icon={<HiOutlinePrinter />}
                        onClick={(e) => {
                            e.stopPropagation();
                            handlePrintAppointment(record);
                        }}
                        title="Print"
                    />
                </Space>
            ),
        },
    ];

    const tabItems = [
        {
            key: 'appointments',
            label: 'Appointments',
            children: (
                <>
                    <Container $marginTop={24}>
                        {isLoadingAppointments ? (
                            <Container $textAlign="center" $padding={theme.spacing.xl}>
                                <Text>Loading appointments...</Text>
                            </Container>
                        ) : (
                            <TableContainer
                                title="Appointments"
                                showSearch={true}
                                searchPlaceholder="Search appointments by ID, patient name, doctor..."
                                dataSource={appointmentsData}
                                columns={appointmentTableColumns}
                                rowKey={(record) => record.id || record.appointmentId || Math.random()}
                                loading={isLoadingAppointments}
                                onRow={(record) => ({
                                    onClick: () => handleViewAppointment(record),
                                    style: { cursor: 'pointer' },
                                })}
                                pagination={{
                                    pageSize: 10,
                                    showSizeChanger: true,
                                    showQuickJumper: true,
                                    showTotal: (total) => `Total ${total} appointments`,
                                    responsive: true,
                                }}
                            />
                        )}
                    </Container>
                </>
            ),
        },
        {
            key: 'schedules',
            label: 'Doctor Schedules',
            children: (
                <>
                    <Container $marginTop={24}>
                        <TableContainer
                            title="Doctor Schedules"
                            showSearch={true}
                            searchPlaceholder="Search schedules by doctor name, day..."
                            dataSource={schedulesData}
                            columns={scheduleColumns}
                            rowKey="id"
                            loading={isLoadingSchedules}
                            pagination={{
                                pageSize: 10,
                                showSizeChanger: false,
                                showQuickJumper: false,
                                responsive: true,
                            }}
                        />
                    </Container>
                </>
            ),
        },
    ];

    return (
        <AppointmentContainer>
            <AppointmentHeader>
                <Container $display="flex" $flexDirection="column">
                    <PageTitle>Appointments</PageTitle>
                    <PageSubtitle>Manage patient appointments and scheduling</PageSubtitle>
                </Container>
                <ActionBar>
                    {activeTab === 'appointments' ? (
                        <Button
                            type="primary"
                            icon={<HiPlus />}
                            onClick={() => setIsModalOpen(true)}
                            size="large"
                        >
                            Create Appointment
                        </Button>
                    ) : (
                        <Button
                            type="primary"
                            icon={<HiPlus />}
                            onClick={() => {
                                setEditingSchedule(null);
                                scheduleForm.resetFields();
                                setIsScheduleModalOpen(true);
                            }}
                            size="large"
                        >
                            Create Schedule
                        </Button>
                    )}
                </ActionBar>
            </AppointmentHeader>

            <Container $marginTop={24}>
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={tabItems}
                    size="large"
                />
            </Container>

            {/* Create Appointment Modal */}
            <Modal
                title="Create Appointment"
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
                        <FormSectionTitle>Doctor & Date Selection</FormSectionTitle>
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

                            <Form.Item
                                name="preferredDate"
                                label="Appointment Date"
                                rules={[{ required: true, message: 'Please select appointment date!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    placeholder="Select date"
                                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                                />
                            </Form.Item>

                            {availableTimeSlots.length > 0 ? (
                                <FormFullWidthField>
                                    <Form.Item
                                        name="selectedTimeSlot"
                                        label="Available Time Slots (Based on Doctor Schedule)"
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
                            ) : selectedDoctorId && preferredDate ? (
                                <FormFullWidthField>
                                    <Form.Item label="Available Time Slots">
                                        <Container $padding={theme.spacing.md}>
                                            <Text $color={theme.colors.text.secondary}>
                                                No available time slots for this doctor on the selected date. Please select a different date or doctor.
                                            </Text>
                                        </Container>
                                    </Form.Item>
                                </FormFullWidthField>
                            ) : null}
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Appointment Details</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="type"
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
                                name="mode"
                                label="Appointment Mode"
                                rules={[{ required: true, message: 'Please select appointment mode!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select appointment mode"
                                    options={APPOINTMENT_MODES}
                                />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormSectionDivider />
                        <FormSectionTitle>Patient Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <FormFullWidthField>
                                <Form.Item
                                    name="patientId"
                                    label="Select Patient"
                                    rules={[
                                        {
                                            validator: (_, value) => {
                                                if (!value || value === 'new') {
                                                    if (!isNewPatient) {
                                                        return Promise.reject(new Error('Please select a patient or add a new one!'));
                                                    }
                                                }
                                                return Promise.resolve();
                                            },
                                        },
                                    ]}
                                >
                                    <Container $display="flex" $gap={theme.spacing.sm}>
                                        <Button
                                            type={selectedPatient ? 'default' : 'primary'}
                                            onClick={() => setIsPatientModalOpen(true)}
                                            size="large"
                                            style={{ flex: 1 }}
                                        >
                                            {selectedPatient
                                                ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
                                                : 'Select Patient'}
                                        </Button>
                                        <Button
                                            type={isNewPatient ? 'primary' : 'default'}
                                            onClick={handleNewPatient}
                                            size="large"
                                        >
                                            Add New
                                        </Button>
                                    </Container>
                                </Form.Item>
                            </FormFullWidthField>

                            {isNewPatient ? (
                                <>
                                    <Form.Item
                                        name="patientName"
                                        label="Patient Name"
                                        rules={[{ required: true, message: 'Please input patient name!' }]}
                                    >
                                        <Input size="large" placeholder="Enter patient name" />
                                    </Form.Item>

                                    <Form.Item
                                        name="patientPhone"
                                        label="Phone Number"
                                        rules={[{ required: true, message: 'Please input phone number!' }]}
                                    >
                                        <Input size="large" placeholder="Enter phone number" />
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
                                            {selectedPatient.firstName} {selectedPatient.lastName} - {selectedPatient.phone || 'N/A'} ({selectedPatient.patientId || 'N/A'})
                                        </Text>
                                    </Container>
                                </FormFullWidthField>
                            ) : null}

                            <FormFullWidthField>
                                <Form.Item
                                    name="reasonForVisit"
                                    label="Reason for Visit"
                                    rules={[{ required: true, message: 'Please input reason for visit!' }]}
                                >
                                    <Input size="large" placeholder="Enter reason for visit" />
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
                                    Create Appointment
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Patient Selection Modal */}
            <PatientSelectionModal
                isOpen={isPatientModalOpen}
                onClose={() => setIsPatientModalOpen(false)}
                onSelect={handlePatientSelect}
                selectedPatientId={selectedPatient?.id}
            />

            {/* Doctor Schedule Modal */}
            <Modal
                title={editingSchedule ? 'Edit Doctor Schedule' : 'Create Doctor Schedule'}
                open={isScheduleModalOpen}
                onCancel={handleScheduleCancel}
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
                        form={scheduleForm}
                        layout="vertical"
                        onFinish={handleScheduleSubmit}
                        autoComplete="off"
                        scrollToFirstError
                    >
                        <FormSectionTitle>Schedule Information</FormSectionTitle>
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
                                    />
                                </Form.Item>
                            </FormFullWidthField>

                            <Form.Item
                                name="dayOfWeek"
                                label="Day of Week"
                                rules={[{ required: true, message: 'Please select day of week!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select day"
                                    options={DAYS_OF_WEEK}
                                />
                            </Form.Item>

                            <Form.Item
                                name="startTime"
                                label="Start Time"
                                rules={[{ required: true, message: 'Please select start time!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    picker="time"
                                    format="HH:mm"
                                    placeholder="Select start time"
                                />
                            </Form.Item>

                            <Form.Item
                                name="endTime"
                                label="End Time"
                                rules={[{ required: true, message: 'Please select end time!' }]}
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    picker="time"
                                    format="HH:mm"
                                    placeholder="Select end time"
                                />
                            </Form.Item>

                            <Form.Item
                                name="breakStartTime"
                                label="Break Start Time (Optional)"
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    picker="time"
                                    format="HH:mm"
                                    placeholder="Select break start time"
                                />
                            </Form.Item>

                            <Form.Item
                                name="breakEndTime"
                                label="Break End Time (Optional)"
                            >
                                <DatePicker
                                    $width="100%"
                                    size="large"
                                    picker="time"
                                    format="HH:mm"
                                    placeholder="Select break end time"
                                />
                            </Form.Item>

                            <Form.Item
                                name="maxAppointments"
                                label="Max Appointments"
                                rules={[{ required: true, message: 'Please input max appointments!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter max appointments" />
                            </Form.Item>

                            <Form.Item
                                name="appointmentDuration"
                                label="Appointment Duration (minutes)"
                                rules={[{ required: true, message: 'Please input appointment duration!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter duration in minutes" />
                            </Form.Item>

                            <Form.Item
                                name="isAvailable"
                                valuePropName="checked"
                                initialValue={true}
                            >
                                <Checkbox>Available</Checkbox>
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button type="default" onClick={handleScheduleCancel} size="large">
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={createScheduleMutation.isPending || updateScheduleMutation.isPending}
                                >
                                    {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </AppointmentContainer>
    );
};

export default Appointments;

