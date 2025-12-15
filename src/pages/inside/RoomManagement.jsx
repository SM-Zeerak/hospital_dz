// Room management page for managing hospital rooms

import { useState, useMemo } from 'react';
import { Form, Modal, Tag } from 'antd';
import { HiPlus } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import FormWrapper from '@components/ui/FormWrapper';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import { StaffContainer, StaffHeader, ActionBar, FormSectionDivider, FormSectionTitle, FormFieldsGrid, FormFullWidthField, KPICardsGrid, FormActionsContainer, FormActionsSpace } from './style';
import { theme } from '@theme/theme';
import { fetchRooms, createRoom, updateRoom, deleteRoom } from '@services/rooms.service';

const roomSchema = z.object({
    roomNumber: z.string().min(1, 'Room number is required'),
    floor: z.string().min(1, 'Floor is required'),
    type: z.string().min(1, 'Room type is required'),
    bedQuantity: z.string().min(1, 'Bed quantity is required'),
    bedCharges: z.string().min(1, 'Bed charges is required'),
    bedStatus: z.string().min(1, 'Bed status is required'),
    status: z.string().min(1, 'Status is required'),
});

export const ROOM_TYPES = [
    { value: 'private', label: 'Private' },
    { value: 'semi-private', label: 'Semi-Private' },
    { value: 'general', label: 'General' },
    { value: 'deluxe', label: 'Deluxe' },
    { value: 'icu', label: 'ICU' },
    { value: 'ward', label: 'Ward' },
];

export const ROOM_STATUSES = [
    { value: 'available', label: 'Available' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'under-maintenance', label: 'Under Maintenance' },
];

export const BED_STATUSES = [
    { value: 'available', label: 'Available' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'under-maintenance', label: 'Under Maintenance' },
];

