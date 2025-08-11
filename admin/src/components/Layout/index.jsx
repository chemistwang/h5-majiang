import React, { useState } from "react";
import {
  Layout as AntLayout,
  Menu,
  Avatar,
  Dropdown,
  Button,
  theme,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import {
  DashboardOutlined,
  QuestionCircleOutlined,
  TagsOutlined,
  TrophyOutlined,
  UserOutlined,
  FileTextOutlined,
  BarChartOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useAuthStore } from "../../stores/authStore";

const { Header, Sider, Content } = AntLayout;

const menuItems = [
  // {
  //   key: "/dashboard",
  //   icon: <DashboardOutlined />,
  //   label: "仪表盘",
  // },
  {
    key: "/questions",
    icon: <QuestionCircleOutlined />,
    label: "题目管理",
  },
  // {
  //   key: "/categories",
  //   icon: <TagsOutlined />,
  //   label: "分类管理",
  // },
  // {
  //   key: "/levels",
  //   icon: <TrophyOutlined />,
  //   label: "关卡管理",
  // },
  {
    key: "/users",
    icon: <UserOutlined />,
    label: "用户管理",
  },
  {
    key: "/settings",
    icon: <SettingOutlined />,
    label: "系统设置",
  },
  // {
  //   key: '/content',
  //   icon: <FileTextOutlined />,
  //   label: '内容管理'
  // },
  // {
  //   key: "/statistics",
  //   icon: <BarChartOutlined />,
  //   label: "数据统计",
  // },
];

const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useAuthStore();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "个人信息",
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "退出登录",
      onClick: handleLogout,
    },
  ];

  return (
    <AntLayout style={{ minHeight: "100vh" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        width={250}
      >
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <h2
            style={{
              margin: 0,
              color: "#667eea",
              fontSize: collapsed ? 16 : 18,
              fontWeight: "bold",
            }}
          >
            {collapsed ? "后台" : "管理后台"}
          </h2>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0, paddingTop: 16 }}
        />
      </Sider>

      <AntLayout>
        <Header
          style={{
            padding: "0 24px",
            background: colorBgContainer,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: 64, height: 64 }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ color: "#666" }}>欢迎回来，{admin?.username}</span>
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              arrow
            >
              <Avatar
                style={{
                  backgroundColor: "#667eea",
                  cursor: "pointer",
                }}
                icon={<UserOutlined />}
              />
            </Dropdown>
          </div>
        </Header>

        <Content
          style={{
            margin: "24px",
            padding: "24px",
            background: colorBgContainer,
            borderRadius: 8,
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            overflow: "auto",
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
