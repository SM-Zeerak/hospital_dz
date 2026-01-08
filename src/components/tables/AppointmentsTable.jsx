// Appointments Table Component

import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Space, Tag, Button } from 'antd';
import { HiOutlineEye, HiOutlinePrinter } from 'react-icons/hi';
import { Table } from '@components/ui/Table';
import { theme } from '@theme/theme';
import dayjs from 'dayjs';

const defaultTheme = theme;

const TableWrapper = styled.div`
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    background: ${({ theme: t }) => t?.colors?.background?.paper || defaultTheme.colors.background.paper};
    border-radius: ${({ theme: t }) => t?.borderRadius?.md || defaultTheme.borderRadius.md};
    border: 1px solid ${({ theme: t }) => t?.colors?.border || defaultTheme.colors.border};

    &::-webkit-scrollbar {
        height: 6px;
    }

    &::-webkit-scrollbar-track {
        background: ${({ theme: t }) => t?.colors?.background?.paper || defaultTheme.colors.background.paper};
        border-radius: ${({ theme: t }) => t?.borderRadius?.sm || defaultTheme.borderRadius.sm};
    }

    &::-webkit-scrollbar-thumb {
        background: ${({ theme: t }) => t?.colors?.border || defaultTheme.colors.border};
        border-radius: ${({ theme: t }) => t?.borderRadius?.sm || defaultTheme.borderRadius.sm};

        &:hover {
            background: ${({ theme: t }) => t?.colors?.primary || defaultTheme.colors.primary};
        }
    }
`;

const AppointmentIdText = styled.span`
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
`;

const PatientNameText = styled.div`
    font-weight: 500;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
`;

const PatientPhoneText = styled.div`
    font-size: 12px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
`;

const DoctorNameText = styled.span`
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
`;

const AppointmentsTable = ({ appointments = [], onView, onPrint }) => {
    const getStatusColor = (status) => {
        const statusColors = {
            scheduled: 'blue',
            confirmed: 'green',
            completed: 'default',
            cancelled: 'red',
            pending: 'orange',
        };
        return statusColors[status?.toLowerCase()] || 'default';
    };

    const getStatusLabel = (status) => {
        if (!status) return 'N/A';
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    const getTypeLabel = (type) => {
        if (!type) return 'N/A';
        const typeMap = {
            new_visit: 'New Visit',
            follow_up: 'Follow-up',
            emergency: 'Emergency',
            consultation: 'Consultation',
        };
        return typeMap[type] || type;
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';
        return dayjs(date).format('MMM DD, YYYY');
    };

    const formatTime = (time) => {
        if (!time) return 'N/A';
        // If time is already formatted (e.g., "10:00 AM"), return as is
        if (time.includes('AM') || time.includes('PM')) {
            return time;
        }
        // If time is in HH:mm format, convert to 12-hour format
        if (time.includes(':')) {
            const [hours, minutes] = time.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour % 12 || 12;
            return `${hour12}:${minutes} ${ampm}`;
        }
        return time;
    };

    const columns = [
        {
            title: 'Appointment ID',
            key: 'appointmentId',
            render: (_, record) => {
                const appointmentId = record.appointmentId || `#APT${record.id?.slice(-8) || 'N/A'}`;
                return <AppointmentIdText>{appointmentId}</AppointmentIdText>;
            },
            responsive: ['md'],
        },
        {
            title: 'Patient',
            key: 'patient',
            render: (_, record) => {
                const patientName = record.patient
                    ? `${record.patient.firstName || ''} ${record.patient.lastName || ''}`.trim()
                    : record.patientName || 'N/A';
                const patientPhone = record.patient?.phone || record.patientPhone || '';
                return (
                    <div>
                        <PatientNameText>{patientName}</PatientNameText>
                        {patientPhone && <PatientPhoneText>{patientPhone}</PatientPhoneText>}
                    </div>
                );
            },
        },
        {
            title: 'Doctor',
            key: 'doctor',
            render: (_, record) => {
                const doctorName = record.doctor
                    ? `Dr. ${record.doctor.firstName || ''} ${record.doctor.lastName || ''}`.trim()
                    : record.doctorName || 'N/A';
                return <DoctorNameText>{doctorName}</DoctorNameText>;
            },
            responsive: ['md'],
        },
        {
            title: 'Date',
            key: 'date',
            render: (_, record) => {
                const date = record.appointmentDate || record.preferredDate;
                return <span>{formatDate(date)}</span>;
            },
            responsive: ['lg'],
        },
        {
            title: 'Time',
            key: 'time',
            render: (_, record) => {
                const time = record.appointmentTime || record.selectedTimeSlot;
                return <span>{formatTime(time)}</span>;
            },
        },
        {
            title: 'Type',
            key: 'type',
            render: (_, record) => {
                const type = record.type || record.appointmentType;
                return <span>{getTypeLabel(type)}</span>;
            },
            responsive: ['lg'],
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                const status = record.status || 'scheduled';
                return <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>;
            },
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size="small">
                    {onView && (
                        <Button
                            type="text"
                            icon={<HiOutlineEye />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onView(record);
                            }}
                            title="View"
                        />
                    )}
                    {onPrint && (
                        <Button
                            type="text"
                            icon={<HiOutlinePrinter />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onPrint(record);
                            }}
                            title="Print"
                        />
                    )}
                </Space>
            ),
        },
    ];

    return (
        <TableWrapper>
            <Table
                columns={columns}
                dataSource={appointments}
                rowKey={(record) => record.id || record.appointmentId || Math.random()}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total) => `Total ${total} appointments`,
                    responsive: true,
                }}
                scroll={{ x: 'max-content' }}
                scrollable={false}
                onRow={(record) => ({
                    onClick: () => onView && onView(record),
                    style: onView ? { cursor: 'pointer' } : undefined,
                })}
            />
        </TableWrapper>
    );
};

AppointmentsTable.propTypes = {
    appointments: PropTypes.arrayOf(PropTypes.object),
    onView: PropTypes.func,
    onPrint: PropTypes.func,
};

export default AppointmentsTable;

