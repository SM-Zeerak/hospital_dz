// Staff detail page

import { useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import { StaffContainer, StaffHeader, ActionBar, DetailContainer, ErrorMessage } from './style';
import { STAFF_ROLES, STAFF_DEPARTMENTS, DEGREES } from './Staff';
import { theme } from '@theme/theme';

const StaffDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const staff = location.state?.staff;

    if (!staff) {
        return (
            <StaffContainer>
                <ErrorMessage>Staff not found</ErrorMessage>
                <Button onClick={() => navigate('/staff')}>Back to Staff List</Button>
            </StaffContainer>
        );
    }

    return (
        <StaffContainer>
            <StaffHeader>
                <ActionBar>
                    <Button
                        icon={<HiArrowLeft />}
                        onClick={() => navigate('/staff')}
                        size="large"
                    >
                        Back to Staff List
                    </Button>
                </ActionBar>
            </StaffHeader>

            <DetailContainer>
                <Descriptions
                    title="Staff Details"
                    column={1}
                    bordered
                    style={{
                        background: theme.colors.background.default,
                        padding: theme.spacing.lg,
                        borderRadius: theme.borderRadius.md,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    }}
                >
                <Descriptions.Item label="Name">
                    {`${staff.firstName || ''} ${staff.lastName || ''}`.trim() || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Email">{staff.email}</Descriptions.Item>
                <Descriptions.Item label="Phone">{staff.phone || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Date of Birth">{staff.dateOfBirth || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Address">{staff.address || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Role">
                    {STAFF_ROLES.find((r) => r.value === staff.role)?.label || staff.role}
                </Descriptions.Item>
                <Descriptions.Item label="Department">
                    {STAFF_DEPARTMENTS.find((d) => d.value === staff.department)?.label || staff.department}
                </Descriptions.Item>
                <Descriptions.Item label="Degree">
                    {DEGREES.find((d) => d.value === staff.degree)?.label || staff.degree || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="University">{staff.university || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Graduation Year">{staff.graduationYear || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Years of Experience">{staff.yearsOfExperience || 'N/A'}</Descriptions.Item>
                {staff.specialization && (
                    <Descriptions.Item label="Specialization">{staff.specialization}</Descriptions.Item>
                )}
                {staff.previousPosition && (
                    <Descriptions.Item label="Previous Position">{staff.previousPosition}</Descriptions.Item>
                )}
                </Descriptions>
            </DetailContainer>
        </StaffContainer>
    );
};

export default StaffDetail;

