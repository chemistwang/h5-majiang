import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Tag,
  Typography,
  Avatar,
  Popconfirm,
  message,
  Modal,
} from "antd";
import { UserOutlined, KeyOutlined, SearchOutlined } from "@ant-design/icons";
import request from "../../utils/request";

const { Title } = Typography;

const Users = () => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [generateLoading, setGenerateLoading] = useState({});

  useEffect(() => {
    fetchUsers();
  }, [current, pageSize, searchText]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page: current,
        limit: pageSize,
        search: searchText,
      };

      const response = await request.get("/user/list", { params });
      setUsers(response.data.data.users);
      setTotal(response.data.data.pagination.total);
    } catch (error) {
      message.error("获取用户列表失败");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateActivation = async (user) => {
    if (user.activation_code) {
      Modal.info({
        title: "用户已有激活码",
        content: `该用户已绑定激活码：${user.activation_code}`,
      });
      return;
    }

    Modal.confirm({
      title: "生成并绑定激活码",
      content: `确认为用户 "${user.nickname || "未设置"}" (ID: ${
        user.user_id
      }) 生成并绑定激活码吗？`,
      okText: "确认生成",
      cancelText: "取消",
      onOk: async () => {
        setGenerateLoading((prev) => ({ ...prev, [user.id]: true }));
        try {
          const response = await request.post(
            `/user/${user.id}/generate-activation`
          );

          const { activation_code, user_nickname } = response.data.data;

          message.success(`激活码生成成功：${activation_code}`);

          // 显示生成结果
          Modal.success({
            title: "激活码生成成功",
            content: (
              <div>
                <p>
                  <strong>用户：</strong>
                  {user_nickname}
                </p>
                <p>
                  <strong>激活码：</strong>
                  <span
                    style={{
                      color: "#1890ff",
                      fontFamily: "monospace",
                      fontSize: "16px",
                    }}
                  >
                    {activation_code}
                  </span>
                </p>
                <p style={{ color: "#666", fontSize: "12px" }}>
                  请将此激活码提供给用户
                </p>
              </div>
            ),
          });

          // 刷新用户列表
          fetchUsers();
        } catch (error) {
          const errorMsg = error.response?.data?.message || "生成激活码失败";
          message.error(errorMsg);

          if (error.response?.data?.data?.existing_code) {
            Modal.info({
              title: "用户已有激活码",
              content: `该用户已绑定激活码：${error.response.data.data.existing_code}`,
            });
          }
        } finally {
          setGenerateLoading((prev) => ({ ...prev, [user.id]: false }));
        }
      },
    });
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      width: 80,
    },
    {
      title: "头像",
      dataIndex: "avatar_url",
      width: 80,
      render: (url) => <Avatar src={url} icon={<UserOutlined />} size={40} />,
    },
    {
      title: "用户ID",
      dataIndex: "user_id",
      width: 120,
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "昵称",
      width: 120,
      dataIndex: "nickname",
      render: (text) => text || "未设置",
    },
    {
      title: "激活码",
      dataIndex: "activation_code",
      width: 120,
      render: (text) => (text ? <Tag color="green">{text}</Tag> : "未绑定"),
    },
    {
      title: "注册时间",
      dataIndex: "created_at",
      width: 160,
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: "最后活跃",
      dataIndex: "updated_at",
      width: 160,
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: "操作",
      width: 160,
      fixed: "right",
      render: (_, record) => (
        <Space>
          {record.activation_code ? (
            <Button
              type="link"
              size="small"
              icon={<KeyOutlined />}
              disabled
              style={{ color: "#52c41a" }}
            >
              已有激活码
            </Button>
          ) : (
            <Button
              type="primary"
              size="small"
              icon={<KeyOutlined />}
              loading={generateLoading[record.id]}
              onClick={() => handleGenerateActivation(record)}
            >
              生成激活码
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">
          用户管理
        </Title>
        <p className="page-description">管理注册用户和查看用户数据</p>
      </div>

      <Card>
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <Space>
              <span>
                用户总数: <strong>{total}</strong>
              </span>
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
              setCurrent(page);
              setPageSize(size);
            },
          }}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );
};

export default Users;
