// Patient detail page with billing, discharge, and print functionality

import { useState, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button, Tag, Modal, Form, Input as AntdInput, Space, Divider } from 'antd';
import { HiArrowLeft, HiPrinter, HiPlus } from 'react-icons/hi';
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
    const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
    const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
    const queryClient = useQueryClient();

    // Determine if this is an OPD patient or IPD patient (room)
    const isOPDPatient = !room && (!!patientFromState || !!id);

    // Fetch OPD patient data if needed
    const { data: opdPatient, isLoading: isLoadingPatient, error: patientError } = useQuery({
        queryKey: ['opdPatient', id],
        queryFn: () => getPatientById(id),
        enabled: Boolean(isOPDPatient && !patientFromState && !!id),
    });

    // Use patient from state, fetched patient, or null
    const patient = patientFromState || opdPatient || null;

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
        if (!isOPDPatient || !patient) return [];
        const patientName = `${patient.firstName} ${patient.lastName}`;
        return appointmentsData.filter((apt) => {
            return apt.patientName === patientName || 
                   (apt.patient && apt.patient.firstName === patient.firstName && apt.patient.lastName === patient.lastName) ||
                   apt.patientId === patient.id ||
                   apt.patient?.id === patient.id;
        });
    }, [appointmentsData, patient, isOPDPatient]);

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

    const handleDischarge = () => {
        Modal.confirm({
            title: 'Discharge Patient',
            content: 'Are you sure you want to discharge this patient? This action cannot be undone.',
            onOk: () => {
                // Handle discharge logic
                console.log('Discharging patient...');
            },
        });
    };

    const handlePrint = (type) => {
        const printWindow = window.open('', '_blank');
        const printContent = generatePrintContent(type);
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    };

    const generatePrintContent = (type) => {
        const hospitalName = 'Hospital DZ';
        const patientInfo = room?.patientName ? `
            <h3>Patient Information</h3>
            <p><strong>Name:</strong> ${room.patientName}</p>
            <p><strong>Patient ID:</strong> ${room.patientId || 'N/A'}</p>
            <p><strong>Room:</strong> ${room.roomNumber} - ${ROOM_TYPES.find((r) => r.value === room.roomType)?.label || room.roomType}</p>
            <p><strong>Admission Date:</strong> ${room.admissionDate || 'N/A'}</p>
        ` : '';

        const billingTable = billingItems.length > 0 ? `
            <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <thead>
                    <tr>
                        <th>Type</th>
                        <th>Name</th>
                        <th>Unit Price</th>
                        <th>Qty</th>
                        <th>Tax %</th>
                        <th>Discount</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${billingItems.map((item) => `
                        <tr>
                            <td>${BILLING_ITEM_TYPES.find((t) => t.value === item.type)?.label || item.type}</td>
                            <td>${item.name}</td>
                            <td>Rs. ${item.unitPrice}</td>
                            <td>${item.quantity}</td>
                            <td>${item.tax}%</td>
                            <td>Rs. ${item.discount}</td>
                            <td>Rs. ${item.total}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top: 20px;">
                <p><strong>Total Billed:</strong> Rs. ${billSummary.billed}</p>
                <p><strong>Discount:</strong> Rs. ${billSummary.discount}</p>
                <p><strong>Advance:</strong> Rs. ${billSummary.advance}</p>
                <p><strong>Paid:</strong> Rs. ${billSummary.paid}</p>
                <p><strong>Refunds:</strong> Rs. ${billSummary.refunds}</p>
                <p><strong>Net Payable:</strong> Rs. ${billSummary.net}</p>
            </div>
        ` : '';

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${type === 'advance' ? 'Advance Receipt' : type === 'bill' ? 'Bill' : 'Final Receipt'}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1, h2, h3 { margin: 10px 0; }
                    table { width: 100%; border-collapse: collapse; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                </style>
            </head>
            <body>
                <h1>${hospitalName}</h1>
                <h2>${type === 'advance' ? 'Advance Receipt' : type === 'bill' ? 'Professional Bill' : 'Final Receipt'}</h2>
                ${patientInfo}
                ${billingTable}
                <p style="margin-top: 30px;"><small>Generated on: ${dayjs().format('DD/MM/YYYY HH:mm')}</small></p>
            </body>
            </html>
        `;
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
    if (!room && !patient) {
        return (
            <StaffContainer>
                <ErrorMessage>Patient not found</ErrorMessage>
                <Button onClick={() => navigate('/patients')}>Back to Patients</Button>
            </StaffContainer>
        );
    }

    // OPD Patient View
    if (isOPDPatient && patient) {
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
                            title={`${patient.firstName} ${patient.lastName} / ${patient.patientId || 'N/A'}`}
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
                                {patient.patientId || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Phone">
                                {patient.phone || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Gender">
                                {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Date of Birth">
                                {patient.dateOfBirth ? dayjs(patient.dateOfBirth).format('MMM DD, YYYY') : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Age">
                                {patient.dateOfBirth ? `${dayjs().diff(dayjs(patient.dateOfBirth), 'year')} years` : 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Email">
                                {patient.email || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="CNIC">
                                {patient.cnic || 'N/A'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Address" span={2}>
                                {patient.address || 'N/A'}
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
                            Back to List
                        </Button>
                        {room.status === 'occupied' && (
                            <>
                                <Button
                                    type="primary"
                                    icon={<HiPrinter />}
                                    onClick={() => handlePrint('bill')}
                                    size="large"
                                >
                                    Print Bill
                                </Button>
                                <Button
                                    type="primary"
                                    icon={<HiPrinter />}
                                    onClick={() => handlePrint('advance')}
                                    size="large"
                                >
                                    Print Adv Receipt
                                </Button>
                                <Button
                                    type="primary"
                                    icon={<HiPrinter />}
                                    onClick={() => handlePrint('receipt')}
                                    size="large"
                                >
                                    Print Receipt
                                </Button>
                                <Button
                                    type="primary"
                                    danger
                                    onClick={handleDischarge}
                                    size="large"
                                >
                                    Save/Discharge
                                </Button>
                            </>
                        )}
                    </Space>
                </ActionBar>
            </StaffHeader>

            <Container $marginTop={24}>
                <DetailContainer>
                    <Descriptions
                        title={room.patientName ? `${room.patientName} / ${room.patientId || 'N/A'} / ${room.patientAge || 'N/A'} YRS` : 'Room Information'}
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
                            {room.referredBy ? getDoctorName(room.referredBy) : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Room Type">
                            {ROOM_TYPES.find((r) => r.value === room.roomType)?.label || room.roomType || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Room Number">
                            {room.roomNumber || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Invoice ID">
                            {room.invoiceId || `INV-${room.id}`}
                        </Descriptions.Item>
                        <Descriptions.Item label="Admission Date">
                            {room.admissionDate ? `${room.admissionDate} ${room.admissionTime || ''}` : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Status">
                            {room.status ? (
                                <Tag color={room.status === 'occupied' ? 'red' : 'green'}>
                                    {room.status === 'occupied' ? 'Admitted' : 'Available'}
                                </Tag>
                            ) : 'N/A'}
                        </Descriptions.Item>
                        {room.dischargeDate && (
                            <Descriptions.Item label="Discharged Date/Time">
                                {room.dischargeDate}
                            </Descriptions.Item>
                        )}
                        {room.admissionReason && (
                            <Descriptions.Item label="Admission Reason">
                                {room.admissionReason}
                            </Descriptions.Item>
                        )}
                    </Descriptions>
                </DetailContainer>
            </Container>

            {room.status === 'occupied' && (
                <>
                    <Container $marginTop={24}>
                        <DetailContainer>
                            <BillingActionsContainer>
                                <Space>
                                    <Button
                                        type="primary"
                                        icon={<HiPlus />}
                                        onClick={() => setIsBillingModalOpen(true)}
                                    >
                                        Add Billing Item
                                    </Button>
                                    <Button onClick={() => setIsAdvanceModalOpen(true)}>Add Advance</Button>
                                    <Button onClick={() => setIsPaymentModalOpen(true)}>Add Payment</Button>
                                    <Button onClick={() => setIsRefundModalOpen(true)}>Add Refund</Button>
                                    <Button onClick={() => setIsDiscountModalOpen(true)}>Add Discount</Button>
                                    <Button onClick={() => setDiscount(0)}>Clear Discount</Button>
                                    <Button danger onClick={() => {
                                        setBillingItems([]);
                                        setDiscount(0);
                                    }}>Clear All</Button>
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

                            <BillSummaryContainer>
                                <BillSummaryLeft>
                                    <BillSummaryText><strong>Billed:</strong> Rs. {billSummary.billed}</BillSummaryText>
                                    <BillSummaryText><strong>Discount:</strong> Rs. {billSummary.discount}</BillSummaryText>
                                    <BillSummaryText><strong>Advance:</strong> Rs. {billSummary.advance}</BillSummaryText>
                                    <BillSummaryText><strong>Paid:</strong> Rs. {billSummary.paid}</BillSummaryText>
                                    <BillSummaryText><strong>Refunds:</strong> Rs. {billSummary.refunds}</BillSummaryText>
                                </BillSummaryLeft>
                                <BillSummaryRight>
                                    <BillSummaryNet>
                                        <strong>Net:</strong> Rs. {billSummary.net}
                                    </BillSummaryNet>
                                </BillSummaryRight>
                            </BillSummaryContainer>
                        </DetailContainer>
                    </Container>
                </>
            )}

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
        </StaffContainer>
    );
};

export default PatientDetail;
