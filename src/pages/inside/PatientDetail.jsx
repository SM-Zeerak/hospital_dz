// Patient detail page with billing, discharge, and print functionality

import { useState, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button, Tag, Modal, Form, Input as AntdInput, Space, Divider, Tabs, Timeline, Card, InputNumber, Dropdown, Menu } from 'antd';
import { HiArrowLeft, HiPrinter, HiPlus, HiOutlineTrendingUp, HiOutlineDocumentText, HiOutlineCalendar, HiOutlineUser, HiOutlineCurrencyDollar, HiChevronDown, HiOutlineCollection } from 'react-icons/hi';
import { MdOutlineMedicalServices } from 'react-icons/md';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import dayjs from 'dayjs';
import { StaffContainer, StaffHeader, ActionBar, DetailContainer, ErrorMessage, FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, FormActionsContainer, FormActionsSpace, BillingActionsContainer, BillSummaryContainer, BillSummaryLeft, BillSummaryRight, BillSummaryText, BillSummaryNet } from './style';
import { ROOM_TYPES } from './RoomManagement';
import { theme, responsive } from '@theme/theme';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import FormWrapper from '@components/ui/FormWrapper';
import Container from '@components/ui/Container';
import Table from '@components/ui/Table';
import TableContainer from '@components/ui/TableContainer';
import { fetchDoctors } from '@services/doctors.service';
import { getPatientById } from '@services/opdPatients.service';
import { fetchAppointments } from '@services/appointments.service';
import { getAdmissionById, recordVitals, addClinicalNote } from '@services/ipdPatients.service';
import { useMessage } from '@context/MessageProvider';
import { printThermalReceipt } from '@utils/printHelpers';

const billingItemSchema = z.object({
    type: z.string().min(1, 'Type is required'),
    name: z.string().min(1, 'Name is required'),
    unitPrice: z.string().min(1, 'Unit price is required'),
    quantity: z.string().min(1, 'Quantity is required'),
    tax: z.string().optional(),
    discount: z.string().optional(),
});

const BILLING_ITEM_TYPES = [
    { value: 'nursing', label: 'Nursing Charges' },
    { value: 'bed', label: 'Bed Charges' },
    { value: 'registration', label: 'IP Registration' },
    { value: 'doctor', label: 'Daily Doctor Charges' },
    { value: 'visiting_doctor', label: 'Visiting Doctor Charges' },
    { value: 'consultation', label: 'Consultation' },
    { value: 'operation', label: 'Operation Theatre Charges' },
    { value: 'consumables', label: 'Hospital Consumables' },
    { value: 'investigation', label: 'Investigation' },
    { value: 'medicine', label: 'Medicine' },
    { value: 'other', label: 'Other' },
];

