// 403 Not Authorized page

import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

const NotAuthorized = () => {
    const navigate = useNavigate();

    return (
        <Result
            status="403"
            title="403"
            subTitle="Sorry, you are not authorized to access this page."
            extra={
                <Button type="primary" icon={<HomeOutlined />} onClick={() => navigate('/')}>
                    Back Home
                </Button>
            }
        />
    );
};

export default NotAuthorized;

