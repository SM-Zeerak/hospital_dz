// Router configuration with public and protected routes

import { createBrowserRouter, Navigate } from 'react-router-dom';
import Outside from '@layout/Outside';
import Inside from '@layout/Inside';
import RequireAuth from './guards/RequireAuth';
import RequireAbility from './guards/RequireAbility';
import Login from '@modules/outside/auth/Login';
import NotFound from '@modules/outside/common/NotFound';
import NotAuthorized from '@modules/outside/common/NotAuthorized';
import Dashboard from '@modules/inside/Dashboard';
import Staff from '@pages/inside/Staff';
import StaffDetail from '@pages/inside/StaffDetail';
import Doctors from '@pages/inside/Doctors';
import DoctorDetail from '@pages/inside/DoctorDetail';

export const router = createBrowserRouter([
    {
        path: '/auth/login',
        element: (
            <Outside>
                <Login />
            </Outside>
        ),
    },
    {
        path: '/login',
        element: (
            <Outside>
                <Login />
            </Outside>
        ),
    },
    {
        path: '/not-authorized',
        element: (
            <Outside>
                <NotAuthorized />
            </Outside>
        ),
    },
    {
        path: '/',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Dashboard']]}>
                        <Dashboard />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/staff',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Staff']]}>
                        <Staff />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/staff/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Staff']]}>
                        <StaffDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/doctors',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Doctors']]}>
                        <Doctors />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/doctors/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Doctors']]}>
                        <DoctorDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '*',
        element: (
            <Outside>
                <NotFound />
            </Outside>
        ),
    },
]);

