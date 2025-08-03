import React, { useState, useEffect } from 'react'
import {
  Card, Table, Button, Space, Input, Select, Modal, Form,
  message, Popconfirm, Tag, Typography, Switch, InputNumber
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Title } = Typography
const { TextArea } = Input

const Levels = () => {
  const [loading, setLoading] = useState(false)
  const [levels, setLevels] = useState([])
  const [categories, setCategories] = useState([])
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingLevel, setEditingLevel] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchLevels()
    fetchCategories()
  }, [searchText, selectedCategory])

  const fetchLevels = async () => {
    setLoading(true)
    try {
      const params = {
        search: searchText,
        category_id: selectedCategory
      }
      const response = await axios.get('/api/admin/levels', { params })
      setLevels(response.data.data)
    } catch (error) {
      message.error('获取关卡列表失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories')
      setCategories(response.data.data)
    } catch (error) {
      console.error('获取分类失败:', error)
    }
  }

  const handleAdd = () => {
    setEditingLevel(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingLevel(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/admin/levels/${id}`)
      message.success('删除成功')
      fetchLevels()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values) => {
    try {
      if (editingLevel) {
        await axios.put(`/api/admin/levels/${editingLevel.id}`, values)
        message.success('更新成功')
      } else {
        await axios.post('/api/admin/levels', values)
        message.success('添加成功')
      }
      
      setModalVisible(false)
      fetchLevels()
    } catch (error) {
      message.error(editingLevel ? '更新失败' : '添加失败')
    }
  }

  const handleUnlockChange = async (id, checked) => {
    try {
      await axios.put(`/api/admin/levels/${id}`, { is_unlocked: checked })
      message.success('解锁状态更新成功')
      fetchLevels()
    } catch (error) {
      message.error('解锁状态更新失败')
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '关卡名称',
      dataIndex: 'name',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '所属分类',
      dataIndex: 'category_name',
      width: 120,
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '关卡号',
      dataIndex: 'level_number',
      width: 80,
      align: 'center',
      render: (text) => <Tag color="green">第{text}关</Tag>
    },
    {
      title: '题目数量',
      dataIndex: 'total_questions',
      width: 100,
      align: 'center'
    },
    {
      title: '解锁状态',
      dataIndex: 'is_unlocked',
      width: 100,
      align: 'center',
      render: (checked, record) => (
        <Switch
          checked={checked}
          onChange={(value) => handleUnlockChange(record.id, value)}
        />
      )
    },
    {
      title: '解锁条件',
      dataIndex: 'unlock_condition',
      ellipsis: true
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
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
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除这个关卡吗？"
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
        <Title level={2} className="page-title">关卡管理</Title>
        <p className="page-description">管理各分类下的关卡设置</p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加关卡
            </Button>
          </div>
          
          <div className="table-toolbar-right">
            <Space>
              <Input.Search
                placeholder="搜索关卡..."
                style={{ width: 200 }}
                onSearch={setSearchText}
                allowClear
              />
              <Select
                placeholder="选择分类"
                style={{ width: 150 }}
                value={selectedCategory}
                onChange={setSelectedCategory}
                allowClear
              >
                {categories.map(cat => (
                  <Select.Option key={cat.id} value={cat.id}>
                    {cat.name}
                  </Select.Option>
                ))}
              </Select>
            </Space>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={levels}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`
          }}
        />
      </Card>

      <Modal
        title={editingLevel ? '编辑关卡' : '添加关卡'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="所属分类"
            name="category_id"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="选择分类">
              {categories.map(cat => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="关卡名称"
            name="name"
            rules={[{ required: true, message: '请输入关卡名称' }]}
          >
            <Input placeholder="输入关卡名称" />
          </Form.Item>

          <Form.Item
            label="关卡号"
            name="level_number"
            rules={[{ required: true, message: '请输入关卡号' }]}
          >
            <InputNumber
              min={1}
              placeholder="输入关卡号"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            label="题目数量"
            name="total_questions"
            initialValue={10}
          >
            <InputNumber
              min={1}
              placeholder="题目数量"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            label="解锁条件"
            name="unlock_condition"
          >
            <TextArea rows={2} placeholder="输入解锁条件描述" />
          </Form.Item>

          <Form.Item
            label="是否解锁"
            name="is_unlocked"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch checkedChildren="已解锁" unCheckedChildren="未解锁" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingLevel ? '更新' : '添加'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Levels