import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MonitorControts from './monitor-controls'

const ForecastDashboared = () => {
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