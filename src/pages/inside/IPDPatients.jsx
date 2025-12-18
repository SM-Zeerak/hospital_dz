// IPD (In-Patient Department) patients management page

import { useState, useMemo } from 'react';
import { Tag, Space, Button as AntdButton } from 'antd';
import { HiPlus, HiOutlineEye, HiOutlineCurrencyDollar, HiOutlineLogout, HiOutlinePrinter, HiOutlineSearch } from 'react-icons/hi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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

    // Populate admissions with patient and doctor data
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

    // Filter admissions
    const filteredAdmissions = useMemo(() => {
        let filtered = populatedAdmissions;

        // Search filter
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

        // Status filter
        if (filterStatus !== 'all') {
            filtered = filtered.filter((admission) => admission.status === filterStatus);
        }

        return filtered;
    }, [populatedAdmissions, searchTerm, filterStatus]);

    // Calculate statistics
    const stats = useMemo(() => {
        const total = admissionsData.length;
        const active = admissionsData.filter((a) => a.status === 'active').length;
        const discharged = admissionsData.filter((a) => a.status === 'discharged').length;
        const totalRevenue = admissionsData.reduce((sum, a) => sum + (a.totalCost || 0), 0);
        const pendingPayments = admissionsData.reduce((sum, a) => sum + (a.balanceDue > 0 ? a.balanceDue : 0), 0);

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
            active,
            discharged,
            totalRevenue,
            pendingPayments,
            chartData: sampleChartData,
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
                    title: 'Admission #',
                    key: 'admissionNumber',
                    render: (_, record) => (
                        <Text $fontWeight="600" $color={theme.colors.primary}>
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
                    <Container $display="flex" $flexDirection="column" $gap={theme.spacing.xs}>
                        <Text $fontWeight="500" $color={theme.colors.text.primary}>{patientName}</Text>
                        {patientPhone && (
                            <Text $fontSize="12px" $color={theme.colors.text.secondary}>{patientPhone}</Text>
                        )}
                    </Container>
                );
            },
        },
        {
            title: 'Doctor',
            key: 'doctor',
            render: (_, record) => {
                const doctorName = record.doctor
                    ? `Dr. ${record.doctor.firstName || ''} ${record.doctor.lastName || ''}`.trim()
                    : record.doctorName || 'Not assigned';
                return <span>{doctorName}</span>;
            },
            responsive: ['md'],
        },
        {
            title: 'Room / Bed',
            key: 'roomBed',
            render: (_, record) => (
                <span>
                    {record.roomNumber || 'N/A'} / {record.bedNumber || 'N/A'}
                </span>
            ),
            responsive: ['md'],
        },
        {
            title: 'Admission Date',
            key: 'admissionDate',
            render: (_, record) => {
                if (!record.admissionDate) return 'N/A';
                return (
                    <Container $display="flex" $flexDirection="column" $gap={theme.spacing.xs}>
                        <Text>{dayjs(record.admissionDate).format('MMM DD, YYYY')}</Text>
                        {record.admissionTime && (
                            <Text $fontSize="12px" $color={theme.colors.text.secondary}>
                                {record.admissionTime}
                            </Text>
                        )}
                    </Container>
                );
            },
            responsive: ['lg'],
        },
        {
            title: 'Days',
            key: 'days',
            render: (_, record) => {
                const days = calculateDaysAdmitted(record.admissionDate);
                return <span>{days} days</span>;
            },
            responsive: ['lg'],
        },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {
                const status = record.status || 'active';
                return <Tag color={getStatusColor(status)}>{status.toUpperCase()}</Tag>;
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
                        onClick={() => console.log('View:', record)}
                        title="View Details"
                    />
                    {record.status === 'active' && (
                        <>
                            <AntdButton
                                type="text"
                                icon={<HiOutlineCurrencyDollar />}
                                onClick={() => console.log('Manage Finances:', record)}
                                title="Manage Finances"
                                style={{ color: theme.colors.success }}
                            />
                            <AntdButton
                                type="text"
                                icon={<HiOutlineLogout />}
                                onClick={() => console.log('Discharge:', record)}
                                title="Discharge Patient"
                                style={{ color: theme.colors.primary }}
                            />
                        </>
                    )}
                    {record.status === 'discharged' && (
                        <AntdButton
                            type="text"
                            icon={<HiOutlinePrinter />}
                            onClick={() => window.print()}
                            title="Print Invoice"
                            style={{ color: theme.colors.primary }}
                        />
                    )}
                </Space>
            ),
        },
    ];

    return (
        <StaffContainer>
            <StaffHeader>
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
            </StaffHeader>

            {/* Statistics Cards */}
            <Container $marginTop={0} $marginBottom={16}>
                <KPICardsGrid $columns={5}>
                    <AnalyticsCard
                        title="Total Admissions"
                        value={stats.total.toString()}
                        change={{
                            value: '+12.5%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon="👥"
                        chartData={stats.chartData}
                    />
                    <AnalyticsCard
                        title="Active Patients"
                        value={stats.active.toString()}
                        change={{
                            value: '+8.3%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon="✅"
                        chartData={stats.chartData}
                    />
                    <AnalyticsCard
                        title="Discharged"
                        value={stats.discharged.toString()}
                        change={{
                            value: '+5.2%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon="📄"
                        chartData={stats.chartData}
                    />
                    <AnalyticsCard
                        title="Total Revenue"
                        value={`${(stats.totalRevenue / 1000).toFixed(0)}K`}
                        change={{
                            value: '+15.1%',
                            isPositive: true,
                            text: 'vs last month',
                        }}
                        icon="💰"
                        chartData={stats.chartData}
                    />
                    <AnalyticsCard
                        title="Pending Payments"
                        value={`${(stats.pendingPayments / 1000).toFixed(0)}K`}
                        change={{
                            value: '+2.1%',
                            isPositive: false,
                            text: 'vs last month',
                        }}
                        icon="⚠️"
                        chartData={stats.chartData}
                    />
                </KPICardsGrid>
            </Container>

            {/* Search and Filter */}
            <Container $marginTop={24} $marginBottom={16}>
                <Container $display="flex" $gap={theme.spacing.md} $flexWrap="wrap">
                    <Container $flex="1" $minWidth="200px">
                        <Input
                            size="large"
                            placeholder="Search by admission number, patient name, or room..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            prefix={<HiOutlineSearch style={{ fontSize: '18px', color: theme.colors.text.secondary, pointerEvents: 'none' }} />}
                        />
                    </Container>
                    <Container $minWidth="150px">
                        <Select
                            size="large"
                            value={filterStatus}
                            onChange={setFilterStatus}
                            options={[
                                { value: 'all', label: 'All Status' },
                                { value: 'active', label: 'Active' },
                                { value: 'discharged', label: 'Discharged' },
                                { value: 'transferred', label: 'Transferred' },
                            ]}
                        />
                    </Container>
                </Container>
            </Container>

            {/* Admissions Table */}
            <Container $marginTop={24}>
                <TableContainer
                    title="Admitted Patients"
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

            {/* Admit Patient Modal */}
            <AdmitPatientModal
                isOpen={isAdmitModalOpen}
                onClose={() => setIsAdmitModalOpen(false)}
                onSubmit={handleAdmitPatient}
            />
        </StaffContainer>
    );
};

export default IPDPatients;

