// Appointment detail page

import { useLocation, useNavigate } from 'react-router-dom';
import { Descriptions, Button, Tag } from 'antd';
import { HiArrowLeft } from 'react-icons/hi';
import dayjs from 'dayjs';
import { AppointmentContainer, AppointmentHeader, ActionBar, DetailContainer, ErrorMessage } from './style';
import { APPOINTMENT_TYPES, APPOINTMENT_MODES, GENDER_OPTIONS } from './Appointments';
import { theme } from '@theme/theme';
import Container from '@components/ui/Container';

const AppointmentDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const appointment = location.state?.appointment;

    if (!appointment) {
        return (
            <AppointmentContainer>
                <ErrorMessage>Appointment not found</ErrorMessage>
                <Button onClick={() => navigate('/appointments')}>Back to Appointments List</Button>
            </AppointmentContainer>
        );
    }

    const getStatusColor = (status) => {
        const colorMap = {
            scheduled: 'blue',
            confirmed: 'green',
            pending: 'orange',
            cancelled: 'red',
            completed: 'cyan',
        };
        return colorMap[status] || 'default';
    };

    return (
        <AppointmentContainer>
            <AppointmentHeader>
                <ActionBar>
                    <Button
                        icon={<HiArrowLeft />}
                        onClick={() => navigate('/appointments')}
                        size="large"
                    >
                        Back to Appointments List
                    </Button>
                </ActionBar>
            </AppointmentHeader>

            <Container $marginTop={24}>
                <DetailContainer>
                    <Descriptions
                        title="Appointment Details"
                        column={1}
                        bordered
                        style={{
                            background: theme.colors.background.default,
                            padding: theme.spacing.lg,
                            borderRadius: theme.borderRadius.md,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                        }}
                    >
                        <Descriptions.Item label="Status">
                            <Tag color={getStatusColor(appointment.status)}>
                                {(() => {
                                    const statusLabels = {
                                        scheduled: 'SCHEDULED',
                                        confirmed: 'CONFIRMED',
                                        pending: 'PENDING',
                                        cancelled: 'CANCELLED',
                                        completed: 'COMPLETED',
                                    };
                                    return statusLabels[appointment.status] || appointment.status?.toUpperCase() || 'PENDING';
                                })()}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Appointment ID">
                            {appointment.id || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Patient Name">
                            {appointment.patientName || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Patient Email">
                            {appointment.patientEmail || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Patient Phone">
                            {appointment.patientPhone || 'N/A'}
                        </Descriptions.Item>
                        {appointment.patientDateOfBirth && (
                            <Descriptions.Item label="Date of Birth">
                                {dayjs(appointment.patientDateOfBirth).format('DD/MM/YYYY')}
                            </Descriptions.Item>
                        )}
                        {appointment.patientAge && (
                            <Descriptions.Item label="Age">
                                {appointment.patientAge} years
                            </Descriptions.Item>
                        )}
                        {appointment.patientGender && (
                            <Descriptions.Item label="Gender">
                                {GENDER_OPTIONS.find((g) => g.value === appointment.patientGender)?.label || appointment.patientGender}
                            </Descriptions.Item>
                        )}
                        {appointment.patientAddress && (
                            <Descriptions.Item label="Address">
                                {appointment.patientAddress}
                            </Descriptions.Item>
                        )}
                        <Descriptions.Item label="Doctor">
                            {appointment.doctorName || appointment.doctorId || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Appointment Type">
                            {APPOINTMENT_TYPES.find((t) => t.value === appointment.appointmentType)?.label || appointment.appointmentType || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Appointment Date">
                            {appointment.preferredDate ? dayjs(appointment.preferredDate).format('DD/MM/YYYY') : 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Time Slot">
                            {appointment.selectedTimeSlot || 'N/A'}
                        </Descriptions.Item>
                        <Descriptions.Item label="Appointment Mode">
                            {APPOINTMENT_MODES.find((m) => m.value === appointment.appointmentMode)?.label || appointment.appointmentMode || 'N/A'}
                        </Descriptions.Item>
                        {appointment.clinicLocation && (
                            <Descriptions.Item label="Clinic / Hospital Location">
                                {appointment.clinicLocation}
                            </Descriptions.Item>
                        )}
                        <Descriptions.Item label="Reason for Visit">
                            {appointment.reasonForVisit || 'N/A'}
                        </Descriptions.Item>
                        {appointment.symptoms && (
                            <Descriptions.Item label="Symptoms / Concerns">
                                {appointment.symptoms}
                            </Descriptions.Item>
                        )}
                        {appointment.existingConditions && (
                            <Descriptions.Item label="Existing Medical Conditions">
                                {appointment.existingConditions}
                            </Descriptions.Item>
                        )}
                        {appointment.currentMedications && (
                            <Descriptions.Item label="Current Medications">
                                {appointment.currentMedications}
                            </Descriptions.Item>
                        )}
                        {appointment.previousDoctor && (
                            <Descriptions.Item label="Previous Doctor Visited">
                                {appointment.previousDoctor}
                            </Descriptions.Item>
                        )}
                        {appointment.insuranceProvider && (
                            <Descriptions.Item label="Insurance Provider">
                                {appointment.insuranceProvider}
                            </Descriptions.Item>
                        )}
                        {appointment.policyNumber && (
                            <Descriptions.Item label="Policy Number">
                                {appointment.policyNumber}
                            </Descriptions.Item>
                        )}
                        {appointment.paymentMethod && (
                            <Descriptions.Item label="Payment Method">
                                {appointment.paymentMethod}
                            </Descriptions.Item>
                        )}
                        {appointment.preferredLanguage && (
                            <Descriptions.Item label="Preferred Language">
                                {appointment.preferredLanguage}
                            </Descriptions.Item>
                        )}
                        {appointment.specialAssistance && (
                            <Descriptions.Item label="Special Assistance Requirements">
                                {appointment.specialAssistance}
                            </Descriptions.Item>
                        )}
                        {appointment.additionalNotes && (
                            <Descriptions.Item label="Additional Notes for Doctor">
                                {appointment.additionalNotes}
                            </Descriptions.Item>
                        )}
                        {appointment.emergencyContactName && (
                            <Descriptions.Item label="Emergency Contact Name">
                                {appointment.emergencyContactName}
                            </Descriptions.Item>
                        )}
                        {appointment.emergencyContactRelation && (
                            <Descriptions.Item label="Emergency Contact Relationship">
                                {appointment.emergencyContactRelation}
                            </Descriptions.Item>
                        )}
                        {appointment.emergencyContactPhone && (
                            <Descriptions.Item label="Emergency Contact Phone">
                                {appointment.emergencyContactPhone}
                            </Descriptions.Item>
                        )}
                        <Descriptions.Item label="Terms & Conditions Agreed">
                            {appointment.agreeToTerms ? 'Yes' : 'No'}
                        </Descriptions.Item>
                        {appointment.consentDataStorage !== undefined && (
                            <Descriptions.Item label="Consent for Medical Data Storage">
                                {appointment.consentDataStorage ? 'Yes' : 'No'}
                            </Descriptions.Item>
                        )}
                        {appointment.consentNotifications !== undefined && (
                            <Descriptions.Item label="Consent to Receive Notifications">
                                {appointment.consentNotifications ? 'Yes' : 'No'}
                            </Descriptions.Item>
                        )}
                    </Descriptions>
                </DetailContainer>
            </Container>
        </AppointmentContainer>
    );
};

export default AppointmentDetail;

