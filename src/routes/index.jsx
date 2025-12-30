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
import Staff from '@modules/inside/Staff';
import StaffDetail from '@modules/inside/StaffDetail';
import Doctors from '@modules/inside/Doctors';
import DoctorDetail from '@modules/inside/DoctorDetail';
import PatientManagement from '@modules/inside/PatientManagement';
import Patients from '@modules/inside/Patients';
import IPDPatients from '@modules/inside/IPDPatients';
import PatientDetail from '@modules/inside/PatientDetail';
import Nurses from '@modules/inside/Nurses';
import RoomManagement from '@modules/inside/RoomManagement';
import RoomDetail from '@modules/inside/RoomDetail';
import Appointments from '@modules/inside/Appointments';
import AppointmentDetail from '@modules/inside/AppointmentDetail';
import Attendance from '@modules/inside/Attendance';
import AttendanceDetail from '@modules/inside/AttendanceDetail';
import FinanceDashboard from '@modules/inside/finance/FinanceDashboard';
import Billing from '@modules/inside/finance/Billing';
import Expenses from '@modules/inside/finance/Expenses';
import Insurance from '@modules/inside/finance/Insurance';
import Payments from '@modules/inside/finance/Payments';
import Reports from '@modules/inside/finance/Reports';
import Payroll from '@modules/inside/finance/Payroll';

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
        path: '/nurses',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Staff']]}>
                        <Nurses />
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
        path: '/patients',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Patients']]}>
                        <Patients />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/ipd/patients',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Patients']]}>
                        <IPDPatients />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/patients/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Rooms']]}>
                        <PatientDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/rooms',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Rooms']]}>
                        <RoomManagement />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/rooms/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Rooms']]}>
                        <RoomDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/appointments',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Appointments']]}>
                        <Appointments />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/appointments/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Appointments']]}>
                        <AppointmentDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/attendance',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Staff']]}>
                        <Attendance />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/attendance/:id',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Staff']]}>
                        <AttendanceDetail />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <FinanceDashboard />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/billing',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Billing />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/expenses',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Expenses />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/insurance',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Insurance />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/payments',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Payments />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/reports',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Reports />
                    </RequireAbility>
                </Inside>
            </RequireAuth>
        ),
    },
    {
        path: '/finance/payroll',
        element: (
            <RequireAuth>
                <Inside>
                    <RequireAbility can={[['read', 'Finance']]}>
                        <Payroll />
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
