import { useState, useMemo } from 'react';
import { Tag, Radio, Modal, Form, Input as AntdInput, InputNumber, Select, DatePicker, Space } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import Container from '@components/ui/Container';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import FormWrapper from '@components/ui/FormWrapper';
import { StaffContainer, StaffHeader, ActionBar, FormFieldsGrid, FormActionsContainer, FormActionsSpace, FormSectionTitle } from '../style';
import { theme } from '@theme/theme';
import { HiOutlinePlus, HiOutlineRefresh, HiOutlineSearch } from 'react-icons/hi';
import { useMessage } from '@context/MessageProvider';
import { fetchPatientPayments, createPatientPayment } from '@services/finance.service';
import Text from '@components/ui/Text';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Option } = Select;

const Payments = () => {
    const [filterType, setFilterType] = useState('monthly');
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [form] = Form.useForm();
    const { showMessage } = useMessage();
    const queryClient = useQueryClient();

    // Fetch Year/Month for API
    const fetchYear = selectedDate?.year() || dayjs().year();
    const fetchMonth = (selectedDate?.month() ?? dayjs().month()) + 1;

    const { data: payments = [], isLoading, refetch } = useQuery({
        queryKey: ['patientPayments', fetchYear, fetchMonth],
        queryFn: () => fetchPatientPayments(fetchYear, fetchMonth),
    });

    const createPaymentMutation = useMutation({
        mutationFn: createPatientPayment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patientPayments'] });
            setIsModalOpen(false);
            form.resetFields();
            showMessage('success', 'Payment received and recorded successfully');
        },
        onError: () => {
            showMessage('error', 'Failed to record payment');
        }
    });

    const filteredPayments = useMemo(() => {
        let filtered = payments.filter(item => {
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

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(p =>
                p.patientName?.toLowerCase().includes(lowerSearch) ||
                p.billId?.toLowerCase().includes(lowerSearch) ||
                p.description?.toLowerCase().includes(lowerSearch)
            );
        }

        return filtered;
    }, [payments, filterType, selectedDate, dateRange, searchTerm]);

    const handleReceivePayment = (values) => {
        createPaymentMutation.mutate({
            ...values,
            date: values.date.format('YYYY-MM-DD'),
            status: 'completed'
        });
    };

    const columns = [
        {
            title: 'DATE',
            dataIndex: 'date',
            key: 'date',
            render: (date) => dayjs(date).format('MMM DD, YYYY')
        },
        {
            title: 'BILL ID',
            dataIndex: 'billId',
            key: 'billId',
            render: (id) => <Text $fontWeight="600" $color={theme.colors.primary}>{id || 'N/A'}</Text>
        },
        {
            title: 'PATIENT',
            dataIndex: 'patientName',
            key: 'patientName',
            render: (name) => <Text $fontWeight="500">{name || 'Walk-in'}</Text>
        },
        {
            title: 'CATEGORY',
            dataIndex: 'category',
            key: 'category',
            render: (cat) => <Tag color="blue">{cat}</Tag>
        },
        { title: 'METHOD', dataIndex: 'method', key: 'method' },
        {
            title: 'AMOUNT',
            dataIndex: 'amount',
            key: 'amount',
            align: 'right',
            render: (val) => (
                <Text $color={theme.colors.success} $fontWeight="700">
                    Rs. {val.toLocaleString()}
                </Text>
            )
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => <Tag color="success">PAID</Tag>
        }
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>Revenue & Billing</h1>
                        <p style={{ color: theme.colors.text.secondary, margin: 0 }}>Patient payments collection and history</p>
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
                            onClick={() => setIsModalOpen(true)}
                            size="large"
                        >
                            Receive Payment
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
                        <DatePicker value={selectedDate} onChange={setSelectedDate} allowClear={false} />
                    )}
                    {filterType === 'monthly' && (
                        <DatePicker picker="month" value={selectedDate} onChange={setSelectedDate} allowClear={false} />
                    )}
                    {filterType === 'custom' && (
                        <RangePicker value={dateRange} onChange={setDateRange} allowClear={false} />
                    )}

                    <div style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}>
                        <AntdInput
                            placeholder="Search Patient or Bill #"
                            prefix={<HiOutlineSearch />}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                        <Text $fontSize="12px" $color={theme.colors.text.secondary}>TOTAL COLLECTION</Text>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: theme.colors.success }}>
                            Rs. {filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}
                        </div>
                    </div>
                </div>

                <TableContainer
                    title="Revenue Transactions"
                    columns={columns}
                    dataSource={filteredPayments}
                    rowKey="id"
                    loading={isLoading}
                />
            </Container>

            <Modal
                title="Receive Payment"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={700}
                destroyOnClose
            >
                <FormWrapper>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleReceivePayment}
                        initialValues={{ date: dayjs(), method: 'Cash', category: 'OPD Collection' }}
                    >
                        <FormSectionTitle>Payment Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="billId"
                                label="Bill / Reference #"
                                rules={[{ required: true, message: 'Please enter bill ID' }]}
                            >
                                <AntdInput size="large" placeholder="e.g. BILL-1234" />
                            </Form.Item>

                            <Form.Item
                                name="patientName"
                                label="Patient Name"
                                rules={[{ required: true, message: 'Please enter patient name' }]}
                            >
                                <AntdInput size="large" placeholder="Enter patient name" />
                            </Form.Item>

                            <Form.Item
                                name="category"
                                label="Payment Category"
                                rules={[{ required: true }]}
                            >
                                <Select size="large">
                                    <Option value="OPD Collection">OPD Collection</Option>
                                    <Option value="IPD Collection">IPD Collection</Option>
                                    <Option value="Laboratory">Laboratory</Option>
                                    <Option value="Pharmacy">Pharmacy</Option>
                                    <Option value="Emergency">Emergency</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="amount"
                                label="Received Amount (Rs.)"
                                rules={[{ required: true, message: 'Please enter amount' }]}
                            >
                                <InputNumber
                                    style={{ width: '100%' }}
                                    size="large"
                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                />
                            </Form.Item>

                            <Form.Item
                                name="method"
                                label="Payment Method"
                                rules={[{ required: true }]}
                            >
                                <Select size="large">
                                    <Option value="Cash">Cash</Option>
                                    <Option value="Card">Card</Option>
                                    <Option value="Bank Transfer">Bank Transfer</Option>
                                    <Option value="Check">Check</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="date"
                                label="Payment Date"
                                rules={[{ required: true }]}
                            >
                                <DatePicker style={{ width: '100%' }} size="large" />
                            </Form.Item>

                            <div style={{ gridColumn: '1 / -1' }}>
                                <Form.Item
                                    name="description"
                                    label="Additional Notes / Details"
                                >
                                    <AntdInput.TextArea rows={2} placeholder="e.g. Follow-up consultation fee" />
                                </Form.Item>
                            </div>
                        </FormFieldsGrid>

                        <FormActionsContainer>
                            <FormActionsSpace>
                                <Button onClick={() => setIsModalOpen(false)} size="large">Cancel</Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={createPaymentMutation.isPending}
                                >
                                    Confirm Payment Receipt
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default Payments;
