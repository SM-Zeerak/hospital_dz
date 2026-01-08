import { useState, useMemo } from 'react';
import { Tabs, Tag, Modal, Form, Radio, DatePicker as AntdDatePicker } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import Container from '@components/ui/Container';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import { StaffContainer, StaffHeader } from '../style';
import { theme } from '@theme/theme';
import { fetchAppointments } from '@services/appointments.service';
import { fetchIPDAdmissions } from '@services/ipdPatients.service';
import { HiOutlineCurrencyDollar, HiOutlinePrinter, HiOutlineCheckCircle } from 'react-icons/hi';
import { useMessage } from '@context/MessageProvider';
import Text from '@components/ui/Text';
import { printThermalReceipt } from '@utils/printHelpers';

dayjs.extend(isBetween);
const { RangePicker } = AntdDatePicker;

const Billing = () => {
    const [activeTab, setActiveTab] = useState('opd');
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);
    const [isBillModalOpen, setIsBillModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [billType, setBillType] = useState(null);

    const { showMessage } = useMessage();

    // Queries
    const { data: rawAppointmentData = [], isLoading: isLoadingOPD } = useQuery({
        queryKey: ['appointments-billing'],
        queryFn: fetchAppointments,
    });

    const { data: rawIpdData = [], isLoading: isLoadingIPD } = useQuery({
        queryKey: ['ipd-billing'],
        queryFn: fetchIPDAdmissions,
    });

    // Local Filtering logic
    const filteredOPD = useMemo(() => {
        return rawAppointmentData.filter(item => {
            const itemDate = dayjs(item.preferredDate);
            if (filterType === 'daily') return itemDate.isSame(selectedDate, 'day');
            if (filterType === 'monthly') return itemDate.isSame(selectedDate, 'month');
            if (filterType === 'custom' && dateRange) return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            return true;
        });
    }, [rawAppointmentData, filterType, selectedDate, dateRange]);

    const filteredIPD = useMemo(() => {
        return rawIpdData.filter(item => {
            // Always show currently admitted patients in the billing list
            if (item.status === 'active' || item.status === 'occupied') return true;

            const itemDate = dayjs(item.admissionDate);
            if (filterType === 'daily') return itemDate.isSame(selectedDate, 'day');
            if (filterType === 'monthly') return itemDate.isSame(selectedDate, 'month');
            if (filterType === 'custom' && dateRange) return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            return true;
        });
    }, [rawIpdData, filterType, selectedDate, dateRange]);

    const handleGenerateBill = (record, type) => {
        setSelectedRecord(record);
        setBillType(type);
        setIsBillModalOpen(true);
    };

    const handleConfirmBill = () => {
        handlePrintBill();
        showMessage('success', `Invoice generated for ${selectedRecord.patientName}. Ready for payment.`);
        setIsBillModalOpen(false);
    };

    const handlePrintBill = () => {
        if (!selectedRecord) return;

        const isOPD = billType === 'OPD';
        printThermalReceipt({
            title: `${billType} INVOICE`,
            patientName: selectedRecord.patientName,
            patientId: selectedRecord.patientId,
            doctorName: selectedRecord.doctorName,
            roomNumber: !isOPD ? selectedRecord.roomNumber : null,
            items: [
                {
                    name: isOPD ? 'Consultation' : 'Room Charges',
                    total: isOPD ? 1500 : selectedRecord.roomChargesPerDay || 5000,
                    quantity: !isOPD ? 1 : null,
                    unitPrice: !isOPD ? (selectedRecord.roomChargesPerDay || 5000) : null
                },
                { name: 'Service Fees', total: 250 }
            ],
            summary: {
                billed: isOPD ? 1750 : (selectedRecord.roomChargesPerDay || 5000) + 250,
                net: isOPD ? 1750 : (selectedRecord.roomChargesPerDay || 5000) + 250
            },
            type: isOPD ? 'opd' : 'bill'
        });
    };

    const opdColumns = [
        {
            title: 'Date',
            dataIndex: 'preferredDate',
            key: 'preferredDate',
            render: (date) => dayjs(date).format('MMM DD, YYYY'),
        },
        {
            title: 'Patient Name',
            dataIndex: 'patientName',
            key: 'patientName',
            render: (text) => <span style={{ fontWeight: 600 }}>{text}</span>
        },
        { title: 'Doctor', dataIndex: 'doctorName', key: 'doctorName' },
        {
            title: 'Type',
            dataIndex: 'appointmentType',
            key: 'appointmentType',
            render: (type) => <Tag color="blue">{type?.toUpperCase()}</Tag>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'completed' ? 'success' : status === 'scheduled' ? 'processing' : 'default'}>
                    {status?.toUpperCase()}
                </Tag>
            )
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button
                    size="small"
                    icon={<HiOutlineCurrencyDollar />}
                    onClick={() => handleGenerateBill(record, 'OPD')}
                    type={record.status === 'completed' ? 'primary' : 'default'}
                >
                    Generate Bill
                </Button>
            )
        }
    ];

    const ipdColumns = [
        { title: 'Admission No', dataIndex: 'admissionNumber', key: 'admissionNumber' },
        {
            title: 'Patient Name',
            dataIndex: 'patientName',
            key: 'patientName',
            render: (text) => <span style={{ fontWeight: 600 }}>{text}</span>
        },
        { title: 'Room', dataIndex: 'roomNumber', key: 'roomNumber', render: (val) => `Room ${val}` },
        { title: 'Doctor', dataIndex: 'doctorName', key: 'doctorName' },
        {
            title: 'Admin Date',
            dataIndex: 'admissionDate',
            key: 'admissionDate',
            render: (date) => dayjs(date).format('MMM DD, YYYY'),
        },
        {
            title: 'Balance Due',
            dataIndex: 'balanceDue',
            key: 'balanceDue',
            render: (val) => <span style={{ color: theme.colors.error, fontWeight: 600 }}>Rs. {val?.toLocaleString()}</span>
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                        size="small"
                        icon={<HiOutlineCurrencyDollar />}
                        onClick={() => handleGenerateBill(record, 'IPD')}
                        type="primary"
                    >
                        Collect Payment
                    </Button>
                </div>
            )
        }
    ];

    const filterBar = (
        <div style={{ marginBottom: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', padding: '0 4px' }}>
            <Radio.Group
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                buttonStyle="solid"
                size="middle"
            >
                <Radio.Button value="daily">Daily</Radio.Button>
                <Radio.Button value="monthly">Monthly</Radio.Button>
                <Radio.Button value="custom">Custom Range</Radio.Button>
            </Radio.Group>

            {filterType === 'daily' && (
                <AntdDatePicker value={selectedDate} onChange={setSelectedDate} allowClear={false} />
            )}
            {filterType === 'monthly' && (
                <AntdDatePicker picker="month" value={selectedDate} onChange={setSelectedDate} allowClear={false} />
            )}
            {filterType === 'custom' && (
                <RangePicker value={dateRange} onChange={setDateRange} allowClear={false} />
            )}

            <div style={{ marginLeft: 'auto', fontWeight: 600, color: theme.colors.text.secondary }}>
                Total Records: {activeTab === 'opd' ? filteredOPD.length : filteredIPD.length}
            </div>
        </div>
    );

    const tabItems = [
        {
            key: 'opd',
            label: 'OPD Billing',
            children: (
                <>
                    {filterBar}
                    <TableContainer
                        title="Out-Patient Billing"
                        columns={opdColumns}
                        dataSource={filteredOPD}
                        loading={isLoadingOPD}
                        showSearch
                        searchPlaceholder="Search Patient..."
                        rowKey="id"
                    />
                </>
            )
        },
        {
            key: 'ipd',
            label: 'IPD Billing',
            children: (
                <>
                    {filterBar}
                    <TableContainer
                        title="In-Patient Billing"
                        columns={ipdColumns}
                        dataSource={filteredIPD}
                        loading={isLoadingIPD}
                        showSearch
                        searchPlaceholder="Search Admission..."
                        rowKey="id"
                    />
                </>
            )
        },
        {
            key: 'services',
            label: 'Services',
            children: (
                <div style={{ padding: '24px', textAlign: 'center', color: theme.colors.text.secondary }}>
                    <h3>Service master logic coming soon...</h3>
                </div>
            )
        }
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>Billing & Invoicing</h1>
                    <p style={{ color: theme.colors.text.secondary, margin: 0 }}>Manage patient bills and transactional documents</p>
                </div>
            </StaffHeader>
            <Container $marginTop={24}>
                <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} size="large" />
            </Container>

            <Modal
                title="Generate Invoice / Bill"
                open={isBillModalOpen}
                onCancel={() => setIsBillModalOpen(false)}
                footer={[
                    <Button key="cancel" onClick={() => setIsBillModalOpen(false)}>Cancel</Button>,
                    <Button key="print" icon={<HiOutlinePrinter />} onClick={handlePrintBill}>Print & Preview</Button>,
                    <Button key="confirm" type="primary" onClick={handleConfirmBill}>Generate & Finalize</Button>
                ]}
                width={500}
                destroyOnClose
            >
                {selectedRecord && (
                    <div style={{ padding: '16px 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', padding: '12px', background: theme.colors.primaryBg, borderRadius: '8px' }}>
                            <HiOutlineCheckCircle style={{ fontSize: '24px', color: theme.colors.primary }} />
                            <div>
                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>{billType} BILLING UNIT</div>
                                <div style={{ fontWeight: 600 }}>Invoice for {selectedRecord.patientName}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: theme.colors.text.secondary }}>Consultation/Room Charges</span>
                                <span style={{ fontWeight: 600 }}>Rs. {billType === 'OPD' ? '1,500' : selectedRecord.roomChargesPerDay?.toLocaleString() || '5,000'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: theme.colors.text.secondary }}>Service Fees</span>
                                <span style={{ fontWeight: 600 }}>Rs. 250</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px dashed ${theme.colors.border}`, paddingTop: '12px', marginTop: '4px' }}>
                                <span style={{ fontWeight: 700 }}>Total Payable</span>
                                <span style={{ fontWeight: 700, color: theme.colors.primary, fontSize: '18px' }}>
                                    Rs. {billType === 'OPD' ? '1,750' : ((selectedRecord.roomChargesPerDay || 5000) + 250).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </StaffContainer>
    );
};

export default Billing;
