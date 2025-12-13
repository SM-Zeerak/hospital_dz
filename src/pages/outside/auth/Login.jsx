// Login page component - Professional Hospital Theme

import { Form } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { z } from 'zod';
// TODO: Backend API integration - uncomment when backend is ready
// import { useLogin } from '@hooks/useAuth';
import { useAuth } from '@context/AuthProvider';
import Input from '@components/ui/Input';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import PageWrapper from '@components/ui/PageWrapper';
import GlassPanel from '@components/ui/GlassPanel';
import FormWrapper from '@components/ui/FormWrapper';
import Link from '@components/ui/Link';
import LoadingModal from '@components/ui/LoadingModal';
import { theme } from '@theme/theme';
import backgroundImage from '@assets/pexels-karola-g-5206940.jpg';
import LogoImage from '@assets/dynamix zone.svg';
import {
    Logo,
    WelcomeText,
    TopBannerWrapper,
} from './style';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const LOGIN_EMAIL_KEY = 'login_email';

const Login = () => {
    const [form] = Form.useForm();
    // TODO: Backend API integration - uncomment when backend is ready
    // const loginMutation = useLogin();
    const { clearAllData, user, loading, setUser, setToken } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // If user is already authenticated, redirect to dashboard
        if (!loading && user) {
            navigate('/', { replace: true });
            return;
        }

        // Only clear auth data if user is not authenticated
        if (!loading && !user) {
            // Clear authentication data but preserve form email
            const savedEmail = localStorage.getItem(LOGIN_EMAIL_KEY);
            clearAllData();

            // Restore saved email if exists
            if (savedEmail) {
                form.setFieldsValue({ email: savedEmail });
            }
        }
    }, [clearAllData, form, user, loading, navigate]);

    const handleSubmit = async (values) => {
        try {
            const validated = loginSchema.parse(values);
            // Save email for next time
            localStorage.setItem(LOGIN_EMAIL_KEY, validated.email);
            
            // TODO: Backend API integration - uncomment when backend is ready
            // loginMutation.mutate({ email: validated.email, password: validated.password });
            
            // Mock login for development - remove when backend API is ready
            setIsLoading(true);
            setTimeout(() => {
                const mockUser = {
                    uid: 'mock-user-id',
                    email: validated.email,
                    displayName: validated.email.split('@')[0],
                    emailVerified: true,
                    role: 'admin', // Admin role for development - has access to Staff and Doctors
                };
                const mockToken = 'mock-jwt-token';
                setUser(mockUser);
                setToken(mockToken);
                localStorage.setItem('firebase_access_token', mockToken);
                localStorage.setItem('user', JSON.stringify(mockUser));
                setIsLoading(false);
                navigate('/', { replace: true });
            }, 500); // Small delay to simulate API call
        } catch (error) {
            if (error instanceof z.ZodError) {
                const fieldErrors = {};
                error.errors.forEach((err) => {
                    fieldErrors[err.path[0]] = { errors: [{ message: err.message }] };
                });
                form.setFields(fieldErrors);
            }
        }
    };

    return (
        <>
            <LoadingModal 
                visible={isLoading} 
                message="Signing in..." 
                position="center"
            />
            <PageWrapper backgroundImage={backgroundImage}>
                <TopBannerWrapper>
                    <Container
                        $display="flex"
                        $alignItems="center"
                        $gap="8px"
                        $backgroundColor="#ffffff"
                        $border={`1px solid ${theme.colors.border}`}
                        $borderRadius="12px"
                        $padding={`${theme.spacing.sm} ${theme.spacing.md}`}
                    >
                        Need access? <Link href="mailto:contact@hospital.com">Contact Us</Link> | <Link href="mailto:contact@hospital.com">Forgot Password?</Link>
                    </Container>
                </TopBannerWrapper>
                <GlassPanel $display="flex" $flexDirection="column" $alignItems="center">
                    <Container
                        $display="flex"
                        $justifyContent="center"
                        $alignItems="center"
                        $width="100%"
                        $marginBottom="20px"
                    >
                        <Logo src={LogoImage} alt="Hospital Logo" />
                    </Container>
                    <WelcomeText>Welcome to Hospital Management System</WelcomeText>
                    <FormWrapper>
                        <Form
                            form={form}
                            name="login"
                            onFinish={handleSubmit}
                            layout="vertical"
                            autoComplete="off"
                            size="large"
                        >
                            <Form.Item
                                name="email"
                                label="Email Address"
                                rules={[
                                    { required: true, message: 'Please input your email!' },
                                    { type: 'email', message: 'Invalid email address' },
                                ]}
                            >
                                <Input
                                    size="large"
                                    prefix={<UserOutlined />}
                                    placeholder="Enter your email"
                                />
                            </Form.Item>

                            <Form.Item
                                name="password"
                                label="Password"
                                rules={[{ required: true, message: 'Please input your password!' }]}
                            >
                                <Input
                                    password
                                    size="large"
                                    prefix={<LockOutlined />}
                                    placeholder="Enter your password"
                                />
                            </Form.Item>

                            <Form.Item style={{ marginTop: '24px', marginBottom: 0 }}>
                                <Button 
                                    type="primary" 
                                    htmlType="submit" 
                                    block 
                                    size="large"
                                    loading={isLoading}
                                >
                                    Sign In
                                </Button>
                            </Form.Item>
                        </Form>
                    </FormWrapper>
                </GlassPanel>
            </PageWrapper>
        </>
    );
};

export default Login;
