import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXCLUDE_ROUTERS } from '../constants';

const intercept = () => {
    // 添加请求拦截器
    axios.interceptors.request.use(
        async (config) => {
            const { url } = { ...config };
            if (!EXCLUDE_ROUTERS.includes(url)) {
                const token = await AsyncStorage.getItem('userToken');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    // 添加响应拦截器
    axios.interceptors.response.use(
        async (response) => {
            return response;
        },
        async (error) => {
            const { response: { status = 0 } } = { response: {}, ...error };
            switch (Number(status)) {
                case 401:
                    await AsyncStorage.removeItem('userToken');
                    return Promise.reject([error, null]);
                default:
                    // return Promise.reject(error);
                    return Promise.reject([error, null]);
            }
        });
}

export default intercept;