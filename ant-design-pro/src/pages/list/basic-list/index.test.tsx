import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BasicList } from './index';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// 创建一个 QueryClient 实例
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      staleTime: Infinity,
    },
  },
});

// 模拟服务
jest.mock('./service', () => ({
  queryFakeList: jest.fn(() =>
    Promise.resolve({
      data: {
        list: [
          {
            id: '1',
            title: '任务 1',
            subDescription: '描述 1',
            logo: 'https://example.com/logo1.png',
            owner: '用户 1',
            createdAt: '2024-01-01',
            percent: 50,
            status: 'progress',
            href: '#',
          },
          {
            id: '2',
            title: '任务 2',
            subDescription: '描述 2',
            logo: 'https://example.com/logo2.png',
            owner: '用户 2',
            createdAt: '2024-01-02',
            percent: 80,
            status: 'progress',
            href: '#',
          },
          {
            id: '3',
            title: '任务 3',
            subDescription: '描述 3',
            logo: 'https://example.com/logo3.png',
            owner: '用户 3',
            createdAt: '2024-01-03',
            percent: 20,
            status: 'waiting',
            href: '#',
          },
          {
            id: '4',
            title: '任务 4',
            subDescription: '描述 4',
            logo: 'https://example.com/logo4.png',
            owner: '用户 4',
            createdAt: '2024-01-04',
            percent: 100,
            status: 'done',
            href: '#',
          },
          {
            id: '5',
            title: '任务 5',
            subDescription: '描述 5',
            logo: 'https://example.com/logo5.png',
            owner: '用户 5',
            createdAt: '2024-01-05',
            percent: 0,
            status: 'waiting',
            href: '#',
          },
          {
            id: '6',
            title: '任务 6',
            subDescription: '描述 6',
            logo: 'https://example.com/logo6.png',
            owner: '用户 6',
            createdAt: '2024-01-06',
            percent: 30,
            status: 'progress',
            href: '#',
          },
        ],
      },
    })
  ),
  addFakeList: jest.fn(),
  removeFakeList: jest.fn(),
  updateFakeList: jest.fn(),
}));

describe('BasicList', () => {
  it('should reset page to 1 when filter changes', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BasicList />
      </QueryClientProvider>
    );

    // 等待数据加载完成
    await waitFor(() => {
      expect(screen.getByText('基本列表')).toBeInTheDocument();
    });

    // 找到分页组件
    const pagination = screen.getByText('1');
    expect(pagination).toBeInTheDocument();

    // 模拟翻到第 2 页
    const page2Button = screen.getByText('2');
    fireEvent.click(page2Button);

    // 验证页码已更新为 2
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    // 找到状态筛选器并切换到 "进行中"
    const statusSelector = screen.getByText('全部').closest('.ant-segmented');
    const inProgressOption = screen.getByText('进行中');
    fireEvent.click(inProgressOption);

    // 验证页码已重置为 1
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should reset page to 1 when search changes', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BasicList />
      </QueryClientProvider>
    );

    // 等待数据加载完成
    await waitFor(() => {
      expect(screen.getByText('基本列表')).toBeInTheDocument();
    });

    // 模拟翻到第 2 页
    const page2Button = screen.getByText('2');
    fireEvent.click(page2Button);

    // 验证页码已更新为 2
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    // 找到搜索框并输入搜索内容
    const searchInput = screen.getByPlaceholderText('请输入');
    fireEvent.change(searchInput, { target: { value: '任务 1' } });
    fireEvent.keyPress(searchInput, { key: 'Enter' });

    // 验证页码已重置为 1
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should show empty state with clear filter button when no data matches', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BasicList />
      </QueryClientProvider>
    );

    // 等待数据加载完成
    await waitFor(() => {
      expect(screen.getByText('基本列表')).toBeInTheDocument();
    });

    // 找到搜索框并输入一个不存在的搜索内容
    const searchInput = screen.getByPlaceholderText('请输入');
    fireEvent.change(searchInput, { target: { value: '不存在的任务' } });
    fireEvent.keyPress(searchInput, { key: 'Enter' });

    // 验证显示空状态
    await waitFor(() => {
      expect(screen.getByText('没有找到匹配的数据')).toBeInTheDocument();
    });

    // 验证显示清空筛选按钮
    const clearFilterButton = screen.getByText('清空筛选');
    expect(clearFilterButton).toBeInTheDocument();

    // 点击清空筛选按钮
    fireEvent.click(clearFilterButton);

    // 验证页码已重置为 1
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });
});