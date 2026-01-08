// Room detail page for viewing room information

import { useParams, useNavigate } from 'react-router-dom';
import { Descriptions, Button, Tag } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import { useQuery } from '@tanstack/react-query';
import { StaffContainer, StaffHeader, ActionBar, DetailContainer, ErrorMessage } from './style';
import { ROOM_TYPES, ROOM_STATUSES, BED_STATUSES } from './RoomManagement';
import { theme } from '@theme/theme';
import Container from '@components/ui/Container';
import { fetchRoomById } from '@services/rooms.service';

const RoomDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: room, isLoading } = useQuery({
        queryKey: ['room', id],
        queryFn: () => fetchRoomById(id),
        enabled: !!id,
    });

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

    if (isLoading) {
        return (
            <StaffContainer>
                <DetailContainer>Loading...</DetailContainer>
            </StaffContainer>
        );
    }

    if (!room) {
        return (
            <StaffContainer>
                <ErrorMessage>Room not found</ErrorMessage>
                <Button onClick={() => navigate('/rooms')}>Back to Room Management</Button>
            </StaffContainer>
        );
    }

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Button
                        icon={<HiArrowLeft />}
                        onClick={() => navigate('/rooms')}
                        size="large"
                    >
                        Back to List
                    </Button>
                </ActionBar>
            </StaffHeader>

            <Container $marginTop={24}>
                <DetailContainer>
                    <Descriptions
                        title={`Room ${room.roomNumber}`}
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
                        <Descriptions.Item label="Room Number">
                            {room.roomNumber || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Floor">
                            {room.floor || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Room Type">
                            {ROOM_TYPES.find((r) => r.value === room.type)?.label || room.type || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Bed Quantity">
                            {room.bedQuantity || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Bed Charges">
                            {room.bedCharges ? `Rs. ${room.bedCharges}` : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Bed Status">
                            {room.bedStatus ? (
                                <Tag color={getStatusColor(room.bedStatus)}>
                                    {BED_STATUSES.find((s) => s.value === room.bedStatus)?.label || room.bedStatus}
                                </Tag>
                            ) : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Room Status">
                            {room.status ? (
                                <Tag color={getStatusColor(room.status)}>
                                    {ROOM_STATUSES.find((s) => s.value === room.status)?.label || room.status}
                                </Tag>
                            ) : 'N/A'}
                        </Descriptions.Item>
                    </Descriptions>
                </DetailContainer>
            </Container>
        </StaffContainer>
    );
};

export default RoomDetail;

