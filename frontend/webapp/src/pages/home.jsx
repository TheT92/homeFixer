import styles from '../styles/Home.module.css'

import {
    useMutation,
} from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Button, Form, Input } from 'antd';
import { apiGetUserOrders, apiCreateOrder } from '../apis/order';
import { useMessage } from '../contexts/MessageContext';


function Home() {
    const message = useMessage();
    const [count, setCount] = useState(0);
    const [msg, setMsg] = useState('');
    const [items] = useState([
        { id: 1, text: 'Python' },
        { id: 2, text: 'Java' },
        { id: 3, text: 'JavaScript' }
    ])

    // Mutations
    const mutation = useMutation({
        mutationFn: apiGetUserOrders,
        onSuccess: (data) => {
            // 登录成功处理
            if (data.status === 200) {
                message.success('Load successful!');
                console.log(data)
            } else {
                message.error(data.message || 'Load failed');
            }
        },
        onError: (error) => {
            message.error('Load failed: ' + (error.message || 'Unknown error'));
        },
    })


    useEffect(() => {
        // 这里的代码会在组件挂载后执行（类似 componentDidMount）
        console.log('mounted');
        fetchData(); // 示例：发起网络请求
    }, []); // 空依赖数组 [] 表示只在挂载时运行一次

    const fetchData = () => {
        console.log('------------------')
        mutation.mutate();
    }

    const createOrderMutation = useMutation({
        mutationFn: apiCreateOrder,
        onSuccess: (data) => {
            // 登录成功处理
            if (data.status === 200) {
                message.success('Create successful!');
                console.log(data)
            } else {
                message.error(data.message || 'Create failed');
            }
        },
        onError: (error) => {
            message.error('Create failed: ' + (error.message || 'Unknown error'));
        },
    })

    const onCreateOrder = (values) => {
        createOrderMutation.mutate(values);
    };

    const onFinishFailed = (errorInfo) => {
        console.log('Form validation failed:', errorInfo);
    };

    return (
        <div className="home">
            <div className={styles.banner}>
                <h1>Welcome to Home Fixer</h1>
            </div>

            <Form
                name="basic"
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
                style={{ maxWidth: 600 }}
                initialValues={{ remember: true }}
                onFinish={onCreateOrder}
                onFinishFailed={onFinishFailed}
                autoComplete="off"
            >
                <h1>Create order</h1>
                <Form.Item
                    label="Title"
                    name="title"
                    rules={[{ required: true, message: 'Please input title!' }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item
                    label="Description"
                    name="description"
                    rules={[{ required: true, message: 'Please input description!' }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item label={null}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={createOrderMutation.isPending}
                        disabled={createOrderMutation.isPending}
                    >
                        {createOrderMutation.isPending ? 'Creating...' : 'Submit'}
                    </Button>
                </Form.Item>
            </Form>
            <h1>Worker online</h1>
            <h1>Worker offline</h1>
            <Button>Offline</Button>
        </div>
    )
}

export default Home
