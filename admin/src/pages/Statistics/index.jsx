import React, { useState, useEffect } from 'react'
import {
  Card, Row, Col, Statistic, Table, Typography, Select, DatePicker,
  Space, Progress, Tag
} from 'antd'
import {
  UserOutlined, QuestionCircleOutlined, TrophyOutlined,
  BarChartOutlined, LineChartOutlined, PieChartOutlined
} from '@ant-design/icons'
import * as echarts from 'echarts'
import axios from 'axios'
import dayjs from 'dayjs'

const { Title } = Typography
const { RangePicker } = DatePicker

const Statistics = () => {
  const [loading, setLoading] = useState(false)
  const [statsData, setStatsData] = useState({})
  const [chartData, setChartData] = useState({})
  const [dateRange, setDateRange] = useState([
    dayjs().subtract(7, 'day'),
    dayjs()
  ])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])

  useEffect(() => {
    fetchStatistics()
    fetchCategories()
    initCharts()
  }, [dateRange, selectedCategory])

  const fetchStatistics = async () => {
    setLoading(true)
    try {
      const params = {
        start_date: dateRange[0].format('YYYY-MM-DD'),
        end_date: dateRange[1].format('YYYY-MM-DD'),
        category_id: selectedCategory
      }
      
      const response = await axios.get('/api/admin/statistics', { params })
      setStatsData(response.data.data)
      setChartData(response.data.data.charts)
    } catch (error) {
      console.error('获取统计数据失败:', error)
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

  const initCharts = () => {
    // 这里可以初始化图表
    setTimeout(() => {
      initAnswerTrendChart()
      initCategoryChart()
      initUserActivityChart()
    }, 100)
  }

  const initAnswerTrendChart = () => {
    const chartDom = document.getElementById('answer-trend-chart')
    if (!chartDom) return
    
    const myChart = echarts.init(chartDom)
    const option = {
      title: {
        text: '答题趋势'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['总答题数', '正确答题数']
      },
      xAxis: {
        type: 'category',
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '总答题数',
          type: 'line',
          data: [120, 132, 101, 134, 90, 230, 210]
        },
        {
          name: '正确答题数',
          type: 'line',
          data: [80, 98, 75, 100, 65, 180, 160]
        }
      ]
    }
    myChart.setOption(option)
  }

  const initCategoryChart = () => {
    const chartDom = document.getElementById('category-chart')
    if (!chartDom) return
    
    const myChart = echarts.init(chartDom)
    const option = {
      title: {
        text: '分类答题分布'
      },
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: [
            { value: 1048, name: '拆塔练习' },
            { value: 735, name: '红中模式' },
            { value: 580, name: '卡五星' },
            { value: 484, name: '四川麻将' },
            { value: 300, name: '捉鸡模式' }
          ]
        }
      ]
    }
    myChart.setOption(option)
  }

  const initUserActivityChart = () => {
    const chartDom = document.getElementById('user-activity-chart')
    if (!chartDom) return
    
    const myChart = echarts.init(chartDom)
    const option = {
      title: {
        text: '用户活跃度'
      },
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          type: 'bar',
          data: [5, 8, 25, 45, 30, 55, 20]
        }
      ]
    }
    myChart.setOption(option)
  }

  const topUsersData = [
    {
      key: '1',
      rank: 1,
      user_id: 'MJ12345678',
      nickname: '麻将高手',
      total_answers: 1250,
      correct_rate: 85.6,
      level_completed: 15
    },
    {
      key: '2',
      rank: 2,
      user_id: 'MJ87654321',
      nickname: '练习达人',
      total_answers: 980,
      correct_rate: 82.3,
      level_completed: 12
    },
    {
      key: '3',
      rank: 3,
      user_id: 'MJ11223344',
      nickname: '学习之星',
      total_answers: 856,
      correct_rate: 79.8,
      level_completed: 10
    }
  ]

  const topUsersColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 80,
      align: 'center',
      render: (rank) => {
        const colors = { 1: 'gold', 2: 'silver', 3: '#cd7f32' }
        return (
          <Tag color={colors[rank]} style={{ fontSize: 16, fontWeight: 'bold' }}>
            {rank}
          </Tag>
        )
      }
    },
    {
      title: '用户ID',
      dataIndex: 'user_id',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '昵称',
      dataIndex: 'nickname'
    },
    {
      title: '总答题数',
      dataIndex: 'total_answers',
      align: 'center'
    },
    {
      title: '正确率',
      dataIndex: 'correct_rate',
      align: 'center',
      render: (rate) => (
        <div>
          <Progress
            percent={rate}
            size="small"
            format={percent => `${percent}%`}
          />
        </div>
      )
    },
    {
      title: '完成关卡',
      dataIndex: 'level_completed',
      align: 'center'
    }
  ]

  return (
    <div>
      <div className="page-header">
        <Title level={2} className="page-title">数据统计</Title>
        <p className="page-description">查看系统各项数据统计和分析</p>
      </div>

      {/* 筛选条件 */}
      <Card style={{ marginBottom: 24 }}>
        <Space>
          <span>时间范围：</span>
          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            format="YYYY-MM-DD"
          />
          <span>分类：</span>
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
      </Card>

      {/* 统计卡片 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日答题数"
              value={statsData.today_answers || 0}
              prefix={<QuestionCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日新增用户"
              value={statsData.today_users || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日完成关卡"
              value={statsData.today_levels || 0}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="整体正确率"
              value={statsData.overall_rate || 0}
              suffix="%"
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="答题趋势" extra={<LineChartOutlined />}>
            <div id="answer-trend-chart" style={{ height: 300 }}></div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="分类分布" extra={<PieChartOutlined />}>
            <div id="category-chart" style={{ height: 300 }}></div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="用户活跃度" extra={<BarChartOutlined />}>
            <div id="user-activity-chart" style={{ height: 300 }}></div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="排行榜" extra={<TrophyOutlined />}>
            <Table
              columns={topUsersColumns}
              dataSource={topUsersData}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Statistics