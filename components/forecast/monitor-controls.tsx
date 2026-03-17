import { Slider } from "@/components/ui/slider"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import DateTimePicker from '@/components/ui/date-time-picker'
import { Button } from "@/components/ui/button"


const MonitorControts = () => {
  return (
    <FieldSet>
        <FieldLegend variant='label'>Filters</FieldLegend>
        <FieldGroup className='grid gap-4 lg:grid-cols-12'> 
            <Field className='lg:col-span-6'>
                <FieldLabel>Start Time</FieldLabel>
                <DateTimePicker  />
            </Field>
            <Field className='lg:col-span-6'>
                <FieldLabel>End Time</FieldLabel>
                <DateTimePicker />
            </Field>
            <Field className='lg:col-span-9'>
                <FieldLabel>Forecast Horizon</FieldLabel>
                <div className='flex w-full flex-col gap-2'>
                    <Slider 
                        id="horizon-slider"
                        min={0}
                        max={48}
                        step={1}
                    />
                    <FieldDescription>
                        4 Hours
                    </FieldDescription>
                </div>
            </Field>

            <Field className="lg:col-span-3 lg:justify-end">
          <Button
            type="button"
            className="w-full"
          >
            Update chart
          </Button>
        </Field>
        </FieldGroup>
    </FieldSet>
  )
}

export default MonitorControts