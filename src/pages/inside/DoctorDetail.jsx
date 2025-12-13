// Doctor detail page

import { useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import { DoctorsContainer, DoctorsHeader, ActionBar } from './style';

// Import constants from Doctors page
const DOCTOR_DEPARTMENTS = [
    { value: 'cardiology', label: 'Cardiology' },
    { value: 'neurology', label: 'Neurology' },
    { value: 'orthopedics', label: 'Orthopedics' },
    { value: 'pediatrics', label: 'Pediatrics' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'oncology', label: 'Oncology' },
    { value: 'dermatology', label: 'Dermatology' },
    { value: 'psychiatry', label: 'Psychiatry' },
    { value: 'other', label: 'Other' },
];

const DEGREES = [
    { value: 'mbbs', label: 'MBBS' },
    { value: 'md', label: 'MD' },
    { value: 'ms', label: 'MS' },
    { value: 'dm', label: 'DM' },
    { value: 'mch', label: 'MCh' },
    { value: 'phd', label: 'PhD' },
];

const DoctorDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const doctor = location.state?.doctor;

    if (!doctor) {
        return (
            <DoctorsContainer>
                <div>Doctor not found</div>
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

            <Descriptions
                title="Doctor Details"
                column={1}
                bordered
                style={{
                    background: '#fff',
                    padding: '24px',
                    borderRadius: '8px',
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
                    {DEGREES.find((d) => d.value === doctor.degree)?.label || doctor.degree || 'N/A'}
                </Descriptions.Item>
                <Descriptions.Item label="Medical School/University">{doctor.university || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Graduation Year">{doctor.graduationYear || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Medical License Number">{doctor.licenseNumber || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Years of Experience">{doctor.yearsOfExperience || 'N/A'}</Descriptions.Item>
                {doctor.previousHospital && (
                    <Descriptions.Item label="Previous Hospital">{doctor.previousHospital}</Descriptions.Item>
                )}
            </Descriptions>
        </DoctorsContainer>
    );
};

export default DoctorDetail;

