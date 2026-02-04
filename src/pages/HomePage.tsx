import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Search, MapPin, Calendar as CalendarIcon, Users } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { Link } from 'react-router-dom'

export function HomePage() {
  const navigate = useNavigate()
  const [location, setLocation] = useState('')
  const [date, setDate] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  })
  const [guests, setGuests] = useState({ adults: 1, children: 0 })

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (location) params.append('location', location)
    if (date.from) params.append('checkIn', date.from.toISOString())
    if (date.to) params.append('checkOut', date.to.toISOString())
    params.append('adults', guests.adults.toString())
    params.append('children', guests.children.toString())
    navigate(`/search?${params.toString()}`)
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1920&q=80"
            alt="Hero"
            className="w-full h-full object-cover brightness-50"
          />
        </div>
        
        <div className="container relative z-10 px-4 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in">
            Find Your Perfect Escape
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto text-gray-200">
            Discover thousands of hotels around the world at the best prices.
          </p>

          {/* Search Bar */}
          <div className="bg-background p-4 md:p-6 rounded-2xl shadow-elegant max-w-5xl mx-auto text-foreground grid grid-cols-1 md:grid-cols-4 gap-4 items-end animate-slide-up">
            <div className="space-y-2 text-left">
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Location
              </Label>
              <Input
                placeholder="Where are you going?"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-12 border-muted"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-primary" />
                Dates
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-12 justify-start text-left font-normal border-muted",
                      !date.from && "text-muted-foreground"
                    )}
                  >
                    {date.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd")} - {format(date.to, "LLL dd")}
                        </>
                      ) : (
                        format(date.from, "LLL dd")
                      )
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    selected={{ from: date.from, to: date.to }}
                    onSelect={(range) => setDate({ from: range?.from, to: range?.to })}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2 text-left">
              <Label className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Guests
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full h-12 justify-start font-normal border-muted">
                    {guests.adults} Adults, {guests.children} Children
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Adults</Label>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setGuests((p) => ({ ...p, adults: Math.max(1, p.adults - 1) }))}
                        >
                          -
                        </Button>
                        <span>{guests.adults}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setGuests((p) => ({ ...p, adults: p.adults + 1 }))}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Children</Label>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setGuests((p) => ({ ...p, children: Math.max(0, p.children - 1) }))}
                        >
                          -
                        </Button>
                        <span>{guests.children}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setGuests((p) => ({ ...p, children: p.children + 1 }))}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <Button size="lg" className="h-12 w-full text-lg gap-2" onClick={handleSearch}>
              <Search className="h-5 w-5" />
              Search
            </Button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20">
        <div className="container px-4 sm:px-8 mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Book With StayEase?</h2>
            <p className="text-muted-foreground">We provide a seamless booking experience with exclusive benefits for our travelers.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center space-y-4">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
                <Search className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Best Price Guarantee</h3>
              <p className="text-muted-foreground text-sm">Find a lower price elsewhere? We'll match it and give you an extra 10% discount.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
                <MapPin className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">24/7 Customer Support</h3>
              <p className="text-muted-foreground text-sm">Our team of travel experts is always here to help you with your bookings and inquiries.</p>
            </div>
            <div className="text-center space-y-4">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto">
                <CalendarIcon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Flexible Cancellations</h3>
              <p className="text-muted-foreground text-sm">Plans changed? No problem. Most of our properties offer free cancellation until 24h before.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 sm:px-8 mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Popular Destinations</h2>
              <p className="text-muted-foreground">Most loved places by our travelers</p>
            </div>
            <Button variant="ghost" asChild>
              <Link to="/search">View All</Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((dest) => (
              <div
                key={dest.name}
                className="group relative h-80 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-elegant transition-all duration-300"
                onClick={() => {
                  setLocation(dest.name)
                  handleSearch()
                }}
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-xl font-bold">{dest.name}</h3>
                  <p className="text-sm text-gray-300">{dest.count} Hotels</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

const destinations = [
  { name: 'Miami', count: '124', image: 'https://images.unsplash.com/photo-1514214246283-d427a95c5d2f?auto=format&fit=crop&w=600&q=80' },
  { name: 'New York', count: '458', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80' },
  { name: 'London', count: '312', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80' },
  { name: 'Paris', count: '286', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80' },
]