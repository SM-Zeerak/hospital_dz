import React from 'react';
import Container from '@components/ui/Container';
import { StaffHeader, PageTitle } from '../style';

const Ledger = () => {
    return (
        <Container>
            <StaffHeader>
                <PageTitle>Financial Ledger</PageTitle>
            </StaffHeader>
            <Container $marginTop={24} style={{ textAlign: 'center', padding: '100px 0', color: '#888' }}>
                <h2>Coming Soon</h2>
                <p>The general ledger feature is currently under development.</p>
            </Container>
        </Container>
    );
};

export default Ledger;
