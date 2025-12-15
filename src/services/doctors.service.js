// Doctors service - shared API functions

// Mock fetch doctors - Replace with actual API call
export const fetchDoctors = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    email: 'doctor1@hospital.com',
                    department: 'cardiology',
                    firstName: 'Dr. Michael',
                    lastName: 'Brown',
                    phone: '+1234567892',
                    dateOfBirth: '1980-08-10',
                    address: '789 Pine St, City',
                    degree: 'md',
                    university: 'Medical School',
                    graduationYear: '2005',
                    yearsOfExperience: '18',
                    specialization: 'Cardiac Surgery',
                    licenseNumber: 'MD12345',
                    previousHospital: 'City General Hospital',
                },
                {
                    id: '2',
                    email: 'doctor2@hospital.com',
                    department: 'surgery',
                    firstName: 'Dr. Emily',
                    lastName: 'Davis',
                    phone: '+1234567893',
                    dateOfBirth: '1982-11-25',
                    address: '321 Elm St, City',
                    degree: 'ms',
                    university: 'State Medical University',
                    graduationYear: '2007',
                    yearsOfExperience: '16',
                    specialization: 'General Surgery',
                    licenseNumber: 'MD67890',
                },
                {
                    id: '3',
                    email: 'doctor3@hospital.com',
                    department: 'pediatrics',
                    firstName: 'Dr. Sarah',
                    lastName: 'Wilson',
                    phone: '+1234567894',
                    dateOfBirth: '1985-03-15',
                    address: '456 Oak Ave, City',
                    degree: 'mbbs',
                    university: 'Pediatric Medical College',
                    graduationYear: '2010',
                    yearsOfExperience: '13',
                    specialization: 'Pediatric Care',
                    licenseNumber: 'MD11111',
                },
            ]);
        }, 500);
    });
};