const RoomManagement = () => {
    const [form] = Form.useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: roomsData = [], isLoading } = useQuery({
        queryKey: ['rooms'],
        queryFn: fetchRooms,
    });

    // Calculate statistics for analytics cards
    const roomStats = useMemo(() => {
        const total = roomsData.length;
        const available = roomsData.filter((room) => room.status === 'available').length;
        const reserved = roomsData.filter((room) => room.status === 'reserved').length;
        const underMaintenance = roomsData.filter((room) => room.status === 'under-maintenance').length;
        
        const sampleChartData = [
            { grey: 60, red: 40 },
            { grey: 70, red: 30 },
            { grey: 50, red: 50 },
            { grey: 80, red: 20 },
            { grey: 65, red: 35 },
            { grey: 75, red: 25 },
        ];

        return {
            total,
            available,
            reserved,
            underMaintenance,
            chartData: sampleChartData,
        };
    }, [roomsData]);

    const createMutation = useMutation({
        mutationFn: createRoom,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rooms'] });
            setIsModalOpen(false);
            form.resetFields();
            setEditingRoom(null);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => updateRoom(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rooms'] });
            setIsModalOpen(false);
            form.resetFields();
            setEditingRoom(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteRoom,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['rooms'] });
        },
    });

    const handleSubmit = async (values) => {
        try {
            const validated = roomSchema.parse(values);
            if (editingRoom) {
                updateMutation.mutate({ id: editingRoom.id, data: validated });
            } else {
                createMutation.mutate(validated);
            }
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

    const handleCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
        setEditingRoom(null);
    };

    const handleEdit = (record) => {
        setEditingRoom(record);
        form.setFieldsValue({
            roomNumber: record.roomNumber,
            floor: record.floor,
            type: record.type,
            bedQuantity: record.bedQuantity.toString(),
            bedCharges: record.bedCharges.toString(),
            bedStatus: record.bedStatus,
            status: record.status,
        });
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Delete Room',
            content: 'Are you sure you want to delete this room?',
            onOk: () => {
                deleteMutation.mutate(id);
            },
        });
    };

    const handleRowClick = (record) => {
        navigate(`/rooms/${record.id}`, { state: { room: record } });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'available':
                return 'green';
            case 'reserved':
                return 'orange';
            case 'under-maintenance':
                return 'red';
            default:
                return 'default';
        }
    };

    const columns = [
        {
            title: 'Room Number',
            dataIndex: 'roomNumber',
            key: 'roomNumber',
        },
        {
            title: 'Floor',
            dataIndex: 'floor',
            key: 'floor',
            responsive: ['md'],
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => ROOM_TYPES.find((r) => r.value === type)?.label || type,
            responsive: ['md'],
        },
        {
            title: 'Bed Quantity',
            dataIndex: 'bedQuantity',
            key: 'bedQuantity',
            responsive: ['lg'],
        },
        {
            title: 'Bed Charges',
            dataIndex: 'bedCharges',
            key: 'bedCharges',
            render: (charges) => `Rs. ${charges}`,
            responsive: ['lg'],
        },
        {
            title: 'Bed Status',
            dataIndex: 'bedStatus',
            key: 'bedStatus',
            render: (status) => {
                const color = getStatusColor(status);
                const text = BED_STATUSES.find((s) => s.value === status)?.label || status;
                return <Tag color={color}>{text}</Tag>;
            },
            responsive: ['md'],
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const color = getStatusColor(status);
                const text = ROOM_STATUSES.find((s) => s.value === status)?.label || status;
                return <Tag color={color}>{text}</Tag>;
            },
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Button
                        type="primary"
                        icon={<HiPlus />}
                        onClick={() => {
                            setEditingRoom(null);
                            form.resetFields();
                            setIsModalOpen(true);
                        }}
                        size="large"
                    >
                        Add Room
                    </Button>
                </ActionBar>
            </StaffHeader>

            {/* Analytics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={4}>
                    <AnalyticsCard
                        title="Total Rooms"
                        value={roomStats.total.toString()}
                        change={{
                            value: '+2.5%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="🏥"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Available"
                        value={roomStats.available.toString()}
                        change={{
                            value: '+5.1%',
                            isPositive: true,
                            text: 'vs last month'
                        }}
                        icon="✅"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Reserved"
                        value={roomStats.reserved.toString()}
                        change={{
                            value: '-2.3%',
                            isPositive: false,
                            text: 'vs last month'
                        }}
                        icon="🔒"
                        chartData={roomStats.chartData}
                    />
                    <AnalyticsCard
                        title="Under Maintenance"
                        value={roomStats.underMaintenance.toString()}
                        change={{
                            value: '+1.2%',
                            isPositive: false,
                            text: 'vs last month'
                        }}
                        icon="🔧"
                        chartData={roomStats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Room Management"
                    showSearch={true}
                    searchPlaceholder="Search rooms by number, floor, type..."
                    dataSource={roomsData}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    onRow={(record) => ({
                        onClick: () => handleRowClick(record),
                        style: { cursor: 'pointer' },
                    })}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: false,
                        showQuickJumper: false,
                        responsive: true,
                    }}
                />
            </Container>

            <Modal
                title={editingRoom ? 'Edit Room' : 'Add Room'}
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
                        <FormSectionTitle>Room Information</FormSectionTitle>
                        <FormFieldsGrid>
                            <Form.Item
                                name="roomNumber"
                                label="Room Number"
                                rules={[{ required: true, message: 'Please input room number!' }]}
                            >
                                <Input size="large" placeholder="Enter room number" />
                            </Form.Item>

                            <Form.Item
                                name="floor"
                                label="Floor"
                                rules={[{ required: true, message: 'Please input floor!' }]}
                            >
                                <Input size="large" placeholder="Enter floor number" />
                            </Form.Item>

                            <Form.Item
                                name="type"
                                label="Room Type"
                                rules={[{ required: true, message: 'Please select room type!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select room type"
                                    options={ROOM_TYPES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="bedQuantity"
                                label="Bed Quantity"
                                rules={[{ required: true, message: 'Please input bed quantity!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter bed quantity" />
                            </Form.Item>

                            <Form.Item
                                name="bedCharges"
                                label="Bed Charges (Rs.)"
                                rules={[{ required: true, message: 'Please input bed charges!' }]}
                            >
                                <Input size="large" type="number" placeholder="Enter bed charges" />
                            </Form.Item>

                            <Form.Item
                                name="bedStatus"
                                label="Bed Status"
                                rules={[{ required: true, message: 'Please select bed status!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select bed status"
                                    options={BED_STATUSES}
                                />
                            </Form.Item>

                            <Form.Item
                                name="status"
                                label="Room Status"
                                rules={[{ required: true, message: 'Please select room status!' }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select room status"
                                    options={ROOM_STATUSES}
                                />
                            </Form.Item>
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
                                    loading={createMutation.isPending || updateMutation.isPending}
                                >
                                    {editingRoom ? 'Update Room' : 'Add Room'}
                                </Button>
                            </FormActionsSpace>
                        </FormActionsContainer>
                    </Form>
                </FormWrapper>
            </Modal>
        </StaffContainer>
    );
};

export default RoomManagement;
