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
import request from "../../utils/request";

// 导入麻将图标资源
import 一万 from "../../majongIcon/一万.jpg";
import 二万 from "../../majongIcon/二万.jpg";
import 三万 from "../../majongIcon/三万.jpg";
import 四万 from "../../majongIcon/四万.jpg";
import 五万 from "../../majongIcon/五万.jpg";
import 六万 from "../../majongIcon/六万.jpg";
import 七万 from "../../majongIcon/七万.jpg";
import 八万 from "../../majongIcon/八万.jpg";
import 九万 from "../../majongIcon/九万.jpg";
import 一条 from "../../majongIcon/一条.jpg";
import 二条 from "../../majongIcon/二条.jpg";
import 三条 from "../../majongIcon/三条.jpg";
import 四条 from "../../majongIcon/四条.jpg";
import 五条 from "../../majongIcon/五条.jpg";
import 六条 from "../../majongIcon/六条.jpg";
import 七条 from "../../majongIcon/七条.jpg";
import 八条 from "../../majongIcon/八条.jpg";
import 九条 from "../../majongIcon/九条.jpg";
import 一饼 from "../../majongIcon/一饼.jpg";
import 二饼 from "../../majongIcon/二饼.jpg";
import 三饼 from "../../majongIcon/三饼.jpg";
import 四饼 from "../../majongIcon/四饼.jpg";
import 五饼 from "../../majongIcon/五饼.jpg";
import 六饼 from "../../majongIcon/六饼.jpg";
import 七饼 from "../../majongIcon/七饼.jpg";
import 八饼 from "../../majongIcon/八饼.jpg";
import 九饼 from "../../majongIcon/九饼.jpg";
import 北 from "../../majongIcon/北.jpg";
import 白板 from "../../majongIcon/白板.jpg";
import 南 from "../../majongIcon/南.jpg";
import 中 from "../../majongIcon/中.jpg";
import 发 from "../../majongIcon/发.jpg";
import 东 from "../../majongIcon/东.jpg";
import 西 from "../../majongIcon/西.jpg";

const majongIcons = {
  一万: 一万,
  二万: 二万,
  三万: 三万,
  四万: 四万,
  五万: 五万,
  六万: 六万,
  七万: 七万,
  八万: 八万,
  九万: 九万,
  一条: 一条,
  二条: 二条,
  三条: 三条,
  四条: 四条,
  五条: 五条,
  六条: 六条,
  七条: 七条,
  八条: 八条,
  九条: 九条,
  一饼: 一饼,
  二饼: 二饼,
  三饼: 三饼,
  四饼: 四饼,
  五饼: 五饼,
  六饼: 六饼,
  七饼: 七饼,
  八饼: 八饼,
  九饼: 九饼,
  北: 北,
  白板: 白板,
  南: 南,
  中: 中,
  发: 发,
  东: 东,
  西: 西,
};

