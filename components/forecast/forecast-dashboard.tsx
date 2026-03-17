import React, { useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MonitorControts from './monitor-controls'
import { subDays } from 'date-fns'

function formatForDateTimeInput(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDay()).padStart(2, "0")
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")

    return `${year}-${month}-${day}T${hours}:${minutes}`
}

const createDefaultValues = () => {
    const endTime = new Date()
    const startTime = subDays(endTime, 1)
    return {
        startTimeInput: formatForDateTimeInput(startTime),
        endTimeInput: formatForDateTimeInput(endTime),
        horizonHours: 4
    }
}

const ForecastDashboared = () => {
    const defaults = useMemo(() => createDefaultValues(), [])
    const [startTimeInput, setStartTimeInput] = useState(defaults.startTimeInput)
    const [endTimeInput, setEndTimeInput] = useState(defaults.endTimeInput)
    const [horizonHours, setHorizonHours] = useState(defaults.horizonHours)

  return (
    <div className='mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:p-6'>
        <Card>
            <CardHeader>
          <CardTitle>Wind Forecasts</CardTitle>
          <CardDescription>Analyse the wind forecast date of Greate Britian. Accoriding to horizon value</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
            <MonitorControts />
        </CardContent>
        </Card>
    </div>
  )
}

export default ForecastDashboared