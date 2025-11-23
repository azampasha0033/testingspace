
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from '@/components/ui/chart';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  MessageSquare, 
  Send, 
  Users, 
  Clock,
  CheckCircle,
  Eye,
  Download,
  ArrowLeft,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';

const chartConfig = {
  sent: { label: "Sent", color: "hsl(var(--chart-1))" },
  delivered: { label: "Delivered", color: "hsl(var(--chart-2))" },
  read: { label: "Read", color: "hsl(var(--chart-3))" },
  replied: { label: "Replied", color: "hsl(var(--chart-4))" },
};

import { PermissionWrapper } from './PermissionWrapper';

export const Analytics = () => {
  const { analytics, loading, error, refetch } = useAnalytics();
  const [currentChart, setCurrentChart] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const handleRefresh = () => {
    refetch();
  };

  if (error) {
    return (
      <PermissionWrapper requiredPermissions={['analytics']}>
        <div className="p-4 sm:p-6">
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">Error loading analytics: {error}</p>
            <Button onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
      </PermissionWrapper>
    );
  }

  if (loading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="text-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-4 sm:p-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No analytics data available</p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Messages Sent',
      value: analytics.messagesSent.toLocaleString(),
      subtitle: 'Outgoing messages',
      icon: Send,
      color: 'text-blue-600'
    },
    {
      title: 'Delivery Rate',
      value: `${analytics.deliveryRate}%`,
      subtitle: 'Successfully delivered',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'Open Rate',
      value: `${analytics.openRate}%`,
      subtitle: 'Messages read',
      icon: Eye,
      color: 'text-purple-600'
    },
    {
      title: 'Response Rate',
      value: `${analytics.responseRate}%`,
      subtitle: 'Customer replies',
      icon: MessageSquare,
      color: 'text-orange-600'
    },
    {
      title: 'Avg Response Time',
      value: analytics.avgResponseTime,
      subtitle: 'Reply speed',
      icon: Clock,
      color: 'text-indigo-600'
    },
    {
      title: 'Total Conversations',
      value: analytics.totalConversations?.toLocaleString() || '0',
      subtitle: `${analytics.activeConversations} active now`,
      icon: Users,
      color: 'text-pink-600'
    }
  ];

  const charts = [
    {
      title: 'Message Performance',
      component: (
        <ChartContainer config={chartConfig}>
          <LineChart data={analytics.messagePerformance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line type="monotone" dataKey="sent" stroke="#8b5cf6" strokeWidth={2} />
            <Line type="monotone" dataKey="delivered" stroke="#10b981" strokeWidth={2} />
            <Line type="monotone" dataKey="read" stroke="#3b82f6" strokeWidth={2} />
            <Line type="monotone" dataKey="replied" stroke="#f59e0b" strokeWidth={2} />
          </LineChart>
        </ChartContainer>
      )
    },
    {
      title: 'Engagement Rate',
      component: (
        <ChartContainer config={chartConfig}>
          <PieChart>
            <Pie
              data={analytics.engagement}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {analytics.engagement.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <ChartTooltip />
          </PieChart>
        </ChartContainer>
      )
    },
    {
      title: 'Daily Volume',
      component: (
        <ChartContainer config={chartConfig}>
          <BarChart data={analytics.messagePerformance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="sent" fill="#8b5cf6" />
          </BarChart>
        </ChartContainer>
      )
    }
  ];

  const MobileChartView = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentChart(Math.max(0, currentChart - 1))}
          disabled={currentChart === 0}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="text-center">
          <h3 className="font-medium text-sm">{charts[currentChart].title}</h3>
          <p className="text-xs text-muted-foreground">
            {currentChart + 1} of {charts.length}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentChart(Math.min(charts.length - 1, currentChart + 1))}
          disabled={currentChart === charts.length - 1}
        >
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="h-64 sm:h-80">
            {charts[currentChart].component}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <PermissionWrapper requiredPermissions={['analytics']}>
      <div className="p-4 sm:p-6 bg-dashboard-bg min-h-screen">
      {/* Responsive Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Analytics & Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time insights into your messaging performance • Auto-refreshes every 5 minutes
          </p>
        </div>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="w-full sm:w-auto"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Responsive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:pt-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">
                      {kpi.title}
                    </p>
                    <p className="text-xl sm:text-2xl font-bold mt-1">{kpi.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {kpi.subtitle}
                    </p>
                  </div>
                  <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${kpi.color} flex-shrink-0`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="performance" className="text-xs sm:text-sm">Performance</TabsTrigger>
          <TabsTrigger value="agents" className="text-xs sm:text-sm">Agents</TabsTrigger>
          <TabsTrigger value="insights" className="text-xs sm:text-sm">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {isMobile ? (
            <MobileChartView />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Message Performance</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">Track delivery and read rates over time</p>
                </CardHeader>
                <CardContent>
                  <div className="h-64 lg:h-80">
                    {charts[0].component}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Engagement Distribution</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">Breakdown of message statuses</p>
                </CardHeader>
                <CardContent>
                  <div className="h-64 lg:h-80">
                    {charts[1].component}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Daily Message Volume</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">Messages sent per day for the last 7 days</p>
                </CardHeader>
                <CardContent>
                  <div className="h-64 lg:h-80">
                    <ChartContainer config={chartConfig}>
                      <AreaChart data={analytics.messagePerformance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <YAxis tick={{ fontSize: 12 }} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area type="monotone" dataKey="sent" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="delivered" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                      </AreaChart>
                    </ChartContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="performance">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Conversation Trends */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Conversation Trends</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">New vs active conversations over time</p>
              </CardHeader>
              <CardContent>
                <div className="h-64 lg:h-80">
                  <ChartContainer config={chartConfig}>
                    <LineChart data={analytics.conversationTrends || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="monotone" dataKey="newConversations" stroke="#10b981" strokeWidth={2} name="New" />
                      <Line type="monotone" dataKey="activeConversations" stroke="#3b82f6" strokeWidth={2} name="Active" />
                      <Line type="monotone" dataKey="closedConversations" stroke="#ef4444" strokeWidth={2} name="Closed" />
                      <Legend />
                    </LineChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            {/* Response Time Distribution */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Response Time Distribution</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">How quickly your team responds to messages</p>
              </CardHeader>
              <CardContent>
                <div className="h-64 lg:h-80">
                  <ChartContainer config={chartConfig}>
                    <BarChart data={analytics.responseTimeDistribution || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="#8b5cf6" name="Messages" />
                    </BarChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            {/* Message Types */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Message Types</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">Distribution of message content types</p>
              </CardHeader>
              <CardContent>
                <div className="h-64 lg:h-80">
                  <ChartContainer config={chartConfig}>
                    <PieChart>
                      <Pie
                        data={analytics.messageTypes || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {(analytics.messageTypes || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip />
                    </PieChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            {/* Peak Activity Hours */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Peak Activity Hours</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">Busiest times of day for messages</p>
              </CardHeader>
              <CardContent>
                <div className="h-64 lg:h-80">
                  <ChartContainer config={chartConfig}>
                    <BarChart data={analytics.peakHours || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="messages" fill="#f59e0b" name="Messages" />
                    </BarChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agents">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Agent Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.agentPerformance && analytics.agentPerformance.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {analytics.agentPerformance.map((agent, index) => (
                    <div key={agent.agentId} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 rounded-lg border space-y-3 sm:space-y-0">
                      <div className="flex items-center space-x-3 sm:space-x-4">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center font-medium text-sm">
                          {agent.agent.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <h3 className="font-medium text-sm sm:text-base">{agent.agent}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            {agent.messages} messages • {agent.chatsHandled} chats handled
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end sm:space-x-6">
                        <div className="text-center sm:text-right">
                          <p className="text-xs text-muted-foreground">Avg Response</p>
                          <p className="font-medium text-sm">{agent.avgResponse}</p>
                        </div>
                        <div className="text-center sm:text-right">
                          <p className="text-xs text-muted-foreground">Rating</p>
                          <p className="font-medium text-sm">{agent.satisfaction.toFixed(1)}/5.0</p>
                        </div>
                        <Badge variant={index < 2 ? "default" : "secondary"} className="text-xs">
                          {index < 2 ? "Top Performer" : "Good"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Agent Data</h3>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    No agents have been assigned to chats yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights">
          <div className="grid grid-cols-1 gap-6">
            {/* Key Insights Card */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Key Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start space-x-3">
                      <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Message Performance</h4>
                        <p className="text-sm text-muted-foreground">
                          {analytics.deliveryRate}% delivery rate with {analytics.openRate}% open rate. 
                          {analytics.deliveryRate >= 95 ? ' Excellent delivery performance!' : ' Consider reviewing failed messages.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                    <div className="flex items-start space-x-3">
                      <Clock className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Response Time</h4>
                        <p className="text-sm text-muted-foreground">
                          Average response time is {analytics.avgResponseTime}. 
                          {analytics.avgResponseTime.includes('sec') || (parseFloat(analytics.avgResponseTime) < 5) 
                            ? ' Outstanding response speed!' 
                            : ' Consider optimizing response workflows.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800">
                    <div className="flex items-start space-x-3">
                      <Users className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Conversation Activity</h4>
                        <p className="text-sm text-muted-foreground">
                          {analytics.activeConversations} active conversations out of {analytics.totalConversations} total. 
                          Activity rate: {Math.round((analytics.activeConversations / analytics.totalConversations) * 100)}%
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800">
                    <div className="flex items-start space-x-3">
                      <MessageSquare className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Customer Engagement</h4>
                        <p className="text-sm text-muted-foreground">
                          {analytics.responseRate}% of sent messages received replies. 
                          {analytics.responseRate >= 50 ? ' Great engagement!' : ' Consider improving message content and timing.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </PermissionWrapper>
  );
};
