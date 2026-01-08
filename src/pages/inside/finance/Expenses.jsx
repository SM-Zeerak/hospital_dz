import { useState, useMemo } from 'react';
import { Tag, Modal, Form, Input as AntdInput, InputNumber, Radio, DatePicker as AntdDatePicker, Descriptions, Space } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import TableContainer from '@components/ui/TableContainer';
import DatePicker from '@components/ui/DatePicker';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import Select from '@components/ui/Select';
import FormWrapper from '@components/ui/FormWrapper';
import { HiOutlineRefresh, HiOutlinePlus, HiOutlineTrash, HiOutlinePencil, HiOutlineLightningBolt } from 'react-icons/hi';
import { StaffContainer, StaffHeader, ActionBar, FormFieldsGrid, FormActionsContainer, FormActionsSpace, FormSectionTitle } from '../style';
import { theme } from '@theme/theme';
import {
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense
} from '@services/finance.service';
import { useMessage } from '@context/MessageProvider';
import Text from '@components/ui/Text';

dayjs.extend(isBetween);
const { RangePicker } = AntdDatePicker;

const formatPKR = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 'Rs. 0';
    }
    return `Rs. ${new Intl.NumberFormat('en-PK').format(value)}`;
};

const Expenses = () => {
    const [expenseForm] = Form.useForm();
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const { showMessage } = useMessage();
    const queryClient = useQueryClient();

    // Fetch by month
    const fetchYear = selectedDate?.year() || dayjs().year();
    const fetchMonth = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: rawExpenses = [], isLoading: isLoadingExpenses, refetch } = useQuery({
        queryKey: ['expenses', fetchYear, fetchMonth],
        queryFn: () => fetchExpenses(fetchYear, fetchMonth),
    });

    const filteredExpenses = useMemo(() => {
        return rawExpenses.filter(item => {
            const itemDate = dayjs(item.date);
            if (filterType === 'daily') {
                return itemDate.isSame(selectedDate, 'day');
            } else if (filterType === 'monthly') {
                return itemDate.isSame(selectedDate, 'month');
            } else if (filterType === 'custom' && dateRange) {
                return itemDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
            }
            return true;
        });
    }, [rawExpenses, filterType, selectedDate, dateRange]);

    const expenseMutation = useMutation({
        mutationFn: (expenseData) => selectedExpense
            ? updateExpense(selectedExpense.id, expenseData)
            : createExpense(expenseData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            setIsExpenseModalOpen(false);
            expenseForm.resetFields();
            setSelectedExpense(null);
            setSelectedCategory(null);
            showMessage('success', selectedExpense ? 'Expense updated successfully' : 'Expense recorded successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to process expense');
        },
    });

    const deleteExpenseMutation = useMutation({
        mutationFn: (expenseId) => deleteExpense(expenseId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            showMessage('success', 'Expense deleted successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to delete expense');
        },
    });

    const handleAddExpense = () => {
        setSelectedExpense(null);
        setSelectedCategory(null);
        expenseForm.resetFields();
        setIsExpenseModalOpen(true);
    };

    const handleEditExpense = (expense) => {
        setSelectedExpense(expense);
        setSelectedCategory(expense.category);
        expenseForm.setFieldsValue({
            ...expense,
            date: dayjs(expense.date),
            ...(expense.utilityInfo ? {
                consumerId: expense.utilityInfo.consumerId,
                billingMonth: expense.utilityInfo.billingMonth,
                dueDate: expense.utilityInfo.dueDate ? dayjs(expense.utilityInfo.dueDate) : null
            } : {})
        });
        setIsExpenseModalOpen(true);
    };

    const handleExpenseSubmit = (values) => {
        const payload = {
            ...values,
            date: values.date.format('YYYY-MM-DD'),
            utilityInfo: values.category === 'Utilities' ? {
                consumerId: values.consumerId,
                billingMonth: values.billingMonth,
                dueDate: values.dueDate?.format?.('YYYY-MM-DD') || null
            } : null
        };
        expenseMutation.mutate(payload);
    };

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
                <Tag color={category === 'Utilities' ? 'orange' : 'blue'}>
                    {category === 'Utilities' && <HiOutlineLightningBolt style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
                    {category.toUpperCase()}
                </Tag>
            ),
        },
        {
            title: 'DESCRIPTION',
            dataIndex: 'description',
            key: 'description',
            render: (desc, record) => (
                <div>
                    <Text $fontWeight="500">{desc}</Text>
                    {record.utilityInfo?.consumerId && (
                        <div style={{ fontSize: '11px', color: theme.colors.text.secondary }}>ID: {record.utilityInfo.consumerId}</div>
                    )}
                </div>
            )
        },
        {
            title: 'AMOUNT',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: (amount) => (
                <Text $color={theme.colors.error} $fontWeight="700">
                    {formatPKR(amount)}
                </Text>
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
                <Space>
                    <Button
                        type="default"
                        size="small"
                        onClick={() => {
                            setSelectedDetail(record);
                            setIsDetailsModalOpen(true);
                        }}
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
                        onClick={() => {
                            Modal.confirm({
                                title: 'Delete Expense',
                                content: 'Are you sure?',
                                onOk: () => deleteExpenseMutation.mutate(record.id)
                            });
                        }}
                    />
                </Space>
            ),
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>Expenses & Utilities</h1>
                        <p style={{ color: theme.colors.text.secondary, margin: 0 }}>Operational costs and bill management</p>
                    </div>
                    <ActionBar>
                        <Button
                            icon={<HiOutlineRefresh />}
                            onClick={() => refetch()}
                            size="large"
                        >
                            Refresh
                        </Button>
                        <Button
                            type="primary"
                            icon={<HiOutlinePlus />}
                            onClick={handleAddExpense}
                            size="large"
                        >
                            Add Expense
                        </Button>
                    </ActionBar>
                </div>
            </StaffHeader>

            <Container $marginTop={24}>
                <div style={{ marginBottom: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Radio.Group
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        buttonStyle="solid"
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

                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                        <Text $fontSize="12px" $color={theme.colors.text.secondary}>TOTAL EXPENSES</Text>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: theme.colors.error }}>
                            {formatPKR(filteredExpenses.reduce((sum, item) => sum + (item.amount || 0), 0))}
                        </div>
                    </div>
                </div>

                <TableContainer
                    title="Expense Ledger"
                    showSearch={true}
                    dataSource={filteredExpenses}
                    columns={expenseColumns}
                    rowKey="id"
                    loading={isLoadingExpenses}
                />
            </Container>

            <Modal
                title={selectedExpense ? 'Edit Expense Record' : 'Record New Expense'}
                open={isExpenseModalOpen}
                onCancel={() => setIsExpenseModalOpen(false)}
                footer={null}
                width={700}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={expenseForm}
                        layout="vertical"
                        onFinish={handleExpenseSubmit}
                        initialValues={{ date: dayjs(), status: 'pending', category: 'Utilities' }}
                        onValuesChange={(changed) => {
                            if (changed.category) setSelectedCategory(changed.category);
                        }}
                    >
                        <FormSectionTitle>Basic Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="category"
                                label="Expense Category"
                                rules={[{ required: true }]}
                            >
                                <Select size="large">
                                    <Option value="Salaries">Salaries & Payroll</Option>
                                    <Option value="Medical Supplies">Medical Supplies</Option>
                                    <Option value="Utilities">Utilities (Bills)</Option>
                                    <Option value="Equipment">Equipment & Tech</Option>
                                    <Option value="Maintenance">Maintenance & Repair</Option>
                                    <Option value="Misc">Miscellaneous</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="amount"
                                label="Amount (Rs.)"
                                rules={[{ required: true }]}
                            >
                                <InputNumber
                                    style={{ width: '100%' }}
                                    size="large"
                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>

                            <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                                <DatePicker style={{ width: '100%' }} size="large" />
                            </Form.Item>

                            <Form.Item name="status" label="Payment Status" rules={[{ required: true }]}>
                                <Select size="large">
                                    <Option value="pending">Pending</Option>
                                    <Option value="paid">Paid</Option>
                                </Select>
                            </Form.Item>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                                    <AntdInput size="large" placeholder="e.g. Electricity Bill for Ground Floor" />
                                </Form.Item>
                            </div>
                        </FormFieldsGrid>

                        {selectedCategory === 'Utilities' && (
                            <>
                                <FormSectionTitle style={{ marginTop: '24px' }}>Utility Bill Details</FormSectionTitle>
                                <FormFieldsGrid>
                                    <Form.Item name="consumerId" label="Consumer / Meter ID">
                                        <AntdInput size="large" placeholder="Enter Consumer ID" />
                                    </Form.Item>
                                    <Form.Item name="billingMonth" label="Billing Month">
                                        <AntdInput size="large" placeholder="e.g. Jan 2025" />
                                    </Form.Item>
                                    <Form.Item name="dueDate" label="Due Date">
                                        <AntdDatePicker style={{ width: '100%' }} size="large" />
                                    </Form.Item>
                                </FormFieldsGrid>
                            </>
                        )}

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button onClick={() => setIsExpenseModalOpen(false)} size="large">Cancel</Button>
                                <Button type="primary" htmlType="submit" size="large" loading={expenseMutation.isPending}>
                                    {selectedExpense ? 'Update Expense' : 'Save Expense Record'}
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>

            <Modal
                title="Expense Document Detail"
                open={isDetailsModalOpen}
                onCancel={() => setIsDetailsModalOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailsModalOpen(false)}>Close</Button>]}
                width={600}
            >
                {selectedDetail && (
                    <Descriptions bordered column={1} size="small" style={{ marginTop: '16px' }}>
                        <Descriptions.Item label="Category">{selectedDetail.category}</Descriptions.Item>
                        <Descriptions.Item label="Description">{selectedDetail.description}</Descriptions.Item>
                        <Descriptions.Item label="Amount">
                            <Text $color={theme.colors.error} $fontWeight="700">{formatPKR(selectedDetail.amount)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Date">{dayjs(selectedDetail.date).format('MMMM DD, YYYY')}</Descriptions.Item>
                        <Descriptions.Item label="Status">
                            <Tag color={selectedDetail.status === 'paid' ? 'success' : 'warning'}>
                                {selectedDetail.status?.toUpperCase()}
                            </Tag>
                        </Descriptions.Item>
                        {selectedDetail.utilityInfo && (
                            <>
                                <Descriptions.Item label="Consumer ID">{selectedDetail.utilityInfo.consumerId || 'N/A'}</Descriptions.Item>
                                <Descriptions.Item label="Billing Month">{selectedDetail.utilityInfo.billingMonth || 'N/A'}</Descriptions.Item>
                                <Descriptions.Item label="Payment Due Date">
                                    {selectedDetail.utilityInfo.dueDate ? dayjs(selectedDetail.utilityInfo.dueDate).format('MMM DD, YYYY') : 'N/A'}
                                </Descriptions.Item>
                            </>
                        )}
                        <Descriptions.Item label="Notes">{selectedDetail.notes || 'No extra notes'}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </StaffContainer>
    );
};

export default Expenses;
