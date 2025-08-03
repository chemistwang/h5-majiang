import React, { useState, useEffect } from 'react'
import {
  Card, Tabs, Table, Button, Space, Input, Modal, Form,
  Upload, message, Popconfirm, Tag, Typography, Switch, Select
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined,
  VideoCameraOutlined, BookOutlined
} from '@ant-design/icons'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import axios from 'axios'

const { Title } = Typography
const { TextArea } = Input

const Content = () => {
  const [activeTab, setActiveTab] = useState('videos')
  const [loading, setLoading] = useState(false)
  const [videos, setVideos] = useState([])
  const [ebooks, setEbooks] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (activeTab === 'videos') {
      fetchVideos()
    } else {
      fetchEbooks()
    }
  }, [activeTab])

  const fetchVideos = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/videos')
      setVideos(response.data.data)
    } catch (error) {
      message.error('获取视频列表失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchEbooks = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/admin/ebooks')
      setEbooks(response.data.data)
    } catch (error) {
      message.error('获取电子书列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingItem(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingItem(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      const endpoint = activeTab === 'videos' ? 'videos' : 'ebooks'
      await axios.delete(`/api/admin/${endpoint}/${id}`)
      message.success('删除成功')
      
      if (activeTab === 'videos') {
        fetchVideos()
      } else {
        fetchEbooks()
      }
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values) => {
    try {
      const endpoint = activeTab === 'videos' ? 'videos' : 'ebooks'
      
      if (editingItem) {
        await axios.put(`/api/admin/${endpoint}/${editingItem.id}`, values)
        message.success('更新成功')
      } else {
        await axios.post(`/api/admin/${endpoint}`, values)
        message.success('添加成功')
      }
      
      setModalVisible(false)
      
      if (activeTab === 'videos') {
        fetchVideos()
      } else {
        fetchEbooks()
      }
    } catch (error) {
      message.error(editingItem ? '更新失败' : '添加失败')
    }
  }

  const handleStatusChange = async (id, checked) => {
    try {
      const endpoint = activeTab === 'videos' ? 'videos' : 'ebooks'
      await axios.put(`/api/admin/${endpoint}/${id}`, { is_active: checked })
      message.success('状态更新成功')
      
      if (activeTab === 'videos') {
        fetchVideos()
      } else {
        fetchEbooks()
      }
    } catch (error) {
      message.error('状态更新失败')
    }
  }

  const uploadProps = {
    name: 'file',
    action: '/api/upload/single',
    headers: {
      authorization: `Bearer ${localStorage.getItem('auth-storage')?.replace(/"/g, '')}`
    }
  }

  const videoColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '标题',
      dataIndex: 'title',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true
    },
    {
      title: '时长',
      dataIndex: 'duration',
      width: 100,
      render: (seconds) => {
        if (!seconds) return '-'
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
      }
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
            title="确定删除这个视频吗？"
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

  const ebookColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '标题',
      dataIndex: 'title',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 120,
      render: (type) => {
        const typeMap = {
          'basic_formula': '基础口诀',
          'formula_detail': '口诀详情'
        }
        return <Tag color="blue">{typeMap[type] || type}</Tag>
      }
    },
    {
      title: '页数',
      dataIndex: 'page_count',
      width: 80,
      align: 'center'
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
            title="确定删除这个电子书吗？"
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

  const tabItems = [
    {
      key: 'videos',
      label: (
        <span>
          <VideoCameraOutlined />
          视频管理
        </span>
      ),
      children: (
        <div>
          <div className="table-toolbar">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加视频
            </Button>
          </div>
          <Table
            columns={videoColumns}
            dataSource={videos}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条`
            }}
          />
        </div>
      )
    },
    {
      key: 'ebooks',
      label: (
        <span>
          <BookOutlined />
          电子书管理
        </span>
      ),
      children: (
        <div>
          <div className="table-toolbar">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加电子书
            </Button>
          </div>
          <Table
            columns={ebookColumns}
            dataSource={ebooks}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条`
            }}
          />
        </div>
      )
    }
  ]

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">内容管理</Title>
        <p className="page-description">管理视频资源和电子书内容</p>
      </div>

      <Card>
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          onChange={setActiveTab}
        />
      </Card>

      <Modal
        title={`${editingItem ? '编辑' : '添加'}${activeTab === 'videos' ? '视频' : '电子书'}`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="标题"
            name="title"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input placeholder="输入标题" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea rows={3} placeholder="输入描述" />
          </Form.Item>

          {activeTab === 'videos' ? (
            <>
              <Form.Item
                label="视频链接"
                name="video_url"
                rules={[{ required: true, message: '请输入视频链接' }]}
              >
                <Input placeholder="输入视频链接" />
              </Form.Item>

              <Form.Item
                label="缩略图"
                name="thumbnail_url"
              >
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />}>上传缩略图</Button>
                </Upload>
              </Form.Item>

              <Form.Item
                label="时长（秒）"
                name="duration"
              >
                <Input type="number" placeholder="视频时长" />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item
                label="类型"
                name="type"
                rules={[{ required: true, message: '请选择类型' }]}
              >
                <Select placeholder="选择类型">
                  <Select.Option value="basic_formula">基础口诀</Select.Option>
                  <Select.Option value="formula_detail">口诀详情</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="内容"
                name="content"
                rules={[{ required: true, message: '请输入内容' }]}
              >
                <ReactQuill
                  theme="snow"
                  style={{ height: 200, marginBottom: 50 }}
                />
              </Form.Item>

              <Form.Item
                label="封面图片"
                name="cover_image"
              >
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />}>上传封面图片</Button>
                </Upload>
              </Form.Item>

              <Form.Item
                label="页数"
                name="page_count"
              >
                <Input type="number" placeholder="页数" />
              </Form.Item>
            </>
          )}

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
                {editingItem ? '更新' : '添加'}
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

export default Content