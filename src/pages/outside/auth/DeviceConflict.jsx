// Device conflict error page when user logs in from another device

import { useNavigate } from 'react-router-dom';
import Button from '@components/ui/Button';
import Container from '@components/ui/Container';
import { useLogout } from '@hooks/useAuth';
import {
    ConflictContainer,
    ConflictCard,
    ConflictIcon,
    ConflictTitle,
    ConflictMessage,
    ConflictActions,
} from './style';

const DeviceConflict = () => {
    const navigate = useNavigate();
    const logoutMutation = useLogout();

    const handleLoginAgain = () => {
        logoutMutation.mutate();
    };

    return (
        <ConflictContainer>
            <ConflictCard>
                <ConflictIcon>⚠️</ConflictIcon>
                <ConflictTitle>Session Conflict Detected</ConflictTitle>
                <ConflictMessage>
                    You have logged in from another device. For security reasons, your current session has been terminated.
                    Please login again to continue.
                </ConflictMessage>
                <ConflictActions>
                    <Button type="primary" onClick={handleLoginAgain} loading={logoutMutation.isPending}>
                        Login Again
                    </Button>
                    <Button type="default" onClick={() => navigate('/auth/login')}>
                        Go to Login
                    </Button>
                </ConflictActions>
            </ConflictCard>
        </ConflictContainer>
    );
};

export default DeviceConflict;

