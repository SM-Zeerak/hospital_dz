// Doctor detail page

import { useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import { DoctorsContainer, DoctorsHeader, ActionBar, DetailContainer, ErrorMessage } from './style';
import { DOCTOR_DEPARTMENTS, DOCTOR_DEGREES } from './Doctors';
import { theme } from '@theme/theme';

const DoctorDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const doctor = location.state?.doctor;

    if (!doctor) {
        return (
            <DoctorsContainer>
                <ErrorMessage>Doctor not found</ErrorMessage>
                <Button onClick={() => navigate('/doctors')}>Back to Doctors List</Button>
            </DoctorsContainer>
        );
    }

    return (
        <DoctorsContainer>
            <DoctorsHeader>
                <ActionBar>
                    <Button
                        icon={<HiArrowLeft />}
                        onClick={() => navigate('/doctors')}
                        size="large"
                    >
                        Back to Doctors List
                    </Button>
                </ActionBar>
            </DoctorsHeader>

            <DetailContainer>
                <Descriptions
                    title="Doctor Details"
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
                    {`${doctor.firstName || ''} ${doctor.lastName || ''}`.trim() || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Email">{doctor.email}</Descriptions.Item>
                <Descriptions.Item label="Phone">{doctor.phone || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Date of Birth">{doctor.dateOfBirth || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Address">{doctor.address || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Department">
                    {DOCTOR_DEPARTMENTS.find((d) => d.value === doctor.department)?.label || doctor.department}
                </Descriptions.Item>
                <Descriptions.Item label="Specialization">{doctor.specialization || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Medical Degree">
                    {DOCTOR_DEGREES.find((d) => d.value === doctor.degree)?.label || doctor.degree || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Medical School/University">{doctor.university || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Graduation Year">{doctor.graduationYear || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Medical License Number">{doctor.licenseNumber || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Years of Experience">{doctor.yearsOfExperience || 'N/A'}</Descriptions.Item>
                {doctor.previousHospital && (
                    <Descriptions.Item label="Previous Hospital">{doctor.previousHospital}</Descriptions.Item>
                )}
                </Descriptions>
            </DetailContainer>
        </DoctorsContainer>
    );
};

export default DoctorDetail;

