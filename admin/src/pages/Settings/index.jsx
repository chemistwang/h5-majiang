import React, { useState, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Typography,
  Space,
  InputNumber,
  Divider,
} from "antd";
import { SaveOutlined, ReloadOutlined } from "@ant-design/icons";
import request from "../../utils/request";

const { Title, Text } = Typography;

const Settings = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const response = await request.get("/config");
      const configs = response.data.data;
      
      // 将配置转换为表单字段值
      const formValues = {};
      configs.forEach(config => {
        if (config.config_key === 'free_question_limit') {
          formValues.free_question_limit = parseInt(config.config_value);
        }
      });
      
      form.setFieldsValue(formValues);
    } catch (error) {
      console.error("获取配置失败:", error);
      message.error("获取配置失败");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    setSaveLoading(true);
    try {
      // 更新免费题目限制配置
      await request.put("/config/free_question_limit", {
        config_value: values.free_question_limit.toString(),
      });
      
      message.success("保存成功");
    } catch (error) {
      console.error("保存配置失败:", error);
      message.error("保存失败");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleReset = () => {
    fetchConfigs();
    message.info("已重置为服务器配置");
  };

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">
          系统设置
        </Title>
        <p className="page-description">
          管理系统的基本配置参数
        </p>
      </div>

      <Card loading={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{
            free_question_limit: 10,
          }}
        >
          <Title level={4}>会员功能设置</Title>
          <Divider />
          
          <Form.Item
            label="免费题目个数限制"
            name="free_question_limit"
            rules={[
              { required: true, message: "请输入免费题目个数" },
              { type: "number", min: 1, max: 1000, message: "请输入1-1000之间的数字" },
            ]}
            extra="设置用户免费可以查看的题目个数，超出部分需要购买会员"
          >
            <InputNumber
              style={{ width: 200 }}
              placeholder="请输入免费题目个数"
              min={1}
              max={1000}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={saveLoading}
                icon={<SaveOutlined />}
              >
                保存设置
              </Button>
              <Button
                onClick={handleReset}
                icon={<ReloadOutlined />}
              >
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>

        <Divider />
        
        <div style={{ marginTop: 24 }}>
          <Title level={5}>说明</Title>
          <Text type="secondary">
            <ul>
              <li>免费题目个数限制：普通用户可以免费查看的题目数量</li>
              <li>超出限制的题目将显示锁定图标，需要购买会员才能查看</li>
              <li>会员用户可以查看所有题目</li>
            </ul>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Settings;