const majongIconOptions = Object.keys(majongIcons).map((name) => ({
  label: name,
  value: name,
  image: majongIcons[name],
}));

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

      const response = await request.get("/questions", { params });
      setQuestions(response.data.data.questions);
      setTotal(
        response.data.data.total || response.data.data.pagination?.total
      );
    } catch (error) {
      message.error("获取题目列表失败");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await request.get("/categories");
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
      audio_url: null,
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingQuestion(record);
    form.setFieldsValue({
      ...record,
      category_id: record.category_id, // 保持数字类型，与Select.Option的value类型一致
      level_id: record.level_id,
    });

    // 设置预览图片和音频（使用完整URL路径）
    const previews = {
      question_image_url: record.question_image_url
        ? `/api/uploads/${record.question_image_url}`
        : "",
    };

    // 如果有音频文件，添加音频预览信息
    if (record.audio_url) {
      previews.audio_url = {
        type: "audio",
        url: `/api/uploads/${record.audio_url}`,
        filename: record.audio_url,
        name: record.audio_url,
      };
    }

    setPreviewImages(previews);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await request.delete(`/questions/${id}`);
      message.success("删除成功");
      fetchQuestions();
    } catch (error) {
      message.error("删除失败");
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingQuestion) {
        await request.put(`/questions/${editingQuestion.id}`, values);
        message.success("更新成功");
      } else {
        await request.post("/questions", values);
        message.success("添加成功");
      }

      setModalVisible(false);
      fetchQuestions();
    } catch (error) {
      console.log(error.response.data.message, editingQuestion);
      message.error(error.response.data.message);
    }
  };

  const createUploadProps = (fieldName) => ({
    name: "file",
    action: "/api/upload/single",
    accept:
      fieldName === "audio_url"
        ? "audio/*,.mp3,.wav,.mp4,.aac,.ogg,.flac,.m4a,.wma,.webm"
        : "image/*,.jpg,.jpeg,.png,.gif",
    headers: {
      authorization: `Bearer ${localStorage
        .getItem("auth-storage")
        ?.replace(/"/g, "")}`,
    },
    beforeUpload: (file) => {
      if (fieldName === "audio_url") {
        // 音频文件验证
        const supportedAudioTypes = [
          "audio/mpeg",
          "audio/mp3",
          "audio/wav",
          "audio/mp4",
          "audio/aac",
          "audio/ogg",
          "audio/flac",
          "audio/x-m4a",
          "audio/x-ms-wma",
          "audio/webm",
        ];
        const isAudio =
          file.type.startsWith("audio/") ||
          supportedAudioTypes.includes(file.type);
        if (!isAudio) {
          message.error(
            "只能上传音频文件（支持 MP3、WAV、AAC、OGG、FLAC、M4A、WMA、WebM 等格式）"
          );
        }
        const isLt10M = file.size / 1024 / 1024 < 10;
        if (!isLt10M) {
          message.error("音频文件大小不能超过10MB");
        }
        return isAudio && isLt10M;
      } else {
        // 图片文件验证
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
          message.error("只能上传图片文件");
        }
        const isLt5M = file.size / 1024 / 1024 < 5;
        if (!isLt5M) {
          message.error("图片大小不能超过5MB");
        }
        return isImage && isLt5M;
      }
    },
    onChange: (info) => {
      if (info.file.status === "done") {
        const response = info.file.response;
        if (response.code === 200) {
          // 存储文件名而不是完整URL
          form.setFieldsValue({
            [fieldName]: response.data.filename,
          });
          // 更新预览（图片）或音频信息
          if (fieldName === "audio_url") {
            // 对于音频文件，我们存储文件信息用于显示
            setPreviewImages((prev) => ({
              ...prev,
              [fieldName]: {
                type: "audio",
                url: response.data.url,
                filename: response.data.filename,
                name: info.file.name,
              },
            }));
          } else {
            // 对于图片文件，存储预览URL
            setPreviewImages((prev) => ({
              ...prev,
              [fieldName]: response.data.url,
            }));
          }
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
      title: "序号",
      width: 80,
      align: "center",
      render: (text, record, index) => {
        return (current - 1) * pageSize + index + 1;
      },
    },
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
                  width={120}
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
              label="选项A"
              name="option_a_image"
              rules={[{ required: true, message: "请选择选项A" }]}
            >
              <Select
                showSearch
                placeholder="搜索并选择麻将牌"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  option?.children
                    ?.toLowerCase()
                    .indexOf(input.toLowerCase()) >= 0
                }
              >
                {majongIconOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <img
                        src={option.image}
                        alt={option.label}
                        style={{ width: 24, height: 30, marginRight: 8 }}
                      />
                      {option.label}
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="选项B"
              name="option_b_image"
              rules={[{ required: true, message: "请选择选项B" }]}
            >
              <Select
                showSearch
                placeholder="搜索并选择麻将牌"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  option?.children
                    ?.toLowerCase()
                    .indexOf(input.toLowerCase()) >= 0
                }
              >
                {majongIconOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <img
                        src={option.image}
                        alt={option.label}
                        style={{ width: 24, height: 30, marginRight: 8 }}
                      />
                      {option.label}
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="选项C"
              name="option_c_image"
              rules={[{ required: true, message: "请选择选项C" }]}
            >
              <Select
                showSearch
                placeholder="搜索并选择麻将牌"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  option?.children
                    ?.toLowerCase()
                    .indexOf(input.toLowerCase()) >= 0
                }
              >
                {majongIconOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <img
                        src={option.image}
                        alt={option.label}
                        style={{ width: 24, height: 30, marginRight: 8 }}
                      />
                      {option.label}
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="选项D"
              name="option_d_image"
              rules={[{ required: true, message: "请选择选项D" }]}
            >
              <Select
                showSearch
                placeholder="搜索并选择麻将牌"
                optionFilterProp="children"
                filterOption={(input, option) =>
                  option?.children
                    ?.toLowerCase()
                    .indexOf(input.toLowerCase()) >= 0
                }
              >
                {majongIconOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <img
                        src={option.image}
                        alt={option.label}
                        style={{ width: 24, height: 30, marginRight: 8 }}
                      />
                      {option.label}
                    </div>
                  </Select.Option>
                ))}
              </Select>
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
            <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
              支持格式：MP3、WAV、AAC、OGG、FLAC、M4A、WMA、WebM，最大10MB
            </div>
            {previewImages.audio_url &&
              previewImages.audio_url.type === "audio" && (
                <div
                  style={{
                    marginTop: 8,
                    padding: 8,
                    border: "1px solid #d9d9d9",
                    borderRadius: 4,
                    backgroundColor: "#fafafa",
                  }}
                >
                  <div style={{ marginBottom: 4, fontSize: 12, color: "#666" }}>
                    已上传：{previewImages.audio_url.name}
                  </div>
                  <audio
                    controls
                    style={{ width: "100%", height: 32 }}
                    src={previewImages.audio_url.url}
                  >
                    您的浏览器不支持音频播放
                  </audio>
                </div>
              )}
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
