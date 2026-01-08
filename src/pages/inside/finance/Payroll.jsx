// Finance page - Professional salary distribution with tabs, payment history, and advance salary management

import { useState, useMemo } from 'react';
import { Tag, Tabs, Modal, Form, InputNumber, Input as AntdInput, Radio, DatePicker as AntdDatePicker } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import TableContainer from '@components/ui/TableContainer';
import DatePicker from '@components/ui/DatePicker';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import FormWrapper from '@components/ui/FormWrapper';
import { HiOutlineRefresh, HiOutlineCash, HiOutlineCurrencyDollar } from 'react-icons/hi';
import { StaffContainer, StaffHeader, ActionBar, KPICardsGrid, FormSectionTitle, FormFieldsGrid, FormActionsContainer, FormActionsSpace } from '../style';
import { theme } from '@theme/theme';
import {
    fetchSalaryDistribution,
    fetchFinanceStats,
    processSalaryPayment,
    fetchAllPaymentHistory,
    fetchAdvanceRequests,
    processAdvanceSalary
} from '@services/finance.service';
import { fetchAllEmployees } from '@services/attendance.service';
import { useMessage } from '@context/MessageProvider';

dayjs.extend(isBetween);
const { RangePicker } = AntdDatePicker;

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const Payroll = () => {
    const [form] = Form.useForm();
    const [advanceForm] = Form.useForm();
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);

    const [activeTab, setActiveTab] = useState('distribution');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [detailType, setDetailType] = useState('salary'); // 'salary', 'payment', 'advance'
    const [deductionType, setDeductionType] = useState('full');
    const { showMessage } = useMessage();
    const queryClient = useQueryClient();

    const year = selectedDate?.year() || dayjs().year();
    const month = (selectedDate?.month() ?? dayjs().month()) + 1;

    // Queries
    const { data: rawSalaryData = [], isLoading, refetch } = useQuery({
        queryKey: ['salaryDistribution', year, month],
        queryFn: () => fetchSalaryDistribution(year, month),
    });

    const { data: statsData } = useQuery({
        queryKey: ['financeStats', year, month],
        queryFn: () => fetchFinanceStats(year, month),
    });

    const { data: rawPaymentHistory = [], isLoading: isLoadingHistory } = useQuery({
        queryKey: ['paymentHistory', year, month],
        queryFn: () => fetchAllPaymentHistory(year, month),
    });

    const { data: rawAdvanceRequests = [], isLoading: isLoadingAdvances } = useQuery({
        queryKey: ['advanceRequests', year, month],
        queryFn: () => fetchAdvanceRequests(year, month),
    });

    const { data: allEmployees = [] } = useQuery({
        queryKey: ['allEmployees'],
        queryFn: fetchAllEmployees,
    });

    // Filtering
    const filteredHistory = useMemo(() => {
        return rawPaymentHistory.filter(item => {
            const itemDate = dayjs(item.paymentDate);
            if (filterType === 'daily') return itemDate.isSame(selectedDate, 'day');
            if (filterType === 'monthly') return itemDate.isSame(selectedDate, 'month');
            if (filterType === 'custom' && dateRange) return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            return true;
        });
    }, [rawPaymentHistory, filterType, selectedDate, dateRange]);

    const filteredAdvances = useMemo(() => {
        return rawAdvanceRequests.filter(item => {
            const itemDate = dayjs(item.requestDate);
            if (filterType === 'daily') return itemDate.isSame(selectedDate, 'day');
            if (filterType === 'monthly') return itemDate.isSame(selectedDate, 'month');
            if (filterType === 'custom' && dateRange) return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            return true;
        });
    }, [rawAdvanceRequests, filterType, selectedDate, dateRange]);

    const paymentMutation = useMutation({
        mutationFn: ({ staffId, amount, notes }) => processSalaryPayment(staffId, amount, year, month, notes),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['salaryDistribution'] });
            queryClient.invalidateQueries({ queryKey: ['paymentHistory'] });
            queryClient.invalidateQueries({ queryKey: ['financeStats'] });
            setIsPaymentModalOpen(false);
            form.resetFields();
            showMessage('success', 'Payment processed successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to process payment');
        },
    });

    const advanceMutation = useMutation({
        mutationFn: ({ staffId, amount, deductionType, installments, reason }) =>
            processAdvanceSalary(staffId, amount, deductionType, installments, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['advanceRequests'] });
            queryClient.invalidateQueries({ queryKey: ['salaryDistribution'] });
            setIsAdvanceModalOpen(false);
            advanceForm.resetFields();
            showMessage('success', 'Advance salary request approved');
        },
        onError: () => {
            showMessage('error', 'Failed to process advance request');
        },
    });

    const handleRefresh = () => {
        refetch();
        showMessage('success', 'Data refreshed successfully.');
    };

    const handlePayClick = (staff) => {
        setSelectedStaff(staff);
        form.setFieldsValue({
            amount: staff.balance || 0,
            paymentDate: dayjs(),
        });
        setIsPaymentModalOpen(true);
    };

    const handlePaymentSubmit = (values) => {
        paymentMutation.mutate({
            staffId: selectedStaff.id,
            amount: values.amount,
            notes: values.notes || '',
        });
    };

    const handleAdvanceSubmit = (values) => {
        advanceMutation.mutate({
            staffId: values.staffId,
            amount: values.amount,
            deductionType: values.deductionType,
            installments: values.deductionType === 'installment' ? values.installments : 1,
            reason: values.reason || '',
        });
    };

    const handleViewDetails = (record, type) => {
        setSelectedDetail(record);
        setDetailType(type);
        setIsDetailsModalOpen(true);
    };

    const distributionColumns = [
        {
            title: 'STAFF INFO',
            key: 'staffInfo',
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 600, color: theme.colors.text.primary }}>
                        {record.name || 'N/A'}
                    </div>
                    <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                        {record.staffIdCode || 'N/A'} • {record.role || 'N/A'}
                    </div>
                </div>
            ),
        },
        {
            title: 'DAYS WORKED',
            key: 'daysWorked',
            align: 'center',
            width: 120,
            render: (_, record) => (
                <Tag color="success" style={{ borderRadius: '50%', width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    {record.daysWorked || 0}
                </Tag>
            ),
        },
        {
            title: 'CALCULATED SALARY',
            key: 'calculatedSalary',
            align: 'right',
            render: (_, record) => (
                <span style={{ color: theme.colors.primary, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.calculatedSalary || 0)}
                </span>
            ),
        },
        {
            title: 'PAID AMOUNT',
            key: 'paidAmount',
            align: 'right',
            responsive: ['lg'],
            render: (_, record) => (
                <span style={{ color: theme.colors.success, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.paidAmount || 0)}
                </span>
            ),
        },
        {
            title: 'BALANCE',
            key: 'balance',
            align: 'right',
            render: (_, record) => (
                <span style={{ color: record.balance > 0 ? theme.colors.error : theme.colors.success, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {formatPKR(record.balance || 0)}
                </span>
            ),
        },
        {
            title: 'ACTION',
            key: 'action',
            align: 'center',
            width: 180,
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="default"
                        size="small"
                        onClick={() => handleViewDetails(record, 'salary')}
                    >
                        View
                    </Button>
                    <Button
                        type="primary"
                        size="small"
                        icon={<HiOutlineCash />}
                        onClick={() => handlePayClick(record)}
                        disabled={record.balance <= 0}
                    >
                        Pay
                    </Button>
                </div>
            ),
        },
    ];

    const historyColumns = [
        {
            title: 'DATE',
            dataIndex: 'paymentDate',
            key: 'paymentDate',
            render: (date) => dayjs(date).format('MMM DD, YYYY'),
        },
        {
            title: 'STAFF',
            key: 'staff',
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{record.staffName}</div>
                    <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                        {record.staffIdCode}
                    </div>
                </div>
            ),
        },
        {
            title: 'AMOUNT',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: (amount) => (
                <span style={{ color: theme.colors.primary, fontWeight: 600 }}>
                    {formatPKR(amount)}
                </span>
            ),
        },
        {
            title: 'TYPE',
            dataIndex: 'paymentType',
            key: 'paymentType',
            render: (type) => (
                <Tag color={type === 'salary' ? 'blue' : 'orange'}>
                    {type === 'salary' ? 'Salary' : 'Advance'}
                </Tag>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'completed' ? 'success' : 'warning'}>
                    {status === 'completed' ? 'Completed' : 'Pending'}
                </Tag>
            ),
        },
    ];

    const advanceColumns = [
        {
            title: 'STAFF',
            key: 'staff',
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 600 }}>{record.staffName}</div>
                    <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                        {record.staffIdCode}
                    </div>
                </div>
            ),
        },
        {
            title: 'AMOUNT',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: (amount) => (
                <span style={{ color: theme.colors.primary, fontWeight: 600 }}>
                    {formatPKR(amount)}
                </span>
            ),
        },
        {
            title: 'DEDUCTION TYPE',
            key: 'deductionType',
            render: (_, record) => (
                <Tag color={record.deductionType === 'full' ? 'red' : 'blue'}>
                    {record.deductionType === 'full' ? 'Full (Next Month)' : `${record.installments} Installments`}
                </Tag>
            ),
        },
        {
            title: 'REMAINING',
            dataIndex: 'remainingAmount',
            key: 'remainingAmount',
            align: 'right',
            render: (amount) => (
                <span style={{ color: theme.colors.error }}>
                    {formatPKR(amount)}
                </span>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'approved' ? 'success' : 'warning'}>
                    {status === 'approved' ? 'Approved' : 'Pending'}
                </Tag>
            ),
        },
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
                {activeTab === 'distribution' ? `Total Staff: ${rawSalaryData.length}` : `Filtered Records: ${activeTab === 'history' ? filteredHistory.length : filteredAdvances.length}`}
            </div>
        </div>
    );

    const tabItems = [
        {
            key: 'distribution',
            label: 'Salary Distribution',
            children: (
                <Container $marginTop={24}>
                    {filterBar}
                    <TableContainer
                        title="Salary Distribution"
                        showSearch={true}
                        searchPlaceholder="Search by name, staff ID, department..."
                        dataSource={rawSalaryData} // Distribution is always monthly context
                        columns={distributionColumns}
                        rowKey="id"
                        loading={isLoading}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                            showQuickJumper: false,
                            responsive: true,
                        }}
                    />
                </Container>
            ),
        },
        {
            key: 'history',
            label: 'Payment History',
            children: (
                <Container $marginTop={24}>
                    {filterBar}
                    <TableContainer
                        title="Payment History"
                        showSearch={true}
                        searchPlaceholder="Search by staff name, ID..."
                        dataSource={filteredHistory}
                        columns={historyColumns}
                        rowKey="id"
                        loading={isLoadingHistory}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                            showQuickJumper: false,
                            responsive: true,
                        }}
                    />
                </Container>
            ),
        },
        {
            key: 'advance',
            label: 'Advance Salary',
            children: (
                <Container $marginTop={24}>
                    {filterBar}
                    <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            type="primary"
                            icon={<HiOutlineCurrencyDollar />}
                            onClick={() => setIsAdvanceModalOpen(true)}
                            size="large"
                        >
                            Request Advance
                        </Button>
                    </div>
                    <TableContainer
                        title="Advance Salary Requests"
                        showSearch={true}
                        searchPlaceholder="Search by staff name, ID..."
                        dataSource={filteredAdvances}
                        columns={advanceColumns}
                        rowKey="id"
                        loading={isLoadingAdvances}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: false,
                            showQuickJumper: false,
                            responsive: true,
                        }}
                    />
                </Container>
            ),
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 600, margin: 0 }}>Payroll Management</h1>
                        <p style={{ color: theme.colors.text.secondary, margin: 0 }}>Manage salary distribution and staff advances</p>
                    </div>
                    <ActionBar>
                        <Button
                            icon={<HiOutlineRefresh />}
                            onClick={handleRefresh}
                            size="large"
                        >
                            Refresh
                        </Button>
                    </ActionBar>
                </div>
            </StaffHeader>

            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Staff"
                        value={(statsData?.totalStaff || 0).toString()}
                        icon="👥"
                    />
                    <AnalyticsCard
                        title="Monthly Budget"
                        value={formatPKR(statsData?.totalMonthlyBudget || 0)}
                        icon="💰"
                    />
                    <AnalyticsCard
                        title="Calculated Salary"
                        value={formatPKR(statsData?.totalCalculatedSalary || 0)}
                        icon="💵"
                    />
                    <AnalyticsCard
                        title="Pending Payments"
                        value={formatPKR(statsData?.totalPendingPayments || 0)}
                        icon="⏳"
                    />
                </KPICardsGrid>
            </Container>

            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={tabItems}
                size="large"
            />

            {/* Payment Modal */}
            <Modal
                title="Process Salary Payment"
                open={isPaymentModalOpen}
                onCancel={() => {
                    setIsPaymentModalOpen(false);
                    form.resetFields();
                }}
                footer={null}
                width={600}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handlePaymentSubmit}
                        autoComplete="off"
                    >
                        <FormSectionTitle>Payment Details</FormSectionTitle>

                        <div style={{ marginBottom: '16px', padding: '12px', background: theme.colors.background.light, borderRadius: '8px' }}>
                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{selectedStaff?.name}</div>
                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary }}>
                                {selectedStaff?.staffIdCode} • {selectedStaff?.role}
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '14px' }}>
                                <span style={{ color: theme.colors.text.secondary }}>Balance: </span>
                                <span style={{ fontWeight: 600, color: theme.colors.error }}>
                                    {formatPKR(selectedStaff?.balance || 0)}
                                </span>
                            </div>
                        </div>

                        <FormFieldsGrid>
                            <Form.Item
                                name="amount"
                                label="Payment Amount (Rs.)"
                                rules={[
                                    { required: true, message: 'Please enter payment amount!' },
                                    { type: 'number', min: 1, message: 'Amount must be greater than 0' },
                                ]}
                            >
                                <InputNumber
                                    style={{ width: '100%' }}
                                    size="large"
                                    placeholder="Enter amount"
                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="paymentDate"
                                label="Payment Date"
                                rules={[{ required: true, message: 'Please select payment date!' }]}
                            >
                                <DatePicker $width="100%" size="large" />
                            </Form.Item>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="notes"
                                    label="Notes / Remarks"
                                >
                                    <AntdInput.TextArea rows={3} size="large" placeholder="Enter any notes or remarks" />
                                </Form.Item>
                            </div>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsPaymentModalOpen(false);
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
                                    loading={paymentMutation.isPending}
                                >
                                    Process Payment
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Advance Salary Modal */}
            <Modal
                title="Request Advance Salary"
                open={isAdvanceModalOpen}
                onCancel={() => {
                    setIsAdvanceModalOpen(false);
                    advanceForm.resetFields();
                    setDeductionType('full');
                }}
                footer={null}
                width={700}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={advanceForm}
                        layout="vertical"
                        onFinish={handleAdvanceSubmit}
                        autoComplete="off"
                        initialValues={{ deductionType: 'full', installments: 2 }}
                    >
                        <FormSectionTitle>Advance Request Details</FormSectionTitle>

                        <FormFieldsGrid>
                            <Form.Item
                                name="staffId"
                                label="Select Staff"
                                rules={[{ required: true, message: 'Please select staff!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select staff member"
                                    options={allEmployees.map(emp => ({
                                        value: emp.id,
                                        label: `${emp.name} (${emp.staffIdCode})`,
                                    }))}
                                    showSearch
                                    filterOption={(input, option) =>
                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                name="amount"
                                label="Advance Amount (Rs.)"
                                rules={[
                                    { required: true, message: 'Please enter advance amount!' },
                                    { type: 'number', min: 1, message: 'Amount must be greater than 0' },
                                ]}
                            >
                                <InputNumber
                                    style={{ width: '100%' }}
                                    size="large"
                                    placeholder="Enter amount"
                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="deductionType"
                                label="Deduction Type"
                                rules={[{ required: true, message: 'Please select deduction type!' }]}
                            >
                                <Radio.Group
                                    onChange={(e) => setDeductionType(e.target.value)}
                                    buttonStyle="solid"
                                >
                                    <Radio.Button value="full">Full Next Month</Radio.Button>
                                    <Radio.Button value="installment">Installments</Radio.Button>
                                </Radio.Group>
                            </Form.Item>

                            {deductionType === 'installment' && (
                                <Form.Item
                                    name="installments"
                                    label="Number of Installments"
                                    rules={[
                                        { required: true, message: 'Please enter number of installments!' },
                                        { type: 'number', min: 2, max: 12, message: 'Installments must be between 2 and 12' },
                                    ]}
                                >
                                    <InputNumber
                                        style={{ width: '100%' }}
                                        size="large"
                                        placeholder="Enter number of installments"
                                    />
                                </Form.Item>
                            )}

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="reason"
                                    label="Reason for Advance"
                                >
                                    <AntdInput.TextArea rows={3} size="large" placeholder="Enter reason for advance request" />
                                </Form.Item>
                            </div>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button
                                    type="default"
                                    onClick={() => {
                                        setIsAdvanceModalOpen(false);
                                        advanceForm.resetFields();
                                        setDeductionType('full');
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={advanceMutation.isPending}
                                >
                                    Submit Request
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Payroll;
