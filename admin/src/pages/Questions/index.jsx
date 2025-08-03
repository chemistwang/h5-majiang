import React, { useState, useEffect } from 'react'
import {
  Card, Table, Button, Space, Input, Select, Modal, Form,
  Upload, Image, message, Popconfirm, Tag, Typography
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  UploadOutlined, InboxOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Title } = Typography
const { TextArea } = Input
const { Dragger } = Upload

const Questions = () => {
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [categories, setCategories] = useState([])
  const [levels, setLevels] = useState([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchQuestions()
    fetchCategories()
  }, [current, pageSize, searchText, selectedCategory, selectedLevel])

  const fetchQuestions = async () => {
    setLoading(true)
    try {
      const params = {
        page: current,
        limit: pageSize,
        search: searchText,
        category_id: selectedCategory,
        level_id: selectedLevel
      }
      
      const response = await axios.get('/api/admin/questions', { params })
      setQuestions(response.data.data.questions)
      setTotal(response.data.data.total)
    } catch (error) {
      message.error('获取题目列表失败')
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

  const fetchLevels = async (categoryId) => {
    if (!categoryId) {
      setLevels([])
      return
    }
    
    try {
      const response = await axios.get(`/api/admin/levels/category/${categoryId}`)
      setLevels(response.data.data)
    } catch (error) {
      console.error('获取关卡失败:', error)
    }
  }

  const handleCategoryChange = (value) => {
    setSelectedCategory(value)
    setSelectedLevel('')
    if (value) {
      fetchLevels(value)
    } else {
      setLevels([])
    }
  }

  const handleAdd = () => {
    setEditingQuestion(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingQuestion(record)
    form.setFieldsValue({
      ...record,
      category_id: record.category_id?.toString(),
      level_id: record.level_id?.toString()
    })
    fetchLevels(record.category_id)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/admin/questions/${id}`)
      message.success('删除成功')
      fetchQuestions()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values) => {
    try {
      if (editingQuestion) {
        await axios.put(`/api/admin/questions/${editingQuestion.id}`, values)
        message.success('更新成功')
      } else {
        await axios.post('/api/admin/questions', values)
        message.success('添加成功')
      }
      
      setModalVisible(false)
      fetchQuestions()
    } catch (error) {
      message.error(editingQuestion ? '更新失败' : '添加失败')
    }
  }

  const uploadProps = {
    name: 'file',
    action: '/api/upload/single',
    headers: {
      authorization: `Bearer ${localStorage.getItem('auth-storage')?.replace(/"/g, '')}`
    },
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        message.error('只能上传图片文件')
      }
      const isLt5M = file.size / 1024 / 1024 < 5
      if (!isLt5M) {
        message.error('图片大小不能超过5MB')
      }
      return isImage && isLt5M
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80
    },
    {
      title: '题目图片',
      dataIndex: 'question_image_url',
      width: 120,
      render: (url) => (
        <Image
          width={80}
          height={60}
          src={url}
          fallback="/default-question.png"
          style={{ objectFit: 'cover', borderRadius: 4 }}
        />
      )
    },
    {
      title: '分类',
      dataIndex: 'category_name',
      width: 100,
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '关卡',
      dataIndex: 'level_name',
      width: 120,
      render: (text) => <Tag color="green">{text}</Tag>
    },
    {
      title: '正确答案',
      dataIndex: 'correct_answer',
      width: 100,
      align: 'center',
      render: (text) => (
        <Tag color="red" style={{ fontSize: 16, fontWeight: 'bold' }}>
          {text}
        </Tag>
      )
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      width: 80,
      align: 'center',
      render: (difficulty) => {
        const colors = { 1: 'green', 2: 'orange', 3: 'red' }
        const texts = { 1: '简单', 2: '中等', 3: '困难' }
        return <Tag color={colors[difficulty]}>{texts[difficulty]}</Tag>
      }
    },
    {
      title: '排序',
      dataIndex: 'sort_order',
      width: 80,
      align: 'center'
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
            title="确定删除这个题目吗？"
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
        <Title level={2} className="page-title">题目管理</Title>
        <p className="page-description">管理麻将练习题目，包括题干图片、选项和答案</p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              添加题目
            </Button>
          </div>
          
          <div className="table-toolbar-right">
            <Space>
              <Input.Search
                placeholder="搜索题目..."
                style={{ width: 200 }}
                onSearch={setSearchText}
                allowClear
              />
              <Select
                placeholder="选择分类"
                style={{ width: 120 }}
                value={selectedCategory}
                onChange={handleCategoryChange}
                allowClear
              >
                {categories.map(cat => (
                  <Select.Option key={cat.id} value={cat.id}>
                    {cat.name}
                  </Select.Option>
                ))}
              </Select>
              <Select
                placeholder="选择关卡"
                style={{ width: 120 }}
                value={selectedLevel}
                onChange={setSelectedLevel}
                allowClear
                disabled={!selectedCategory}
              >
                {levels.map(level => (
                  <Select.Option key={level.id} value={level.id}>
                    {level.name}
                  </Select.Option>
                ))}
              </Select>
            </Space>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={questions}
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
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingQuestion ? '编辑题目' : '添加题目'}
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
            label="分类"
            name="category_id"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select
              placeholder="选择分类"
              onChange={(value) => {
                form.setFieldsValue({ level_id: undefined })
                fetchLevels(value)
              }}
            >
              {categories.map(cat => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="关卡"
            name="level_id"
            rules={[{ required: true, message: '请选择关卡' }]}
          >
            <Select placeholder="选择关卡">
              {levels.map(level => (
                <Select.Option key={level.id} value={level.id}>
                  {level.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="题目图片"
            name="question_image_url"
            rules={[{ required: true, message: '请上传题目图片' }]}
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>上传题目图片</Button>
            </Upload>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item
              label="选项A图片"
              name="option_a_image"
              rules={[{ required: true, message: '请上传选项A图片' }]}
            >
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>选项A</Button>
              </Upload>
            </Form.Item>

            <Form.Item
              label="选项B图片"
              name="option_b_image"
              rules={[{ required: true, message: '请上传选项B图片' }]}
            >
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>选项B</Button>
              </Upload>
            </Form.Item>

            <Form.Item
              label="选项C图片"
              name="option_c_image"
              rules={[{ required: true, message: '请上传选项C图片' }]}
            >
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>选项C</Button>
              </Upload>
            </Form.Item>

            <Form.Item
              label="选项D图片"
              name="option_d_image"
              rules={[{ required: true, message: '请上传选项D图片' }]}
            >
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>选项D</Button>
              </Upload>
            </Form.Item>
          </div>

          <Form.Item
            label="正确答案"
            name="correct_answer"
            rules={[{ required: true, message: '请选择正确答案' }]}
          >
            <Select placeholder="选择正确答案">
              <Select.Option value="A">A</Select.Option>
              <Select.Option value="B">B</Select.Option>
              <Select.Option value="C">C</Select.Option>
              <Select.Option value="D">D</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="解答内容"
            name="explanation"
          >
            <TextArea rows={3} placeholder="输入解答内容" />
          </Form.Item>

          <Form.Item
            label="解答音频"
            name="audio_url"
          >
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>上传音频文件</Button>
            </Upload>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item
              label="难度"
              name="difficulty"
              initialValue={1}
            >
              <Select>
                <Select.Option value={1}>简单</Select.Option>
                <Select.Option value={2}>中等</Select.Option>
                <Select.Option value={3}>困难</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="排序"
              name="sort_order"
              initialValue={0}
            >
              <Input type="number" placeholder="排序序号" />
            </Form.Item>
          </div>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingQuestion ? '更新' : '添加'}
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

export default Questions