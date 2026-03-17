"use client"

import { useState } from 'react'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button} from "@/components/ui/button"
import { IconChevronDown } from "@tabler/icons-react"
import { Calendar } from './calendar'
import { Input } from './input'
import {format} from "date-fns"

// interface DateTimePickerProperties {
    
// }

const DateTimePicker = () => {
    const [open, setOpen] = useState<boolean>(false)
    const [date, setDate] = useState(new Date())
 
  return (
    <FieldGroup className="flex-row items-end gap-3">
      <Field>
        <FieldLabel htmlFor="date-picker-optional">Date</FieldLabel>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker-optional"
              className="justify-between font-normal"
            >
              {date ? format(date, "PPP") : "Select date"}
              <IconChevronDown />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              defaultMonth={date}
              onSelect={(date) => {
                setDate(date ? date : new Date())
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="time-picker-optional">Time</FieldLabel>
        <Input
          type="time"
          id="time-picker-optional"
          step="1"
          defaultValue="10:30:00"
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  )
}

export default DateTimePicker