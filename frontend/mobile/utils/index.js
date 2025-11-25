export const ORDER_STATES = {
    ORDER_STATE_CANCELLED: -1,
    ORDER_STATE_CREATED: 0,
    ORDER_STATE_ASSIGNED: 1,
    ORDER_STATE_REJECTED: 2,
    ORDER_STATE_ARRIVED: 3,
    ORDER_STATE_WORKER_COMPLETED: 4,
    ORDER_STATE_USER_ACCEPTED: 5,
    ORDER_STATE_CONTROVERSIAL: 6,
    ORDER_STATE_FINISHED: 100,
}
export const parseDate = (dateStr) => {
    if (!dateStr)
        return '';
    const date = new Date(dateStr);
    const localString = date.toLocaleString();
    return localString;
}

export const SUCCESS_MSG_REGISTER = 'Registration successful! You can now login.';
export const SUCCESS_MSG_LOGIN = 'Login successful! Welcome back.';
export const SUCCESS_MSG_PASSWORD_CHANGED = 'Password changed successfully!';

export const DEFAULT_ERROR_MSG = 'An unexpected error occurred. Please try again.';