import React, { useState, useEffect } from 'react'
import {
  Card, Table, Button, Space, Input, Tag, Typography,
  Avatar, Popconfirm, message, Modal, Descriptions
} from 'antd'
import {
  UserOutlined, EyeOutlined, DeleteOutlined, SearchOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Title } = Typography

const Users = () => {
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchText, setSearchText] = useState('')
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)

  useEffect(() => {
    fetchUsers()
  }, [current, pageSize, searchText])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = {
        page: current,
        limit: pageSize,
        search: searchText
      }
      
      const response = await axios.get('/api/admin/users', { params })
      setUsers(response.data.data.users)
      setTotal(response.data.data.total)
    } catch (error) {
      message.error('获取用户列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = async (user) => {
    try {
      const response = await axios.get(`/api/admin/users/${user.id}/detail`)
      setSelectedUser(response.data.data)
      setDetailVisible(true)
    } catch (error) {
      message.error('获取用户详情失败')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/admin/users/${id}`)
      message.success('删除成功')
      fetchUsers()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '头像',
      dataIndex: 'avatar_url',
      width: 80,
      render: (url) => (
        <Avatar
          src={url}
          icon={<UserOutlined />}
          size={40}
        />
      )
    },
    {
      title: '用户ID',
      dataIndex: 'user_id',
      width: 120,
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      render: (text) => text || '未设置'
    },
    {
      title: '激活码',
      dataIndex: 'activation_code',
      width: 120,
      render: (text) => text ? <Tag color="green">{text}</Tag> : '未绑定'
    },
    {
      title: '音效设置',
      dataIndex: 'sound_enabled',
      width: 100,
      align: 'center',
      render: (enabled) => (
        <Tag color={enabled ? 'green' : 'red'}>
          {enabled ? '开启' : '关闭'}
        </Tag>
      )
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      width: 160,
      render: (text) => new Date(text).toLocaleString()
    },
    {
      title: '最后活跃',
      dataIndex: 'updated_at',
      width: 160,
      render: (text) => new Date(text).toLocaleString()
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Popconfirm
            title="确定删除这个用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">用户管理</Title>
        <p className="page-description">管理注册用户和查看用户数据</p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Space>
              <span>用户总数: <strong>{total}</strong></span>
            </Space>
          </div>
          
          <div className="table-toolbar-right">
            <Input.Search
              placeholder="搜索用户ID或昵称..."
              style={{ width: 250 }}
              onSearch={setSearchText}
              allowClear
            />
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            current,
            pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, size) => {
              setCurrent(page)
              setPageSize(size)
            }
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title="用户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={800}
      >
        {selectedUser && (
          <div style={{ padding: '20px 0' }}>
            <Descriptions
              bordered
              column={2}
              items={[
                {
                  key: 'avatar',
                  label: '头像',
                  children: (
                    <Avatar
                      src={selectedUser.avatar_url}
                      icon={<UserOutlined />}
                      size={60}
                    />
                  )
                },
                {
                  key: 'user_id',
                  label: '用户ID',
                  children: <Tag color="blue">{selectedUser.user_id}</Tag>
                },
                {
                  key: 'nickname',
                  label: '昵称',
                  children: selectedUser.nickname || '未设置'
                },
                {
                  key: 'activation_code',
                  label: '激活码',
                  children: selectedUser.activation_code ? 
                    <Tag color="green">{selectedUser.activation_code}</Tag> : 
                    '未绑定'
                },
                {
                  key: 'sound_enabled',
                  label: '音效设置',
                  children: (
                    <Tag color={selectedUser.sound_enabled ? 'green' : 'red'}>
                      {selectedUser.sound_enabled ? '开启' : '关闭'}
                    </Tag>
                  )
                },
                {
                  key: 'created_at',
                  label: '注册时间',
                  children: new Date(selectedUser.created_at).toLocaleString()
                },
                {
                  key: 'total_answers',
                  label: '总答题数',
                  children: selectedUser.stats?.total_answers || 0
                },
                {
                  key: 'correct_answers',
                  label: '正确答题数',
                  children: selectedUser.stats?.correct_answers || 0
                },
                {
                  key: 'correct_rate',
                  label: '正确率',
                  children: `${selectedUser.stats?.correct_rate || 0}%`
                },
                {
                  key: 'completed_levels',
                  label: '完成关卡数',
                  children: selectedUser.stats?.completed_levels || 0
                },
                {
                  key: 'wrong_questions',
                  label: '错题数',
                  children: selectedUser.stats?.wrong_questions || 0
                },
                {
                  key: 'last_active',
                  label: '最后活跃',
                  children: new Date(selectedUser.updated_at).toLocaleString()
                }
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Users