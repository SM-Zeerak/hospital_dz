// IPD (In-Patient Department) patients management page
import { useState, useMemo } from 'react';
import { Tag, Space, Button as AntdButton } from 'antd';
import { HiPlus, HiOutlineEye, HiOutlineCurrencyDollar, HiOutlineLogout, HiOutlinePrinter, HiOutlineSearch, HiOutlineUsers, HiOutlineCheckCircle, HiOutlineDocumentText, HiOutlineTrendingUp, HiOutlineExclamationCircle } from 'react-icons/hi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import TableContainer from '@components/ui/TableContainer';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Container from '@components/ui/Container';
import AnalyticsCard from '@components/ui/analytics/AnalyticsCard';
import { StaffContainer, StaffHeader, ActionBar, KPICardsGrid } from './style';
import { theme } from '@theme/theme';
import { fetchIPDAdmissions, createAdmission } from '@services/ipdPatients.service';
import { fetchOPDPatients } from '@services/opdPatients.service';
import { fetchDoctors } from '@services/doctors.service';
import AdmitPatientModal from '@components/forms/AdmitPatientModal';
import Text from '@components/ui/Text';

const IPDPatients = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isAdmitModalOpen, setIsAdmitModalOpen] = useState(false);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: admissionsData = [], isLoading } = useQuery({
        queryKey: ['ipdAdmissions'],
        queryFn: fetchIPDAdmissions,
    });

    const { data: patientsData = [] } = useQuery({
        queryKey: ['opdPatients'],
        queryFn: fetchOPDPatients,
    });

    const { data: doctorsData = [] } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
    });

    const populatedAdmissions = useMemo(() => {
        return admissionsData.map((admission) => {
            const patient = patientsData.find((p) => p.id === admission.patientId);
            const doctor = doctorsData.find((d) => d.id === admission.doctorId);
            return {
                ...admission,
                patient,
                doctor,
            };
        });
    }, [admissionsData, patientsData, doctorsData]);

    const filteredAdmissions = useMemo(() => {
        let filtered = populatedAdmissions;

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter((admission) =>
                admission.admissionNumber?.toLowerCase().includes(lowerSearch) ||
                admission.patientName?.toLowerCase().includes(lowerSearch) ||
                admission.patient?.firstName?.toLowerCase().includes(lowerSearch) ||
                admission.patient?.lastName?.toLowerCase().includes(lowerSearch) ||
                admission.roomNumber?.toLowerCase().includes(lowerSearch) ||
                admission.bedNumber?.toLowerCase().includes(lowerSearch)
            );
        }

        if (filterStatus !== 'all') {
            filtered = filtered.filter((admission) => admission.status === filterStatus);
        }

        return filtered;
    }, [populatedAdmissions, searchTerm, filterStatus]);

    const stats = useMemo(() => {
        const total = admissionsData.length;
        const active = admissionsData.filter((a) => a.status === 'active').length;
        const discharged = admissionsData.filter((a) => a.status === 'discharged').length;
        const totalRevenue = admissionsData.reduce((sum, a) => sum + (a.totalCost || 0), 0);
        const pendingPayments = admissionsData.reduce((sum, a) => sum + (a.balanceDue > 0 ? a.balanceDue : 0), 0);

        return {
            total,
            active,
            discharged,
            totalRevenue,
            pendingPayments,
        };
    }, [admissionsData]);

    const createAdmissionMutation = useMutation({
        mutationFn: createAdmission,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ipdAdmissions'] });
            setIsAdmitModalOpen(false);
        },
    });

    const handleAdmitPatient = async (admissionData) => {
        try {
            await createAdmissionMutation.mutateAsync(admissionData);
        } catch (error) {
            console.error('Error admitting patient:', error);
        }
    };

    const calculateDaysAdmitted = (admissionDate) => {
        if (!admissionDate) return 0;
        return dayjs().diff(dayjs(admissionDate), 'day');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active':
                return 'green';
            case 'discharged':
                return 'blue';
            case 'transferred':
                return 'orange';
            default:
                return 'default';
        }
    };

    const columns = [
        {
            title: 'Admit #',
            key: 'admissionNumber',
            render: (_, record) => (
                <Text $fontWeight="600" $color="#4F46E5">
                    {record.admissionNumber || 'N/A'}
                </Text>
            ),
        },
        {
            title: 'Patient',
            key: 'patient',
            render: (_, record) => {
                const patientName = record.patient
                    ? `${record.patient.firstName || ''} ${record.patient.lastName || ''}`.trim()
                    : record.patientName || 'N/A';
                const patientPhone = record.patient?.phone || '';
                return (
                    <Container $display="flex" $flexDirection="column" $gap="2px">
                        <Text $fontWeight="500" $color="#111827">{patientName}</Text>
                        {patientPhone && (
                            <Text $fontSize="12px" $color="#6B7280">{patientPhone}</Text>
                        )}
                    </Container>
                );
            },
        },
        {
            title: 'Managing Doctor',
            key: 'doctor',
            render: (_, record) => {
                const doctorName = record.doctor
                    ? `Dr. ${record.doctor.firstName || ''} ${record.doctor.lastName || ''}`.trim()
                    : record.doctorName || 'Not assigned';
                return <span style={{ color: '#374151' }}>{doctorName}</span>;
            },
            responsive: ['md'],
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                const status = record.status || 'active';
                return <Tag color={getStatusColor(status)} style={{ borderRadius: '4px' }}>{status.toUpperCase()}</Tag>;
            },
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <AntdButton
                        type="text"
                        icon={<HiOutlineEye />}
                        onClick={() => navigate(`/patients/${record.id}`, { state: { room: record, targetTab: 'clinical' } })}
                        title="View Details"
                    />
                    {record.status === 'active' && (
                        <>
                            <AntdButton
                                type="text"
                                icon={<HiOutlineCurrencyDollar />}
                                onClick={() => navigate(`/patients/${record.id}`, { state: { room: record, targetTab: 'finance' } })}
                                title="Manage Finances"
                                style={{ color: '#10B981' }}
                            />
                            <AntdButton
                                type="text"
                                icon={<HiOutlineLogout />}
                                onClick={() => console.log('Discharge:', record)}
                                title="Discharge Patient"
                                style={{ color: '#4F46E5' }}
                            />
                        </>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: "'Montserrat Alternates', sans-serif" }}>IPD Management</h1>
                        <p style={{ color: '#6B7280', margin: 0 }}>In-patient monitoring and admission lifecycle</p>
                    </div>
                    <ActionBar>
                        <Button
                            type="primary"
                            icon={<HiPlus />}
                            onClick={() => setIsAdmitModalOpen(true)}
                            size="large"
                        >
                            Admit New Patient
                        </Button>
                    </ActionBar>
                </div>
            </StaffHeader>

            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={5}>
                    <AnalyticsCard
                        title="Total Admitted"
                        value={stats.total.toString()}
                        change={{
                            value: '12.5%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon={<HiOutlineUsers />}
                        iconBgColor="#EFF6FF"
                        iconColor="#3B82F6"
                    />
                    <AnalyticsCard
                        title="Active Now"
                        value={stats.active.toString()}
                        change={{
                            value: '8.3%',
                            isPositive: true,
                            text: 'stable'
                        }}
                        icon={<HiOutlineCheckCircle />}
                        iconBgColor="#ECFDF5"
                        iconColor="#10B981"
                    />
                    <AnalyticsCard
                        title="Total Revenue"
                        value={`${(stats.totalRevenue / 1000).toFixed(0)}K`}
                        change={{
                            value: '15.1%',
                            isPositive: true,
                            text: 'target reached',
                        }}
                        icon={<HiOutlineTrendingUp />}
                        iconBgColor="#F5F3FF"
                        iconColor="#8B5CF6"
                    />
                    <AnalyticsCard
                        title="Dues Clearance"
                        value={`${(stats.pendingPayments / 1000).toFixed(0)}K`}
                        icon={<HiOutlineExclamationCircle />}
                        iconBgColor="#FEF2F2"
                        iconColor="#EF4444"
                        statusLabel="Urgent"
                        statusType="error"
                    />
                    <AnalyticsCard
                        title="Discharges"
                        value={stats.discharged.toString()}
                        icon={<HiOutlineDocumentText />}
                        iconBgColor="#FFFBEB"
                        iconColor="#F59E0B"
                    />
                </KPICardsGrid>
            </Container>

            <Container $marginTop={24} $marginBottom={16}>
                <Container $display="flex" $gap="16px" $flexWrap="wrap">
                    <Container $flex="1" $minWidth="300px">
                        <Input
                            size="large"
                            placeholder="Search by ID, name, or room..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            prefix={<HiOutlineSearch style={{ fontSize: '18px', color: '#9CA3AF' }} />}
                        />
                    </Container>
                    <Container $minWidth="200px">
                        <Select
                            size="large"
                            value={filterStatus}
                            onChange={setFilterStatus}
                            options={[
                                { value: 'all', label: 'All Status' },
                                { value: 'active', label: 'Currently Active' },
                                { value: 'discharged', label: 'Discharged' },
                                { value: 'transferred', label: 'Transferred' },
                            ]}
                        />
                    </Container>
                </Container>
            </Container>

            <Container $marginTop={24}>
                <TableContainer
                    title="Clinical Admissions Registry"
                    showSearch={false}
                    dataSource={filteredAdmissions}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: false,
                    }}
                />
            </Container>

            <AdmitPatientModal
                isOpen={isAdmitModalOpen}
                onClose={() => setIsAdmitModalOpen(false)}
                onSubmit={handleAdmitPatient}
            />
        </StaffContainer>
    );
};

export default IPDPatients;
