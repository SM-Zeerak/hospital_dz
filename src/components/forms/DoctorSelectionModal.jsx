// Doctor selection modal for appointment and admission forms

import { useState, useMemo } from 'react';
import { Modal, Tag } from 'antd';
import { HiOutlineSearch, HiOutlineUserCircle, HiOutlinePhone, HiOutlineAcademicCap } from 'react-icons/hi';
import { useQuery } from '@tanstack/react-query';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { fetchDoctors } from '@services/doctors.service';
import { theme } from '@theme/theme';
import styled from 'styled-components';

const defaultTheme = theme;

const DoctorCard = styled(Button)`
    height: auto;
    padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    text-align: left;
    border-bottom: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: ${({ $isSelected, theme: t }) => ($isSelected ? (t?.colors?.primaryBg || defaultTheme.colors.primaryBg) : 'transparent')};
    &:hover {
        background: ${({ theme: t }) => (t?.colors?.background?.light || defaultTheme.colors.background.light)};
    }
`;

const DoctorInfo = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const DoctorAvatar = styled.div`
    padding: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    background: ${({ theme: t }) => (t?.colors?.primaryBg || defaultTheme.colors.primaryBg)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.sm || defaultTheme.borderRadius.sm)};
    display: flex;
    align-items: center;
    justify-content: center;
`;

const DoctorName = styled.div`
    font-weight: 500;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
`;

const DoctorDetails = styled.div`
    font-size: 12px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    margin-top: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const ModalHeader = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.colors.background.default)};
    background: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
    border-bottom: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    margin: -${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
`;

const ModalTitle = styled.h2`
    font-size: 20px;
    font-weight: 600;
    margin: 0;
`;

const ModalSubtitle = styled.p`
    font-size: 14px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
    margin: 0;
`;

const SearchInputWrapper = styled.div`
    position: relative;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const SearchIcon = styled(HiOutlineSearch)`
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 10;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
    font-size: 18px;
    pointer-events: none;
`;

const ResultsCount = styled.div`
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
`;

const DoctorListContainer = styled.div`
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    max-height: 300px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
`;

const EmptyState = styled.div`
    text-align: center;
    padding: ${({ theme: t }) => (t?.spacing?.xl || defaultTheme.spacing.xl)};
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
`;

const EmptyStateIcon = styled(HiOutlineUserCircle)`
    font-size: 48px;
    color: ${({ theme: t }) => (t?.colors?.text?.disabled || defaultTheme.colors.text.disabled)};
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const EmptyStateTitle = styled.h3`
    font-size: 16px;
    font-weight: 600;
    margin: 0;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const EmptyStateText = styled.p`
    font-size: 14px;
    margin: 0;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const DoctorSelectionModal = ({ isOpen, onClose, onSelect, selectedDoctorId }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const { data: doctorsData = [], isLoading: isLoadingDoctors } = useQuery({
        queryKey: ['doctors'],
        queryFn: fetchDoctors,
        enabled: isOpen,
    });

    const filteredDoctors = useMemo(() => {
        if (!searchTerm) {
            return doctorsData;
        }
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return doctorsData.filter(
            (doctor) =>
                doctor.firstName.toLowerCase().includes(lowerCaseSearchTerm) ||
                doctor.lastName.toLowerCase().includes(lowerCaseSearchTerm) ||
                doctor.phone?.includes(lowerCaseSearchTerm) ||
                doctor.email?.toLowerCase().includes(lowerCaseSearchTerm) ||
                doctor.specialization?.toLowerCase().includes(lowerCaseSearchTerm) ||
                doctor.department?.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [doctorsData, searchTerm]);

    return (
        <Modal
            title="Select Doctor"
            open={isOpen}
            onCancel={onClose}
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
            <ModalHeader>
                <DoctorAvatar>
                    <HiOutlineUserCircle style={{ fontSize: '24px', color: theme.colors.primary }} />
                </DoctorAvatar>
                <div>
                    <ModalTitle>Select Doctor</ModalTitle>
                    <ModalSubtitle>Search by name, specialization, or department</ModalSubtitle>
                </div>
            </ModalHeader>

            <SearchInputWrapper>
                <SearchIcon />
                <Input
                    size="large"
                    placeholder="Search by name, specialization, department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    $paddingLeft="40px"
                />
            </SearchInputWrapper>

            <ResultsCount>
                Showing {filteredDoctors.length} result{filteredDoctors.length !== 1 ? 's' : ''}
            </ResultsCount>

            <DoctorListContainer>
                {isLoadingDoctors ? (
                    <EmptyState>Loading doctors...</EmptyState>
                ) : filteredDoctors.length === 0 ? (
                    <EmptyState>
                        <EmptyStateIcon />
                        <EmptyStateTitle>No doctors found</EmptyStateTitle>
                        <EmptyStateText>Try adjusting your search.</EmptyStateText>
                    </EmptyState>
                ) : (
                    <>
                        {filteredDoctors.map((doctor) => (
                            <DoctorCard
                                key={doctor.id}
                                type="text"
                                onClick={() => onSelect(doctor)}
                                $isSelected={selectedDoctorId === doctor.id}
                            >
                                <DoctorInfo>
                                    <DoctorAvatar>
                                        <HiOutlineUserCircle style={{ fontSize: '20px', color: theme.colors.primary }} />
                                    </DoctorAvatar>
                                    <div>
                                        <DoctorName>Dr. {doctor.firstName} {doctor.lastName}</DoctorName>
                                        <DoctorDetails>
                                            <HiOutlineAcademicCap /> {doctor.specialization || doctor.department}
                                            {doctor.phone && <><span style={{ margin: `0 ${theme.spacing.xs}` }}>•</span> <HiOutlinePhone /> {doctor.phone}</>}
                                        </DoctorDetails>
                                    </div>
                                </DoctorInfo>
                                {selectedDoctorId === doctor.id && (
                                    <Tag color="blue">Selected</Tag>
                                )}
                            </DoctorCard>
                        ))}
                    </>
                )}
            </DoctorListContainer>
        </Modal>
    );
};

export default DoctorSelectionModal;