const PatientDetail = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const room = location.state?.room;
    const patientFromState = location.state?.patient;
    const [billingForm] = Form.useForm();
    const [advanceForm] = Form.useForm();
    const [paymentForm] = Form.useForm();
    const [refundForm] = Form.useForm();
    const [vitalForm] = Form.useForm();
    const [noteForm] = Form.useForm();

    const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
    const [isVitalModalOpen, setIsVitalModalOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState(location.state?.targetTab || 'clinical');

    const { showMessage } = useMessage();
    const queryClient = useQueryClient();

    // Determine if this is an OPD patient or IPD patient (room)
    const isOPDPatient = !room && (!!patientFromState || !!id);

    // Fetch OPD patient data if needed
    const { data: opdPatient, isLoading: isLoadingPatient, error: patientError } = useQuery({
        queryKey: ['opdPatient', id],
        queryFn: () => getPatientById(id),
        enabled: Boolean(isOPDPatient && !patientFromState && !!id),
    });

    // Fetch fresh IPD admission data if it's an IPD patient
    const { data: ipdAdmission, isLoading: isLoadingIPD } = useQuery({
        queryKey: ['ipdAdmission', room?.id || id],
        queryFn: () => getAdmissionById(room?.id || id),
        enabled: Boolean(!isOPDPatient || (id && room)),
    });

    // Use latest data
    const activeAdmission = ipdAdmission || room;
    const patientData = patientFromState || opdPatient || activeAdmission?.patient || null;

    const { data: doctorsData = [] } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    // Fetch appointments for OPD patient
    const { data: appointmentsData = [] } = useQuery({
        queryKey: ['appointments'],
        queryFn: fetchAppointments,
        enabled: Boolean(isOPDPatient),
    });

    // Filter appointments for this patient
    const patientAppointments = useMemo(() => {
        if (!isOPDPatient || !patientData) return [];
        const patientName = `${patientData.firstName} ${patientData.lastName}`;
        return appointmentsData.filter((apt) => {
            return apt.patientName === patientName ||
                (apt.patient && apt.patient.firstName === patientData.firstName && apt.patient.lastName === patientData.lastName) ||
                apt.patientId === patientData.id ||
                apt.patient?.id === patientData.id;
        });
    }, [appointmentsData, patientData, isOPDPatient]);

    // Mock billing items - Replace with actual API call
    const [billingItems, setBillingItems] = useState([
        {
            id: '1',
            type: 'nursing',
            name: 'Nursing Charges - Deluxe',
            unitPrice: 500,
            quantity: 1,
            tax: 0,
            discount: 0,
            total: 500,
        },
        {
            id: '2',
            type: 'bed',
            name: 'Bed Charges - Deluxe',
            unitPrice: 3000,
            quantity: 3,
            tax: 0,
            discount: 0,
            total: 9000,
        },
    ]);

    const [advances, setAdvances] = useState(room?.advanceAmount ? [{ id: '1', amount: parseFloat(room.advanceAmount), date: room.admissionDate }] : []);
    const [payments, setPayments] = useState([]);
    const [refunds, setRefunds] = useState([]);
    const [discount, setDiscount] = useState(0);

    // Calculate bill totals
    const billSummary = useMemo(() => {
        const billed = billingItems.reduce((sum, item) => sum + (item.total || 0), 0);
        const totalAdvance = advances.reduce((sum, adv) => sum + (adv.amount || 0), 0);
        const totalPayment = payments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
        const totalRefund = refunds.reduce((sum, ref) => sum + (ref.amount || 0), 0);
        const net = billed - discount - totalAdvance - totalPayment + totalRefund;

        return {
            billed,
            discount,
            advance: totalAdvance,
            paid: totalPayment,
            refunds: totalRefund,
            net,
        };
    }, [billingItems, discount, advances, payments, refunds]);

    // Get doctor name if referredBy is a doctor ID
    const getDoctorName = (doctorId) => {
        if (!doctorId) return 'N/A';
        const doctor = doctorsData.find((doc) => doc.id === doctorId);
        if (doctor) {
            return `${doctor.firstName} ${doctor.lastName}${doctor.specialization ? ` - ${doctor.specialization}` : ''}`;
        }
        return doctorId;
    };

    const handleAddBillingItem = (values) => {
        const unitPrice = parseFloat(values.unitPrice) || 0;
        const quantity = parseFloat(values.quantity) || 1;
        const tax = parseFloat(values.tax) || 0;
        const itemDiscount = parseFloat(values.discount) || 0;
        const subtotal = unitPrice * quantity;
        const taxAmount = (subtotal * tax) / 100;
        const total = subtotal + taxAmount - itemDiscount;

        const newItem = {
            id: Date.now().toString(),
            type: values.type,
            name: values.name,
            unitPrice,
            quantity,
            tax,
            discount: itemDiscount,
            total,
        };

        setBillingItems([...billingItems, newItem]);
        setIsBillingModalOpen(false);
        billingForm.resetFields();
    };

    const handleAddAdvance = (values) => {
        const newAdvance = {
            id: Date.now().toString(),
            amount: parseFloat(values.amount) || 0,
            date: values.date || dayjs().format('YYYY-MM-DD'),
            paymentMode: values.paymentMode || 'Cash',
        };
        setAdvances([...advances, newAdvance]);
        setIsAdvanceModalOpen(false);
        advanceForm.resetFields();
    };

    const handleAddPayment = (values) => {
        const newPayment = {
            id: Date.now().toString(),
            amount: parseFloat(values.amount) || 0,
            date: values.date || dayjs().format('YYYY-MM-DD'),
            paymentMode: values.paymentMode || 'Cash',
        };
        setPayments([...payments, newPayment]);
        setIsPaymentModalOpen(false);
        paymentForm.resetFields();
    };

    const handleAddRefund = (values) => {
        const newRefund = {
            id: Date.now().toString(),
            amount: parseFloat(values.amount) || 0,
            date: values.date || dayjs().format('YYYY-MM-DD'),
            reason: values.reason || '',
        };
        setRefunds([...refunds, newRefund]);
        setIsRefundModalOpen(false);
        refundForm.resetFields();
    };

    const handleAddDiscount = (values) => {
        setDiscount(parseFloat(values.amount) || 0);
        setIsDiscountModalOpen(false);
    };

    const recordVitalsMutation = useMutation({
        mutationFn: (data) => recordVitals(activeAdmission.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ipdAdmission', activeAdmission.id] });
            setIsVitalModalOpen(false);
            vitalForm.resetFields();
            showMessage('success', 'Vitals recorded successfully.');
        }
    });

    const addNoteMutation = useMutation({
        mutationFn: (data) => addClinicalNote(activeAdmission.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ipdAdmission', activeAdmission.id] });
            setIsNoteModalOpen(false);
            noteForm.resetFields();
            showMessage('success', 'Clinical note added successfully.');
        }
    });

    const handleDischarge = () => {
        Modal.confirm({
            title: 'Discharge Patient',
            content: 'Are you sure you want to discharge this patient? This action cannot be undone.',
            onOk: () => {
                // Handle discharge logic
                console.log('Discharging patient...');
                showMessage('success', 'Patient discharge initiated.');
            },
        });
    };

    const handlePrint = (type) => {
        const title = type === 'advance' ? 'Advance Receipt' : type === 'bill' ? 'IPD Bill' : 'Payment Receipt';

        printThermalReceipt({
            title,
            patientName: activeAdmission.patientName || `${activeAdmission.patient?.firstName} ${activeAdmission.patient?.lastName}`,
            patientId: activeAdmission.patientId || activeAdmission.patient?.patientId,
            roomNumber: `${activeAdmission.roomNumber} (${activeAdmission.roomType || activeAdmission.room?.type})`,
            doctorName: activeAdmission.doctorName || getDoctorName(activeAdmission.doctorId),
            items: type === 'bill' ? billingItems : [],
            summary: billSummary,
            type
        });
    };

    const billingColumns = [
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => BILLING_ITEM_TYPES.find((t) => t.value === type)?.label || type,
        },
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Unit Price',
            dataIndex: 'unitPrice',
            key: 'unitPrice',
            render: (price) => `Rs. ${price}`,
        },
        {
            title: 'Qty',
            dataIndex: 'quantity',
            key: 'quantity',
        },
        {
            title: 'Tax %',
            dataIndex: 'tax',
            key: 'tax',
            render: (tax) => `${tax}%`,
        },
        {
            title: 'Discount',
            dataIndex: 'discount',
            key: 'discount',
            render: (discount) => `Rs. ${discount}`,
        },
        {
            title: 'Amount',
            dataIndex: 'total',
            key: 'total',
            render: (total) => `Rs. ${total}`,
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button
                    type="link"
                    danger
                    onClick={() => setBillingItems(billingItems.filter((item) => item.id !== record.id))}
                >
                    Remove
                </Button>
            ),
        },
    ];

    // Loading state
    if (isOPDPatient && isLoadingPatient) {
        return (
            <StaffContainer>
                <div style={{ textAlign: 'center', padding: '48px' }}>Loading patient details...</div>
            </StaffContainer>
        );
    }

    // Error state
    if (isOPDPatient && patientError) {
        return (
            <StaffContainer>
                <ErrorMessage>Patient not found</ErrorMessage>
                <Button onClick={() => navigate('/patients')}>Back to Patients</Button>
            </StaffContainer>
        );
    }

    // No patient or room found
    if (!activeAdmission && !patientData) {
        return (
            <StaffContainer>
                <ErrorMessage>Patient not found</ErrorMessage>
                <Button onClick={() => navigate('/patients')}>Back to Patients</Button>
            </StaffContainer>
        );
    }

    // OPD Patient View
    if (isOPDPatient && patientData) {
        const appointmentColumns = [
            {
                title: 'Appointment ID',
                key: 'appointmentId',
                render: (_, record) => {
                    const appointmentId = record.appointmentId || `#APT${record.id?.slice(-8) || 'N/A'}`;
                    return <span style={{ fontWeight: 600, color: theme.colors.primary }}>{appointmentId}</span>;
                },
            },
            {
                title: 'Doctor',
                key: 'doctor',
                render: (_, record) => {
                    const doctorName = record.doctor
                        ? `Dr. ${record.doctor.firstName || ''} ${record.doctor.lastName || ''}`.trim()
                        : record.doctorName || 'N/A';
                    return <span>{doctorName}</span>;
                },
            },
            {
                title: 'Date',
                key: 'date',
                render: (_, record) => {
                    const date = record.appointmentDate || record.preferredDate;
                    if (!date) return 'N/A';
                    return dayjs(date).format('MMM DD, YYYY');
                },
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
        ];

        return (
            <StaffContainer>
                <StaffHeader>
                    <ActionBar>
                        <Space>
                            <Button
                                icon={<HiArrowLeft />}
                                onClick={() => navigate('/patients')}
                                size="large"
                            >
                                Back to Patients
                            </Button>
                        </Space>
                    </ActionBar>
                </StaffHeader>

                <Container $marginTop={24}>
                    <DetailContainer>
                        <Descriptions
                            title={`${patientData.firstName} ${patientData.lastName} / ${patientData.patientId || 'N/A'}`}
                            column={2}
                            bordered
                            style={{
                                background: theme.colors.background.default,
                                padding: theme.spacing.lg,
                                borderRadius: theme.borderRadius.md,
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                                marginBottom: theme.spacing.lg,
                            }}
                        >
                            <Descriptions.Item label="Patient ID">
                                {patientData.patientId || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Phone">
                                {patientData.phone || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Gender">
                                {patientData.gender ? patientData.gender.charAt(0).toUpperCase() + patientData.gender.slice(1) : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Date of Birth">
                                {patientData.dateOfBirth ? dayjs(patientData.dateOfBirth).format('MMM DD, YYYY') : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Age">
                                {patientData.dateOfBirth ? `${dayjs().diff(dayjs(patientData.dateOfBirth), 'year')} years` : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Email">
                                {patientData.email || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="CNIC">
                                {patientData.cnic || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Address" span={2}>
                                {patientData.address || 'N/A'}
                            </Descriptions.Item>
                        </Descriptions>
                    </DetailContainer>
                </Container>

                <Container $marginTop={24}>
                    <TableContainer
                        title="Appointments"
                        showSearch={false}
                        dataSource={patientAppointments}
                        columns={appointmentColumns}
                        rowKey={(record) => record.id || record.appointmentId || Math.random()}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                        }}
                    />
                </Container>
            </StaffContainer>
        );
    }

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Space>
                        <Button
                            icon={<HiArrowLeft />}
                            onClick={() => navigate('/patients')}
                            size="large"
                        >
                            Back to Registry
                        </Button>
                        {(activeAdmission.status === 'occupied' || activeAdmission.status === 'active') && (
                            <Space>
                                <Dropdown
                                    overlay={
                                        <Menu items={[
                                            { key: 'bill', label: 'Print Bill', icon: <HiPrinter />, onClick: () => handlePrint('bill') },
                                            { key: 'advance', label: 'Print Advance Receipt', icon: <HiPrinter />, onClick: () => handlePrint('advance') },
                                            { key: 'receipt', label: 'Print Payment Receipt', icon: <HiPrinter />, onClick: () => handlePrint('receipt') },
                                        ]} />
                                    }
                                >
                                    <Button size="large" icon={<HiPrinter />}>
                                        Print Documents <HiChevronDown />
                                    </Button>
                                </Dropdown>
                                <Button
                                    type="primary"
                                    danger
                                    onClick={handleDischarge}
                                    size="large"
                                >
                                    Discharge Patient
                                </Button>
                            </Space>
                        )}
                    </Space>
                </ActionBar>
            </StaffHeader>

            <Container $marginTop={24}>
                <DetailContainer>
                    <Descriptions
                        title={activeAdmission.patientName || activeAdmission.patient?.firstName ? `${activeAdmission.patientName || `${activeAdmission.patient?.firstName} ${activeAdmission.patient?.lastName}`} / ${activeAdmission.patientId || activeAdmission.patient?.patientId || 'N/A'}` : 'Admission Information'}
                        column={2}
                        bordered
                        style={{
                            background: theme.colors.background.default,
                            padding: theme.spacing.lg,
                            borderRadius: theme.borderRadius.md,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                            marginBottom: theme.spacing.lg,
                        }}
                    >
                        <Descriptions.Item label="Seen/Referred By">
                            {activeAdmission.doctorName || getDoctorName(activeAdmission.doctorId || activeAdmission.referredBy)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Room">
                            {activeAdmission.roomNumber} ({ROOM_TYPES.find((r) => r.value === (activeAdmission.roomType || activeAdmission.room?.type))?.label || activeAdmission.roomType})
                        </Descriptions.Item>
                        <Descriptions.Item label="Admission Date">
                            {activeAdmission.admissionDate ? dayjs(activeAdmission.admissionDate).format('MMM DD, YYYY') : 'N/A'} {activeAdmission.admissionTime || ''}
                        </Descriptions.Item>
                        <Descriptions.Item label="Admission No.">
                            {activeAdmission.admissionNumber || `ADM-${activeAdmission.id}`}
                        </Descriptions.Item>
                        <Descriptions.Item label="Status">
                            <Tag color={activeAdmission.status === 'active' || activeAdmission.status === 'occupied' ? 'green' : 'blue'}>
                                {activeAdmission.status?.toUpperCase()}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Diagnosis">
                            {activeAdmission.diagnosis || activeAdmission.admissionReason || 'N/A'}
                        </Descriptions.Item>
                    </Descriptions>
                </DetailContainer>
            </Container>

            <Container $marginTop={24}>
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    type="card"
                    items={[
                        {
                            key: 'clinical',
                            label: (
                                <Space>
                                    <MdOutlineMedicalServices />
                                    Clinical Monitor
                                </Space>
                            ),
                            children: (
                                <DetailContainer>
                                    <ActionBar style={{ marginBottom: 20 }}>
                                        <Space>
                                            <Button type="primary" icon={<HiOutlineTrendingUp />} onClick={() => setIsVitalModalOpen(true)}>Record Vitals</Button>
                                            <Button icon={<HiOutlineDocumentText />} onClick={() => setIsNoteModalOpen(true)}>Add Clinical Note</Button>
                                        </Space>
                                    </ActionBar>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                        <Card title="Latest Vitals" size="small" extra={<HiOutlineTrendingUp style={{ color: theme.colors.primary }} />}>
                                            <Timeline
                                                items={(activeAdmission.vitals || []).map(v => ({
                                                    color: 'blue',
                                                    children: (
                                                        <div>
                                                            <div style={{ fontWeight: 600 }}>{dayjs(v.date).format('MMM DD, HH:mm')}</div>
                                                            <div style={{ fontSize: '0.9em', color: theme.colors.text.secondary }}>
                                                                BP: {v.bp} mmHg | HR: {v.pulse} bpm | Temp: {v.temp}°F | SpO2: {v.spo2}%
                                                            </div>
                                                            {v.notes && <div style={{ fontStyle: 'italic', marginTop: 4 }}>"{v.notes}"</div>}
                                                        </div>
                                                    )
                                                }))}
                                            />
                                            {(!activeAdmission.vitals || activeAdmission.vitals.length === 0) && <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>No vitals recorded yet.</div>}
                                        </Card>

                                        <Card title="Clinical Notes & Observations" size="small" extra={<HiOutlineDocumentText style={{ color: theme.colors.primary }} />}>
                                            <Timeline
                                                items={(activeAdmission.clinicalNotes || []).map(n => ({
                                                    color: 'green',
                                                    children: (
                                                        <div>
                                                            <div style={{ fontWeight: 600 }}>{dayjs(n.date).format('MMM DD, HH:mm')} - {n.author}</div>
                                                            <div style={{ marginTop: 4 }}>{n.note}</div>
                                                        </div>
                                                    )
                                                }))}
                                            />
                                            {(!activeAdmission.clinicalNotes || activeAdmission.clinicalNotes.length === 0) && <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>No clinical notes added yet.</div>}
                                        </Card>
                                    </div>
                                </DetailContainer>
                            )
                        },
                        {
                            key: 'finance',
                            label: (
                                <Space>
                                    <HiOutlineCurrencyDollar />
                                    Billing & Finance
                                </Space>
                            ),
                            children: (
                                <DetailContainer>
                                    <BillingActionsContainer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Button
                                            type="primary"
                                            icon={<HiPlus />}
                                            onClick={() => setIsBillingModalOpen(true)}
                                            size="large"
                                        >
                                            Add Billing Item
                                        </Button>
                                        <Space>
                                            <Dropdown
                                                overlay={
                                                    <Menu items={[
                                                        { key: 'payment', label: 'Add Payment', icon: <HiOutlineCurrencyDollar />, onClick: () => setIsPaymentModalOpen(true) },
                                                        { key: 'advance', label: 'Add Advance', icon: <HiPlus />, onClick: () => setIsAdvanceModalOpen(true) },
                                                        { key: 'refund', label: 'Add Refund', icon: <HiArrowLeft />, onClick: () => setIsRefundModalOpen(true) },
                                                        { key: 'discount', label: 'Add Discount', icon: <HiPlus />, onClick: () => setIsDiscountModalOpen(true) },
                                                    ]} />
                                                }
                                            >
                                                <Button size="large">
                                                    Financial Transactions <HiChevronDown />
                                                </Button>
                                            </Dropdown>
                                            <Dropdown
                                                overlay={
                                                    <Menu items={[
                                                        { key: 'clear_discount', label: 'Clear Discount', danger: true, onClick: () => setDiscount(0) },
                                                        {
                                                            key: 'clear_all', label: 'Empty Bill (Reset)', danger: true, onClick: () => {
                                                                setBillingItems([]);
                                                                setDiscount(0);
                                                            }
                                                        },
                                                    ]} />
                                                }
                                            >
                                                <Button size="large" icon={<HiOutlineCollection />}>Actions <HiChevronDown /></Button>
                                            </Dropdown>
                                        </Space>
                                    </BillingActionsContainer>

                                    <Table
                                        dataSource={billingItems}
                                        columns={billingColumns}
                                        rowKey="id"
                                        pagination={false}
                                        size="small"
                                        scrollable={true}
                                    />

                                    <Divider />

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) 1.5fr', gap: '16px', marginTop: '20px' }}>
                                        <Card size="small" title="Total Billed" headStyle={{ background: '#f8fafc' }}>
                                            <div style={{ fontSize: '1.2em', fontWeight: 700 }}>Rs. {billSummary.billed}</div>
                                        </Card>
                                        <Card size="small" title="Discount" headStyle={{ background: '#f8fafc' }}>
                                            <div style={{ fontSize: '1.2em', fontWeight: 700, color: '#ef4444' }}>- Rs. {billSummary.discount}</div>
                                        </Card>
                                        <Card size="small" title="Advance" headStyle={{ background: '#f8fafc' }}>
                                            <div style={{ fontSize: '1.2em', fontWeight: 700, color: '#10b981' }}>Rs. {billSummary.advance}</div>
                                        </Card>
                                        <Card size="small" title="Total Paid" headStyle={{ background: '#f8fafc' }}>
                                            <div style={{ fontSize: '1.2em', fontWeight: 700, color: '#10b981' }}>Rs. {billSummary.paid}</div>
                                        </Card>
                                        <Card
                                            size="small"
                                            title="Net Balance Due"
                                            headStyle={{ background: theme.colors.primary, color: 'white' }}
                                            bodyStyle={{ background: theme.colors.primary + '05' }}
                                        >
                                            <div style={{ fontSize: '1.5em', fontWeight: 800, color: theme.colors.primary }}>
                                                Rs. {billSummary.net}
                                            </div>
                                        </Card>
                                    </div>
                                </DetailContainer>
                            )
                        }
                    ]}
                />
            </Container>

            {/* Add Billing Item Modal */}
            <Modal
                title="Add Billing Item"
                open={isBillingModalOpen}
                onCancel={() => {
                    setIsBillingModalOpen(false);
                    billingForm.resetFields();
                }}
                footer={null}
                width={600}
            >
                <FormWrapper>
                    <Form
                        form={billingForm}
                        layout="vertical"
                        onFinish={handleAddBillingItem}
                    >
                        <Form.Item
                            name="type"
                            label="Type"
                            rules={[{ required: true, message: 'Please select type!' }]}
                        >
                            <Select
                                size="large"
                                placeholder="Select type"
                                options={BILLING_ITEM_TYPES}
                            />
                        </Form.Item>

                        <Form.Item
                            name="name"
                            label="Name"
                            rules={[{ required: true, message: 'Please input name!' }]}
                        >
                            <Input size="large" placeholder="Enter item name" />
                        </Form.Item>

                        <FormFieldsGrid>
                            <Form.Item
                                name="unitPrice"
                                label="Unit Price"
                                rules={[{ required: true, message: 'Please input unit price!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter unit price" />
                            </Form.Item>

                            <Form.Item
                                name="quantity"
                                label="Quantity"
                                rules={[{ required: true, message: 'Please input quantity!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter quantity" />
                            </Form.Item>

                            <Form.Item
                                name="tax"
                                label="Tax %"
                            >
                                <Input size="large" type="number" placeholder="Enter tax %" />
                            </Form.Item>

                            <Form.Item
                                name="discount"
                                label="Discount"
                            >
                                <Input size="large" type="number" placeholder="Enter discount" />
                            </Form.Item>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsBillingModalOpen(false);
                                        billingForm.resetFields();
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Add Item
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Add Advance Modal */}
            <Modal
                title="Add Advance"
                open={isAdvanceModalOpen}
                onCancel={() => {
                    setIsAdvanceModalOpen(false);
                    advanceForm.resetFields();
                }}
                footer={null}
                width={500}
            >
                <FormWrapper>
                    <Form
                        form={advanceForm}
                        layout="vertical"
                        onFinish={handleAddAdvance}
                    >
                        <Form.Item
                            name="amount"
                            label="Amount"
                            rules={[{ required: true, message: 'Please input amount!' }]}
                        >
                            <Input size="large" type="number" placeholder="Enter advance amount" />
                        </Form.Item>

                        <Form.Item
                            name="paymentMode"
                            label="Payment Mode"
                        >
                            <Select
                                size="large"
                                placeholder="Select payment mode"
                                options={[
                                    { value: 'Cash', label: 'Cash' },
                                    { value: 'Card', label: 'Card' },
                                    { value: 'UPI', label: 'UPI' },
                                    { value: 'Bank Transfer', label: 'Bank Transfer' },
                                ]}
                            />
                        </Form.Item>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsAdvanceModalOpen(false);
                                        advanceForm.resetFields();
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Add Advance
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Add Payment Modal */}
            <Modal
                title="Add Payment"
                open={isPaymentModalOpen}
                onCancel={() => {
                    setIsPaymentModalOpen(false);
                    paymentForm.resetFields();
                }}
                footer={null}
                width={500}
            >
                <FormWrapper>
                    <Form
                        form={paymentForm}
                        layout="vertical"
                        onFinish={handleAddPayment}
                    >
                        <Form.Item
                            name="amount"
                            label="Amount"
                            rules={[{ required: true, message: 'Please input amount!' }]}
                        >
                            <Input size="large" type="number" placeholder="Enter payment amount" />
                        </Form.Item>

                        <Form.Item
                            name="paymentMode"
                            label="Payment Mode"
                        >
                            <Select
                                size="large"
                                placeholder="Select payment mode"
                                options={[
                                    { value: 'Cash', label: 'Cash' },
                                    { value: 'Card', label: 'Card' },
                                    { value: 'UPI', label: 'UPI' },
                                    { value: 'Bank Transfer', label: 'Bank Transfer' },
                                ]}
                            />
                        </Form.Item>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsPaymentModalOpen(false);
                                        paymentForm.resetFields();
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Add Payment
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Add Refund Modal */}
            <Modal
                title="Add Refund"
                open={isRefundModalOpen}
                onCancel={() => {
                    setIsRefundModalOpen(false);
                    refundForm.resetFields();
                }}
                footer={null}
                width={500}
            >
                <FormWrapper>
                    <Form
                        form={refundForm}
                        layout="vertical"
                        onFinish={handleAddRefund}
                    >
                        <Form.Item
                            name="amount"
                            label="Amount"
                            rules={[{ required: true, message: 'Please input amount!' }]}
                        >
                            <Input size="large" type="number" placeholder="Enter refund amount" />
                        </Form.Item>

                        <Form.Item
                            name="reason"
                            label="Reason"
                        >
                            <AntdInput.TextArea rows={3} placeholder="Enter refund reason" />
                        </Form.Item>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsRefundModalOpen(false);
                                        refundForm.resetFields();
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Add Refund
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Add Discount Modal */}
            <Modal
                title="Add Discount"
                open={isDiscountModalOpen}
                onCancel={() => setIsDiscountModalOpen(false)}
                footer={null}
                width={400}
            >
                <FormWrapper>
                    <Form
                        layout="vertical"
                        onFinish={handleAddDiscount}
                    >
                        <Form.Item
                            name="amount"
                            label="Discount Amount"
                            rules={[{ required: true, message: 'Please input discount amount!' }]}
                        >
                            <Input size="large" type="number" placeholder="Enter discount amount" />
                        </Form.Item>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => setIsDiscountModalOpen(false)}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button type="primary" htmlType="submit" size="large">
                                    Apply Discount
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Record Vitals Modal */}
            <Modal
                title="Record Vitals"
                open={isVitalModalOpen}
                onCancel={() => {
                    setIsVitalModalOpen(false);
                    vitalForm.resetFields();
                }}
                footer={null}
                width={500}
            >
                <FormWrapper>
                    <Form form={vitalForm} layout="vertical" onFinish={recordVitalsMutation.mutate}>
                        <FormFieldsGrid>
                            <Form.Item name="bp" label="Blood Pressure (mmHg)" rules={[{ required: true }]}>
                                <Input placeholder="e.g. 120/80" />
                            </Form.Item>
                            <Form.Item name="pulse" label="Heart Rate (bpm)" rules={[{ required: true }]}>
                                <Input type="number" placeholder="72" />
                            </Form.Item>
                            <Form.Item name="temp" label="Temperature (°F)" rules={[{ required: true }]}>
                                <Input type="number" step="0.1" placeholder="98.6" />
                            </Form.Item>
                            <Form.Item name="spo2" label="SpO2 (%)" rules={[{ required: true }]}>
                                <Input type="number" placeholder="98" />
                            </Form.Item>
                        </FormFieldsGrid>
                        <Form.Item name="notes" label="Notes">
                            <AntdInput.TextArea rows={2} placeholder="Any observations..." />
                        </Form.Item>
                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button onClick={() => setIsVitalModalOpen(false)}>Cancel</Button>
                                <Button type="primary" htmlType="submit" loading={recordVitalsMutation.isPending}>Save Vitals</Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Add Clinical Note Modal */}
            <Modal
                title="Add Clinical Note"
                open={isNoteModalOpen}
                onCancel={() => {
                    setIsNoteModalOpen(false);
                    noteForm.resetFields();
                }}
                footer={null}
            >
                <FormWrapper>
                    <Form form={noteForm} layout="vertical" onFinish={addNoteMutation.mutate}>
                        <Form.Item name="author" label="Author / Professional" rules={[{ required: true }]}>
                            <Input placeholder="Dr. XYZ / Nurse ABC" />
                        </Form.Item>
                        <Form.Item name="note" label="Note / Observation" rules={[{ required: true }]}>
                            <AntdInput.TextArea rows={4} placeholder="Enter clinical notes..." />
                        </Form.Item>
                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button onClick={() => setIsNoteModalOpen(false)}>Cancel</Button>
                                <Button type="primary" htmlType="submit" loading={addNoteMutation.isPending}>Add Note</Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default PatientDetail;
