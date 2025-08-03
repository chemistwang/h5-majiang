import React, { useState, useEffect } from 'react'
import {
  Card, Table, Button, Space, Input, Modal, Form,
  message, Popconfirm, Tag, Typography, Switch
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Title } = Typography
const { TextArea } = Input

const Categories = () => {
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [searchText, setSearchText] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchCategories()
  }, [searchText])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/categories', {
        params: { search: searchText }
      })
      setCategories(response.data.data)
    } catch (error) {
      message.error('获取分类列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingCategory(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingCategory(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/admin/categories/${id}`)
      message.success('删除成功')
      fetchCategories()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values) => {
    try {
      if (editingCategory) {
        await axios.put(`/api/admin/categories/${editingCategory.id}`, values)
        message.success('更新成功')
      } else {
        await axios.post('/api/admin/categories', values)
        message.success('添加成功')
      }
      
      setModalVisible(false)
      fetchCategories()
    } catch (error) {
      message.error(editingCategory ? '更新失败' : '添加失败')
    }
  }

  const handleStatusChange = async (id, checked) => {
    try {
      await axios.put(`/api/admin/categories/${id}`, { is_active: checked })
      message.success('状态更新成功')
      fetchCategories()
    } catch (error) {
      message.error('状态更新失败')
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '分类名称',
      dataIndex: 'name',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '分类代码',
      dataIndex: 'code',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true
    },
    {
      title: '排序',
      dataIndex: 'sort_order',
      width: 80,
      align: 'center'
    },
    {
      title: '状态',
      dataIndex: 'is_active',
      width: 100,
      align: 'center',
      render: (checked, record) => (
        <Switch
          checked={checked}
          onChange={(value) => handleStatusChange(record.id, value)}
        />
      )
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
            title="确定删除这个分类吗？"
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
        <Title level={2} className="page-title">分类管理</Title>
        <p className="page-description">管理麻将练习的题目分类</p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加分类
            </Button>
          </div>
          
          <div className="table-toolbar-right">
            <Input.Search
              placeholder="搜索分类..."
              style={{ width: 250 }}
              onSearch={setSearchText}
              allowClear
            />
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={categories}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      </Card>

      <Modal
        title={editingCategory ? '编辑分类' : '添加分类'}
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
            label="分类名称"
            name="name"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="输入分类名称" />
          </Form.Item>

          <Form.Item
            label="分类代码"
            name="code"
            rules={[
              { required: true, message: '请输入分类代码' },
              { pattern: /^[a-z_]+$/, message: '只能包含小写字母和下划线' }
            ]}
          >
            <Input placeholder="输入分类代码（如：demolition）" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea rows={3} placeholder="输入分类描述" />
          </Form.Item>

          <Form.Item
            label="排序"
            name="sort_order"
            initialValue={0}
          >
            <Input type="number" placeholder="排序序号" />
          </Form.Item>

          <Form.Item
            label="状态"
            name="is_active"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCategory ? '更新' : '添加'}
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

export default Categories