// Public layout for unauthenticated pages (login, etc.)

import { Layout } from 'antd';
import { OutsideContentWrapper } from './style';

const { Content } = Layout;

const Outside = ({ children }) => {
    return (
        <Layout>
            <Content>
                <OutsideContentWrapper>{children}</OutsideContentWrapper>
            </Content>
        </Layout>
    );
};

export default Outside;

