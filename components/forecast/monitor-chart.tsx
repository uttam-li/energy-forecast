"use client"

import { format } from "date-fns"
import { IconTrendingUp } from "@tabler/icons-react"
import { ReactNode } from "react"
import { Area, AreaChart, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ForecastMonitoringPoint } from "@/lib/bmrs/types"

export const description = "An area chart with axes"

const chartConfig = {
  actualGenerationMw: {
    label: "Actual generation (MW)",
    color: "var(--chart-6)",
  },
  forecastGenerationMw: {
    label: "Forecast generation (MW)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

interface MonitorChartProperties {
  points: ForecastMonitoringPoint[]
}

function formatXAxisLabel(value: string): string {
  return format(new Date(value), "d/m h:mm")
}

function formatTooltipLabel(value: ReactNode): ReactNode {
  if (typeof value !== "string") {
    return value
  }

  return format(new Date(value), "MMM d, yyyy HH:mm")
}


export function MointorChart({ points }: MonitorChartProperties) {
  console.log(points)
  return (
    <Card className="border-none shadow-none">
      <CardHeader>
        <CardTitle>Wind Generation (MW)</CardTitle>
        <CardDescription>
          Comparison between forecast and actual generation
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ChartContainer config={chartConfig} className="h-75 w-full md:h-100">
          <AreaChart
            accessibilityLayer
            data={points}
            margin={{
              left: 12,
              right: 16,
              top: 8,
              bottom: 8,
            }}
          >
            {/* <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickCount={3}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Area
              dataKey="mobile"
              type="natural"
              fill="var(--color-mobile)"
              fillOpacity={0.4}
              stroke="var(--color-mobile)"
              stackId="a"
            />
            <Area
              dataKey="desktop"
              type="natural"
              fill="var(--color-desktop)"
              fillOpacity={0.4}
              stroke="var(--color-desktop)"
              stackId="a"
            /> */}
            <XAxis
              dataKey="targetTime"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={54}
              tickFormatter={formatXAxisLabel}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={64}
              tickFormatter={(value) => `${Math.round(value)}`}
            />
            <ChartTooltip
              cursor={true}
              shared={true}
              content={<ChartTooltipContent />}
              labelFormatter={formatTooltipLabel}
            />
            <Area
              dataKey="forecastGenerationMw"
              name="Forecast"
              type="natural"
              fill="var(--color-forecastGenerationMw)"
              fillOpacity={0.4}
              stroke="var(--color-forecastGenerationMw)"
              connectNulls={true}
              strokeWidth={2}
            />
            <Area
              dataKey="actualGenerationMw"
              name="Actual"
              type="natural"
              fill="var(--color-actualGenerationMw)"
              fillOpacity={0.4}
              stroke="var(--color-actualGenerationMw)"
              connectNulls={true}
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              Trending up by 5.2% this month{" "}
              <IconTrendingUp className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 leading-none text-muted-foreground">
              January - June 2024
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
