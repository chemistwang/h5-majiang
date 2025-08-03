import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Typography, Spin } from 'antd'
import {
  UserOutlined,
  QuestionCircleOutlined,
  FileTextOutlined,
  TrophyOutlined
} from '@ant-design/icons'
import axios from 'axios'

const { Title } = Typography

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    user_count: 0,
    question_count: 0,
    today_answers: 0,
    total_answers: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats')
      setStats(response.data.data)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const statsCards = [
    {
      title: '用户总数',
      value: stats.user_count,
      icon: <UserOutlined style={{ fontSize: 32, color: '#1890ff' }} />,
      color: '#1890ff'
    },
    {
      title: '题目总数',
      value: stats.question_count,
      icon: <QuestionCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
      color: '#52c41a'
    },
    {
      title: '今日答题',
      value: stats.today_answers,
      icon: <FileTextOutlined style={{ fontSize: 32, color: '#faad14' }} />,
      color: '#faad14'
    },
    {
      title: '总答题数',
      value: stats.total_answers,
      icon: <TrophyOutlined style={{ fontSize: 32, color: '#f5222d' }} />,
      color: '#f5222d'
    }
  ]

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: 400 
      }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">仪表盘</Title>
        <p className="page-description">查看系统总体运行情况</p>
      </div>

      <Row gutter={[24, 24]}>
        {statsCards.map((card, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              hoverable
              style={{
                borderLeft: `4px solid ${card.color}`,
                height: '100%'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <Statistic
                    title={card.title}
                    value={card.value}
                    valueStyle={{ 
                      color: card.color,
                      fontSize: 28,
                      fontWeight: 'bold'
                    }}
                  />
                </div>
                <div>
                  {card.icon}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="最近活动" size="small">
            <div style={{ 
              padding: '40px 0', 
              textAlign: 'center', 
              color: '#8c8c8c' 
            }}>
              <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
              <p>暂无最近活动数据</p>
            </div>
          </Card>
        </Col>
        
        <Col xs={24} lg={12}>
          <Card title="系统状态" size="small">
            <div style={{ padding: '20px 0' }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="系统运行时间"
                    value="正常"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="数据库状态"
                    value="连接正常"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="快速操作">
            <div style={{ 
              display: 'flex', 
              gap: 16, 
              flexWrap: 'wrap' 
            }}>
              <Card 
                hoverable 
                size="small" 
                style={{ width: 200, textAlign: 'center' }}
              >
                <QuestionCircleOutlined style={{ fontSize: 32, color: '#1890ff', marginBottom: 8 }} />
                <p>添加题目</p>
              </Card>
              
              <Card 
                hoverable 
                size="small" 
                style={{ width: 200, textAlign: 'center' }}
              >
                <UserOutlined style={{ fontSize: 32, color: '#52c41a', marginBottom: 8 }} />
                <p>管理用户</p>
              </Card>
              
              <Card 
                hoverable 
                size="small" 
                style={{ width: 200, textAlign: 'center' }}
              >
                <FileTextOutlined style={{ fontSize: 32, color: '#faad14', marginBottom: 8 }} />
                <p>内容管理</p>
              </Card>
              
              <Card 
                hoverable 
                size="small" 
                style={{ width: 200, textAlign: 'center' }}
              >
                <TrophyOutlined style={{ fontSize: 32, color: '#f5222d', marginBottom: 8 }} />
                <p>数据统计</p>
              </Card>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard