export const BASE_URL = 'http://192.168.1.3:8080';

export const EXCLUDE_ROUTERS = [
    "/user/login",
    "/user/signup",
    "/worker/login",
    "/worker/signup"
]

const ORDER_STATES = {
    CANCELLED: -1,
    CREATED: 0,
    ASSIGNED: 1,
    REJECTED: 2,
    ARRIVED: 3,
    WORKER_COMPLETED: 4,
    USER_ACCEPTED: 5,
    CONTROVERSIAL: 6,
    FINISHED: 100
}

// 订单是否可以取消
export const CAN_ORDER_CANCEL = (state) => {
    return [ORDER_STATES.CREATED, ORDER_STATES.ASSIGNED, ORDER_STATES.REJECTED].includes(state);
}

// 用户是否可以验收
export const CAN_ORDER_ACCEPT = (state) => {
    return state == ORDER_STATES.WORKER_COMPLETED;
}

// 用户是否可以提交异议
export const CAN_ORDER_ARGUE = (state) => {
    return state == ORDER_STATES.WORKER_COMPLETED;
}

// 用户是否可以提交评论
export const CAN_ORDER_COMMENT = (state) => {
    return state == ORDER_STATES.USER_ACCEPTED;
}

// 工人是否可以点击’到达’按钮
export const CAN_WORKER_ARRIVE = (state) => {
    return state == ORDER_STATES.ASSIGNED;
}

// 工人是否可以点击’拒绝’按钮
export const CAN_WORKER_REJECT = (state) => {
    return state == ORDER_STATES.ASSIGNED;
}

// 工人是否可以完工
export const CAN_WORKER_COMPLETE_ORDER = (state) => {
    return state == ORDER_STATES.ARRIVED;
}