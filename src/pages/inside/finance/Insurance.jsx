import { useState, useMemo } from 'react';
import { Tag, Radio, DatePicker as AntdDatePicker, Modal, Form, Input as AntdInput } from 'antd';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import Container from '@components/ui/Container';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import { StaffContainer, StaffHeader, ActionBar } from '../style';
import { theme } from '@theme/theme';
import { HiOutlinePlus, HiOutlineFilter, HiOutlineShieldCheck } from 'react-icons/hi';

dayjs.extend(isBetween);
const { RangePicker } = AntdDatePicker;

const Insurance = () => {
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Mock Data
    const rawClaims = [
        { id: 1, patientName: 'John Doe', insuranceCompany: 'State Life', claimAmount: 50000, status: 'pending', date: '2025-01-02' },
        { id: 2, patientName: 'Jane Smith', insuranceCompany: 'Jubilee', claimAmount: 120000, status: 'approved', date: '2025-01-01' },
        { id: 3, patientName: 'Bob Wilson', insuranceCompany: 'EFU Health', claimAmount: 35000, status: 'rejected', date: '2024-12-28' },
        { id: 4, patientName: 'Alice Brown', insuranceCompany: 'State Life', claimAmount: 85000, status: 'pending', date: '2024-12-25' },
    ];

    const filteredClaims = useMemo(() => {
        return rawClaims.filter(item => {
            const itemDate = dayjs(item.date);
            if (filterType === 'daily') return itemDate.isSame(selectedDate, 'day');
            if (filterType === 'monthly') return itemDate.isSame(selectedDate, 'month');
            if (filterType === 'custom' && dateRange) return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            return true;
        });
    }, [filterType, selectedDate, dateRange]);

    const columns = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            render: (date) => dayjs(date).format('MMM DD, YYYY')
        },
        { title: 'Patient Name', dataIndex: 'patientName', key: 'patientName', render: (t) => <span style={{ fontWeight: 600 }}>{t}</span> },
        { title: 'Insurance Company', dataIndex: 'insuranceCompany', key: 'insuranceCompany' },
        {
            title: 'Claim Amount',
            dataIndex: 'claimAmount',
            key: 'claimAmount',
            render: (val) => `Rs. ${val.toLocaleString()}`
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'warning'}>
                    {status.toUpperCase()}
                </Tag>
            )
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>Insurance Claims</h1>
                        <p style={{ color: theme.colors.text.secondary, margin: 0 }}>Manage and track health insurance settlements</p>
                    </div>
                    <ActionBar>
                        <Button type="primary" icon={<HiOutlinePlus />} size="large" onClick={() => setIsAddModalOpen(true)}>New Claim</Button>
                    </ActionBar>
                </div>
            </StaffHeader>

            <Container $marginTop={24}>
                <div style={{ marginBottom: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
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
                        Claims: {filteredClaims.length}
                    </div>
                </div>

                <TableContainer
                    title="Claims Settlement History"
                    columns={columns}
                    dataSource={filteredClaims}
                    rowKey="id"
                />
            </Container>

            <Modal
                title="Submit New Insurance Claim"
                open={isAddModalOpen}
                onCancel={() => setIsAddModalOpen(false)}
                footer={[
                    <Button key="cancel" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>,
                    <Button key="submit" type="primary" onClick={() => setIsAddModalOpen(false)}>Submit Claim</Button>
                ]}
                destroyOnClose
            >
                <Form layout="vertical" style={{ marginTop: '16px' }}>
                    <Form.Item label="Patient Name" required>
                        <AntdInput placeholder="Search patient..." />
                    </Form.Item>
                    <Form.Item label="Insurance Company" required>
                        <AntdInput placeholder="e.g. State Life, Jubilee" />
                    </Form.Item>
                    <Form.Item label="Initial Claim Amount (PKR)" required>
                        <AntdInput type="number" prefix="Rs." />
                    </Form.Item>
                    <Form.Item label="Policy Number">
                        <AntdInput placeholder="Enter policy #" />
                    </Form.Item>
                </Form>
            </Modal>
        </StaffContainer>
    );
};

export default Insurance;
