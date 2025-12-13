// Formatting utilities (currency, dates, error messages, etc.)

export const asCurrency = (value, currency = 'USD', locale = 'en-US') => {
    if (value === null || value === undefined || isNaN(value)) {
        return '-';
    }
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
    }).format(value);
};

export const pickErrorMessage = (error) => {
    if (error?.response?.data?.message) {
        return error.response.data.message;
    }
    if (error?.message) {
        return error.message;
    }
    return 'An unexpected error occurred';
};

