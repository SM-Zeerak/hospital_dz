import PropTypes from 'prop-types';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import {
    AnalyticsCardWrapper,
    AnalyticsCardContent,
    AnalyticsCardHeader,
    AnalyticsCardIcon,
    AnalyticsCardTitle,
    AnalyticsCardValue,
    AnalyticsCardValueContainer,
    StatusBadge,
    AnalyticsCardFooter,
    TrendValue,
    TrendText
} from './style';

const AnalyticsCard = ({
    title,
    value,
    change,
    icon,
    statusLabel,
    statusType = 'neutral', // 'error', 'info', 'neutral'
    iconBgColor,
    iconColor
}) => {
    return (
        <AnalyticsCardWrapper>
            <AnalyticsCardContent>
                <AnalyticsCardHeader>
                    <AnalyticsCardTitle>{title}</AnalyticsCardTitle>
                    <AnalyticsCardIcon $bgColor={iconBgColor} $color={iconColor}>
                        {icon}
                    </AnalyticsCardIcon>
                </AnalyticsCardHeader>

                <AnalyticsCardValueContainer>
                    <AnalyticsCardValue>{value}</AnalyticsCardValue>
                    {statusLabel && (
                        <StatusBadge $type={statusType}>{statusLabel}</StatusBadge>
                    )}
                </AnalyticsCardValueContainer>

                {change && (
                    <AnalyticsCardFooter>
                        <TrendValue $isPositive={change.isPositive}>
                            {change.value} {change.isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                        </TrendValue>
                        <TrendText>{change.text}</TrendText>
                    </AnalyticsCardFooter>
                )}
            </AnalyticsCardContent>
        </AnalyticsCardWrapper>
    );
};

AnalyticsCard.propTypes = {
    title: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    change: PropTypes.shape({
        value: PropTypes.string,
        isPositive: PropTypes.bool,
        text: PropTypes.string
    }),
    icon: PropTypes.node,
    statusLabel: PropTypes.string,
    statusType: PropTypes.oneOf(['error', 'info', 'neutral']),
    iconBgColor: PropTypes.string,
    iconColor: PropTypes.string
};

export default AnalyticsCard;
