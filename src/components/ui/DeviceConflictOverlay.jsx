// Device conflict overlay component with password verification

import { useState } from 'react';
import { Modal, Form, Input, Button, Alert } from 'antd';
import { LockOutlined, WarningOutlined } from '@ant-design/icons';
import { useAuth } from '@context/AuthProvider';
import { firebaseService } from '@services/firebase.service';
import styled from 'styled-components';
import { theme } from '@theme/theme';

const defaultTheme = theme;

const StyledModal = styled(Modal)`
    .ant-modal-content {
        border-radius: ${({ theme: t }) => (t?.borderRadius?.lg || defaultTheme.borderRadius.lg)};
    }

    .ant-modal-header {
        border-bottom: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    }

    .ant-modal-title {
        font-family: "Montserrat Alternates", sans-serif;
        font-weight: 600;
    }
`;

const OverlayContent = styled.div`
    text-align: center;
    padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} 0;
`;

const ConflictOverlay = ({ visible, onVerify, onCancel }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    const handleVerify = async (values) => {
        setLoading(true);
        setError(null);

        try {
            const isValid = await firebaseService.verifyPassword(user.email, values.password);
            if (isValid) {
                await onVerify();
                form.resetFields();
            } else {
                setError('Incorrect password. Please try again.');
            }
        } catch (err) {
            setError('Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setError(null);
        onCancel();
    };

    return (
        <StyledModal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <WarningOutlined style={{ color: '#faad14', fontSize: '20px' }} />
                    <span>Device Conflict Detected</span>
                </div>
            }
            open={visible}
            onCancel={handleCancel}
            footer={null}
            closable={false}
            maskClosable={false}
            width={450}
        >
            <OverlayContent>
                <Alert
                    message="Security Alert"
                    description="Your account has been accessed from another device. Please verify your identity to continue."
                    type="warning"
                    showIcon
                    style={{ marginBottom: '24px', textAlign: 'left' }}
                />
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleVerify}
                    autoComplete="off"
                >
                    <Form.Item
                        name="password"
                        label="Enter your password to verify"
                        rules={[{ required: true, message: 'Please enter your password' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Password"
                            size="large"
                        />
                    </Form.Item>

                    {error && (
                        <Alert
                            message={error}
                            type="error"
                            showIcon
                            style={{ marginBottom: '16px', textAlign: 'left' }}
                        />
                    )}

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            size="large"
                            loading={loading}
                        >
                            Verify & Continue
                        </Button>
                    </Form.Item>
                </Form>
            </OverlayContent>
        </StyledModal>
    );
};

export default ConflictOverlay;

