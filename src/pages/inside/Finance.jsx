// Finance page - Professional salary distribution with tabs, payment history, and advance salary management

import { useState } from 'react';
import { Tag, Tabs, Modal, Form, Radio, InputNumber, Input as AntdInput } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import TableContainer from '@components/ui/TableContainer';
import DatePicker from '@components/ui/DatePicker';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import FormWrapper from '@components/ui/FormWrapper';
import { HiOutlineRefresh, HiOutlineCash, HiOutlineCurrencyDollar, HiOutlinePlus, HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi';
import { StaffContainer, StaffHeader, ActionBar, KPICardsGrid, FormSectionTitle, FormFieldsGrid, FormActionsContainer, FormActionsSpace } from './style';
import { theme } from '@theme/theme';
import {
    fetchSalaryDistribution,
    fetchFinanceStats,
    processSalaryPayment,
    fetchAllPaymentHistory,
    fetchAdvanceRequests,
    processAdvanceSalary,
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense
} from '@services/finance.service';
import { fetchAllEmployees } from '@services/attendance.service';
import { useMessage } from '@context/MessageProvider';

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const Finance = () => {
    const [form] = Form.useForm();
    const [advanceForm] = Form.useForm();
    const [expenseForm] = Form.useForm();
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [activeTab, setActiveTab] = useState('distribution');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [detailType, setDetailType] = useState('salary'); // 'salary', 'payment', 'advance', 'expense'
    const [deductionType, setDeductionType] = useState('full');
    const { showMessage } = useMessage();
    const queryClient = useQueryClient();

    const year = selectedDate?.year() || dayjs().year();
    const month = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: salaryData = [], isLoading, refetch } = useQuery({
        queryKey: ['salaryDistribution', year, month],
        queryFn: () => fetchSalaryDistribution(year, month),
    });

    const { data: statsData } = useQuery({
        queryKey: ['financeStats', year, month],
        queryFn: () => fetchFinanceStats(year, month),
    });

    const { data: paymentHistory = [], isLoading: isLoadingHistory } = useQuery({
        queryKey: ['paymentHistory', year, month],
        queryFn: () => fetchAllPaymentHistory(year, month),
    });

    const { data: advanceRequests = [], isLoading: isLoadingAdvances } = useQuery({
        queryKey: ['advanceRequests', year, month],
        queryFn: () => fetchAdvanceRequests(year, month),
    });

    const { data: allEmployees = [] } = useQuery({
        queryKey: ['allEmployees'],
        queryFn: fetchAllEmployees,
    });

    const { data: expenses = [], isLoading: isLoadingExpenses } = useQuery({
        queryKey: ['expenses', year, month],
        queryFn: () => fetchExpenses(year, month),
    });

    const expenseMutation = useMutation({
        mutationFn: (expenseData) => selectedExpense
            ? updateExpense(selectedExpense.id, expenseData)
            : createExpense(expenseData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses', year, month] });
            setIsExpenseModalOpen(false);
            expenseForm.resetFields();
            setSelectedExpense(null);
            showMessage('success', selectedExpense ? 'Expense updated successfully' : 'Expense created successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to process expense');
        },
    });

    const deleteExpenseMutation = useMutation({
        mutationFn: (expenseId) => deleteExpense(expenseId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses', year, month] });
            showMessage('success', 'Expense deleted successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to delete expense');
        },
    });

    const paymentMutation = useMutation({
        mutationFn: ({ staffId, amount, notes }) => processSalaryPayment(staffId, amount, year, month, notes),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['salaryDistribution', year, month] });
            queryClient.invalidateQueries({ queryKey: ['paymentHistory', year, month] });
            queryClient.invalidateQueries({ queryKey: ['financeStats', year, month] });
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
            queryClient.invalidateQueries({ queryKey: ['advanceRequests', year, month] });
            queryClient.invalidateQueries({ queryKey: ['salaryDistribution', year, month] });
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

    const handleAddExpense = () => {
        setSelectedExpense(null);
        expenseForm.resetFields();
        setIsExpenseModalOpen(true);
    };

    const handleEditExpense = (expense) => {
        setSelectedExpense(expense);
        expenseForm.setFieldsValue({
            ...expense,
            date: dayjs(expense.date),
        });
        setIsExpenseModalOpen(true);
    };

    const handleDeleteExpense = (expenseId) => {
        Modal.confirm({
            title: 'Delete Expense',
            content: 'Are you sure you want to delete this expense?',
            okText: 'Delete',
            okType: 'danger',
            onOk: () => deleteExpenseMutation.mutate(expenseId),
        });
    };

    const handleExpenseSubmit = (values) => {
        expenseMutation.mutate({
            ...values,
            date: values.date.format('YYYY-MM-DD'),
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

    const expenseColumns = [
        {
            title: 'DATE',
            dataIndex: 'date',
            key: 'date',
            render: (date) => dayjs(date).format('MMM DD, YYYY'),
        },
        {
            title: 'CATEGORY',
            dataIndex: 'category',
            key: 'category',
            render: (category) => (
                <Tag color="blue">{category}</Tag>
            ),
        },
        {
            title: 'DESCRIPTION',
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: 'AMOUNT',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: (amount) => (
                <span style={{ color: theme.colors.error, fontWeight: 600 }}>
                    {formatPKR(amount)}
                </span>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'paid' ? 'success' : 'warning'}>
                    {status === 'paid' ? 'Paid' : 'Pending'}
                </Tag>
            ),
        },
        {
            title: 'ACTIONS',
            key: 'actions',
            align: 'center',
            width: 150,
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="default"
                        size="small"
                        onClick={() => handleViewDetails(record, 'expense')}
                    >
                        View
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<HiOutlinePencil />}
                        onClick={() => handleEditExpense(record)}
                    />
                    <Button
                        type="default"
                        size="small"
                        danger
                        icon={<HiOutlineTrash />}
                        onClick={() => handleDeleteExpense(record.id)}
                    />
                </div>
            ),
        },
    ];

    const tabItems = [
        {
            key: 'distribution',
            label: 'Salary Distribution',
            children: (
                <Container $marginTop={24}>
                    <TableContainer
                        title="Salary Distribution"
                        showSearch={true}
                        searchPlaceholder="Search by name, staff ID, department..."
                        dataSource={salaryData}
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
                    <TableContainer
                        title="Payment History"
                        showSearch={true}
                        searchPlaceholder="Search by staff name, ID..."
                        dataSource={paymentHistory}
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
                        dataSource={advanceRequests}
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
        {
            key: 'expenses',
            label: 'Other Expenses',
            children: (
                <Container $marginTop={24}>
                    <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            type="primary"
                            icon={<HiOutlinePlus />}
                            onClick={handleAddExpense}
                            size="large"
                        >
                            Add Expense
                        </Button>
                    </div>
                    <TableContainer
                        title="Other Expenses"
                        showSearch={true}
                        searchPlaceholder="Search by category, description..."
                        dataSource={expenses}
                        columns={expenseColumns}
                        rowKey="id"
                        loading={isLoadingExpenses}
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
                <ActionBar>
                    <DatePicker
                        picker="month"
                        value={selectedDate}
                        onChange={(date) => setSelectedDate(date || dayjs())}
                        size="large"
                        $width="200px"
                    />
                    <Button
                        icon={<HiOutlineRefresh />}
                        onClick={handleRefresh}
                        size="large"
                    >
                        Refresh
                    </Button>
                </ActionBar>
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

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="deductionType"
                                    label="Deduction Type"
                                    rules={[{ required: true, message: 'Please select deduction type!' }]}
                                >
                                    <Radio.Group
                                        onChange={(e) => setDeductionType(e.target.value)}
                                        size="large"
                                    >
                                        <Radio value="full">Full Deduction (Next Month)</Radio>
                                        <Radio value="installment">Divide into Installments</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </div>

                            {deductionType === 'installment' && (
                                <Form.Item
                                    name="installments"
                                    label="Number of Installments (Months)"
                                    rules={[
                                        { required: true, message: 'Please enter number of installments!' },
                                        { type: 'number', min: 2, max: 12, message: 'Installments must be between 2 and 12' },
                                    ]}
                                >
                                    <InputNumber
                                        style={{ width: '100%' }}
                                        size="large"
                                        placeholder="Enter number of months"
                                        min={2}
                                        max={12}
                                    />
                                </Form.Item>
                            )}

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="reason"
                                    label="Reason for Advance"
                                    rules={[{ required: true, message: 'Please provide reason!' }]}
                                >
                                    <AntdInput.TextArea rows={3} size="large" placeholder="Enter reason for advance salary" />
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

            {/* Expense Modal */}
            <Modal
                title={selectedExpense ? 'Edit Expense' : 'Add Expense'}
                open={isExpenseModalOpen}
                onCancel={() => {
                    setIsExpenseModalOpen(false);
                    expenseForm.resetFields();
                    setSelectedExpense(null);
                }}
                footer={null}
                width={700}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={expenseForm}
                        layout="vertical"
                        onFinish={handleExpenseSubmit}
                        autoComplete="off"
                        initialValues={{ status: 'pending' }}
                    >
                        <FormSectionTitle>Expense Details</FormSectionTitle>

                        <FormFieldsGrid>
                            <Form.Item
                                name="category"
                                label="Category"
                                rules={[{ required: true, message: 'Please select category!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select category"
                                    options={[
                                        { value: 'Utilities', label: 'Utilities' },
                                        { value: 'Supplies', label: 'Supplies' },
                                        { value: 'Maintenance', label: 'Maintenance' },
                                        { value: 'Equipment', label: 'Equipment' },
                                        { value: 'Other', label: 'Other' },
                                    ]}
                                />
                            </Form.Item>

                            <Form.Item
                                name="amount"
                                label="Amount (Rs.)"
                                rules={[
                                    { required: true, message: 'Please enter amount!' },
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

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="description"
                                    label="Description"
                                    rules={[{ required: true, message: 'Please enter description!' }]}
                                >
                                    <AntdInput size="large" placeholder="Enter expense description" />
                                </Form.Item>
                            </div>

                            <Form.Item
                                name="date"
                                label="Date"
                                rules={[{ required: true, message: 'Please select date!' }]}
                            >
                                <DatePicker $width="100%" size="large" />
                            </Form.Item>

                            <Form.Item
                                name="status"
                                label="Status"
                                rules={[{ required: true, message: 'Please select status!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select status"
                                    options={[
                                        { value: 'paid', label: 'Paid' },
                                        { value: 'pending', label: 'Pending' },
                                    ]}
                                />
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
                                        setIsExpenseModalOpen(false);
                                        expenseForm.resetFields();
                                        setSelectedExpense(null);
                                    }}
                                    size="large"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={expenseMutation.isPending}
                                >
                                    {selectedExpense ? 'Update Expense' : 'Add Expense'}
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            {/* Details Modal */}
            <Modal
                title={`${detailType.charAt(0).toUpperCase() + detailType.slice(1)} Details`}
                open={isDetailsModalOpen}
                onCancel={() => {
                    setIsDetailsModalOpen(false);
                    setSelectedDetail(null);
                }}
                footer={null}
                width={700}
            >
                {selectedDetail && (
                    <div style={{ padding: '16px 0' }}>
                        {detailType === 'salary' && (
                            <div>
                                <div style={{ marginBottom: '24px', padding: '16px', background: theme.colors.background.light, borderRadius: '8px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>Staff Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Name</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.name}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Staff ID</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.staffIdCode}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Role</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.role}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Department</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.department}</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '24px', padding: '16px', background: theme.colors.background.light, borderRadius: '8px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>Salary Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Monthly Salary</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.primary }}>{formatPKR(selectedDetail.monthlySalary)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Per Day Salary</div>
                                            <div style={{ fontWeight: 600 }}>{formatPKR(selectedDetail.perDaySalary)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Working Days/Month</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.workingDaysPerMonth}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Days Worked</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.daysWorked}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Calculated Salary</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.primary }}>{formatPKR(selectedDetail.calculatedSalary)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Paid Amount</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.success }}>{formatPKR(selectedDetail.paidAmount)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Balance</div>
                                            <div style={{ fontWeight: 600, color: selectedDetail.balance > 0 ? theme.colors.error : theme.colors.success }}>{formatPKR(selectedDetail.balance)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Payment Status</div>
                                            <Tag color={selectedDetail.paymentStatus === 'Paid' ? 'success' : 'warning'}>{selectedDetail.paymentStatus}</Tag>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        {detailType === 'payment' && (
                            <div>
                                <div style={{ marginBottom: '24px', padding: '16px', background: theme.colors.background.light, borderRadius: '8px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>Payment Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Staff Name</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.staffName}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Staff ID</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.staffIdCode}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Amount</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.primary }}>{formatPKR(selectedDetail.amount)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Payment Date</div>
                                            <div style={{ fontWeight: 600 }}>{dayjs(selectedDetail.paymentDate).format('MMM DD, YYYY')}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Payment Type</div>
                                            <Tag color={selectedDetail.paymentType === 'salary' ? 'blue' : 'orange'}>{selectedDetail.paymentType === 'salary' ? 'Salary' : 'Advance'}</Tag>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Status</div>
                                            <Tag color={selectedDetail.status === 'completed' ? 'success' : 'warning'}>{selectedDetail.status === 'completed' ? 'Completed' : 'Pending'}</Tag>
                                        </div>
                                        {selectedDetail.notes && (
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Notes</div>
                                                <div>{selectedDetail.notes}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        {detailType === 'advance' && (
                            <div>
                                <div style={{ marginBottom: '24px', padding: '16px', background: theme.colors.background.light, borderRadius: '8px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>Advance Salary Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Staff Name</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.staffName}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Staff ID</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.staffIdCode}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Amount</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.primary }}>{formatPKR(selectedDetail.amount)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Request Date</div>
                                            <div style={{ fontWeight: 600 }}>{dayjs(selectedDetail.requestDate).format('MMM DD, YYYY')}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Deduction Type</div>
                                            <Tag color={selectedDetail.deductionType === 'full' ? 'red' : 'blue'}>
                                                {selectedDetail.deductionType === 'full' ? 'Full (Next Month)' : `${selectedDetail.installments} Installments`}
                                            </Tag>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Remaining Amount</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.error }}>{formatPKR(selectedDetail.remainingAmount)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Status</div>
                                            <Tag color={selectedDetail.status === 'approved' ? 'success' : 'warning'}>{selectedDetail.status === 'approved' ? 'Approved' : 'Pending'}</Tag>
                                        </div>
                                        {selectedDetail.reason && (
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Reason</div>
                                                <div>{selectedDetail.reason}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        {detailType === 'expense' && (
                            <div>
                                <div style={{ marginBottom: '24px', padding: '16px', background: theme.colors.background.light, borderRadius: '8px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>Expense Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Category</div>
                                            <Tag color="blue">{selectedDetail.category}</Tag>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Amount</div>
                                            <div style={{ fontWeight: 600, color: theme.colors.error }}>{formatPKR(selectedDetail.amount)}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Date</div>
                                            <div style={{ fontWeight: 600 }}>{dayjs(selectedDetail.date).format('MMM DD, YYYY')}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Status</div>
                                            <Tag color={selectedDetail.status === 'paid' ? 'success' : 'warning'}>{selectedDetail.status === 'paid' ? 'Paid' : 'Pending'}</Tag>
                                        </div>
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Description</div>
                                            <div style={{ fontWeight: 600 }}>{selectedDetail.description}</div>
                                        </div>
                                        {selectedDetail.paymentMethod && (
                                            <div>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Payment Method</div>
                                                <div>{selectedDetail.paymentMethod}</div>
                                            </div>
                                        )}
                                        {selectedDetail.notes && (
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <div style={{ fontSize: '12px', color: theme.colors.text.secondary, marginBottom: '4px' }}>Notes</div>
                                                <div>{selectedDetail.notes}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </StaffContainer>
    );
};

export default Finance;
