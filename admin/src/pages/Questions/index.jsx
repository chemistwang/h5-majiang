import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Select,
  Modal,
  Form,
  Upload,
  Image,
  message,
  Popconfirm,
  Tag,
  Typography,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UploadOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

const Questions = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [form] = Form.useForm();
  const [previewImages, setPreviewImages] = useState({
    question_image_url: "",
    option_a_image: "",
    option_b_image: "",
    option_c_image: "",
    option_d_image: "",
  });

  useEffect(() => {
    fetchQuestions();
    fetchCategories();
  }, [current, pageSize, searchText, selectedCategory, selectedLevel]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params = {
        page: current,
        limit: pageSize,
        search: searchText,
        category_id: selectedCategory,
        level_id: selectedLevel,
      };

      const response = await axios.get("/api/questions", { params });
      setQuestions(response.data.data.questions);
      setTotal(response.data.data.total);
    } catch (error) {
      message.error("获取题目列表失败");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get("/api/categories");
      setCategories(response.data.data);
    } catch (error) {
      console.error("获取分类失败:", error);
    }
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  const handleAdd = () => {
    setEditingQuestion(null);
    form.resetFields();
    setPreviewImages({
      question_image_url: "",
      option_a_image: "",
      option_b_image: "",
      option_c_image: "",
      option_d_image: "",
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingQuestion(record);
    form.setFieldsValue({
      ...record,
      category_id: record.category_id?.toString(),
      level_id: record.level_id,
    });

    // 设置预览图片（使用完整URL路径）
    setPreviewImages({
      question_image_url: record.question_image_url
        ? `/uploads/${record.question_image_url}`
        : "",
      option_a_image: record.option_a_image
        ? `/uploads/${record.option_a_image}`
        : "",
      option_b_image: record.option_b_image
        ? `/uploads/${record.option_b_image}`
        : "",
      option_c_image: record.option_c_image
        ? `/uploads/${record.option_c_image}`
        : "",
      option_d_image: record.option_d_image
        ? `/uploads/${record.option_d_image}`
        : "",
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/questions/${id}`);
      message.success("删除成功");
      fetchQuestions();
    } catch (error) {
      message.error("删除失败");
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingQuestion) {
        await axios.put(`/api/questions/${editingQuestion.id}`, values);
        message.success("更新成功");
      } else {
        await axios.post("/api/questions", values);
        message.success("添加成功");
      }

      setModalVisible(false);
      fetchQuestions();
    } catch (error) {
      message.error(editingQuestion ? "更新失败" : "添加失败");
    }
  };

  const createUploadProps = (fieldName) => ({
    name: "file",
    action: "/api/upload/single",
    headers: {
      authorization: `Bearer ${localStorage
        .getItem("auth-storage")
        ?.replace(/"/g, "")}`,
    },
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("只能上传图片文件");
      }
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error("图片大小不能超过5MB");
      }
      return isImage && isLt5M;
    },
    onChange: (info) => {
      if (info.file.status === "done") {
        const response = info.file.response;
        if (response.code === 200) {
          // 存储文件名而不是完整URL
          form.setFieldsValue({
            [fieldName]: response.data.filename,
          });
          // 更新预览图片
          setPreviewImages((prev) => ({
            ...prev,
            [fieldName]: response.data.url,
          }));
          message.success(`${info.file.name} 上传成功`);
        } else {
          message.error(response.message || "上传失败");
        }
      } else if (info.file.status === "error") {
        message.error(`${info.file.name} 上传失败`);
      }
    },
    showUploadList: false, // 不显示上传列表，避免UI混乱
  });

  const columns = [
    {
      title: "关卡ID",
      dataIndex: "level_id",
      width: 100,
      align: "center",
      render: (text) => <div>{text}</div>,
    },
    {
      title: "分类",
      dataIndex: "category_name",
      width: 100,
      align: "center",
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "正确答案",
      dataIndex: "correct_answer",
      width: 100,
      align: "center",
      render: (text) => (
        <Tag color="red" style={{ fontSize: 16, fontWeight: "bold" }}>
          {text}
        </Tag>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      align: "center",
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: "操作",
      width: 120,
      fixed: "right",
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
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">
          题目管理
        </Title>
        <p className="page-description">
          管理麻将练习题目，包括题干图片、选项和答案
        </p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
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
                {categories.map((cat) => (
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
              setCurrent(page);
              setPageSize(size);
            },
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingQuestion ? "编辑题目" : "添加题目"}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="分类"
            name="category_id"
            rules={[{ required: true, message: "请选择分类" }]}
          >
            <Select
              placeholder="选择分类"
              onChange={(value) => {
                form.setFieldsValue({ level_id: undefined });
                fetchLevels(value);
              }}
            >
              {categories.map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="关卡ID"
            name="level_id"
            rules={[
              { required: true, message: "请输入关卡ID" },
              {
                pattern: /^[1-9]\d*$/,
                message: "关卡ID必须是正整数",
              },
            ]}
          >
            <Input placeholder="请输入关卡ID（正整数）" type="number" min="1" />
          </Form.Item>
          <Form.Item
            label="题目图片"
            name="question_image_url"
            rules={[{ required: true, message: "请上传题目图片" }]}
          >
            <Upload {...createUploadProps("question_image_url")}>
              <Button icon={<UploadOutlined />}>上传题目图片</Button>
            </Upload>
            {previewImages.question_image_url && (
              <div style={{ marginTop: 8 }}>
                <Image
                  width={200}
                  src={previewImages.question_image_url}
                  placeholder="加载中..."
                  fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN4BMghRtyFoMDhrPBiZMVZzAcwHABaxDiBhYGlrttHoNwaNDaNrXNNrxWWP/y6w=="
                />
              </div>
            )}
          </Form.Item>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            <Form.Item
              label="选项A图片"
              name="option_a_image"
              rules={[{ required: true, message: "请上传选项A图片" }]}
            >
              <Upload {...createUploadProps("option_a_image")}>
                <Button icon={<UploadOutlined />}>选项A</Button>
              </Upload>
              {previewImages.option_a_image && (
                <div style={{ marginTop: 8 }}>
                  <Image
                    width={120}
                    src={previewImages.option_a_image}
                    placeholder="加载中..."
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN4BMghRtyFoMDhrPBiZMVZzAcwHABaxDiBhYGlrttHoNwaNDaNrXNNrxWWF/y6w=="
                  />
                </div>
              )}
            </Form.Item>

            <Form.Item
              label="选项B图片"
              name="option_b_image"
              rules={[{ required: true, message: "请上传选项B图片" }]}
            >
              <Upload {...createUploadProps("option_b_image")}>
                <Button icon={<UploadOutlined />}>选项B</Button>
              </Upload>
              {previewImages.option_b_image && (
                <div style={{ marginTop: 8 }}>
                  <Image
                    width={120}
                    src={previewImages.option_b_image}
                    placeholder="加载中..."
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN4BMghRtyFoMDhrPBiZMVZzAcwHABaxDiBhYGlrttHoNwaNDaNrXNNrxWWF/y6w=="
                  />
                </div>
              )}
            </Form.Item>

            <Form.Item
              label="选项C图片"
              name="option_c_image"
              rules={[{ required: true, message: "请上传选项C图片" }]}
            >
              <Upload {...createUploadProps("option_c_image")}>
                <Button icon={<UploadOutlined />}>选项C</Button>
              </Upload>
              {previewImages.option_c_image && (
                <div style={{ marginTop: 8 }}>
                  <Image
                    width={120}
                    src={previewImages.option_c_image}
                    placeholder="加载中..."
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN4BMghRtyFoMDhrPBiZMVZzAcwHABaxDiBhYGlrttHoNwaNDaNrXNNrxWWF/y6w=="
                  />
                </div>
              )}
            </Form.Item>

            <Form.Item
              label="选项D图片"
              name="option_d_image"
              rules={[{ required: true, message: "请上传选项D图片" }]}
            >
              <Upload {...createUploadProps("option_d_image")}>
                <Button icon={<UploadOutlined />}>选项D</Button>
              </Upload>
              {previewImages.option_d_image && (
                <div style={{ marginTop: 8 }}>
                  <Image
                    width={120}
                    src={previewImages.option_d_image}
                    placeholder="加载中..."
                    fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN4BMghRtyFoMDhrPBiZMVZzAcwHABaxDiBhYGlrttHoNwaNDaNrXNNrxWWF/y6w=="
                  />
                </div>
              )}
            </Form.Item>
          </div>

          <Form.Item
            label="正确答案"
            name="correct_answer"
            rules={[{ required: true, message: "请选择正确答案" }]}
          >
            <Select placeholder="选择正确答案">
              <Select.Option value="A">A</Select.Option>
              <Select.Option value="B">B</Select.Option>
              <Select.Option value="C">C</Select.Option>
              <Select.Option value="D">D</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="解答内容" name="explanation">
            <TextArea rows={3} placeholder="输入解答内容" />
          </Form.Item>

          <Form.Item label="解答音频" name="audio_url">
            <Upload {...createUploadProps("audio_url")}>
              <Button icon={<UploadOutlined />}>上传音频文件</Button>
            </Upload>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingQuestion ? "更新" : "添加"}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Questions;
