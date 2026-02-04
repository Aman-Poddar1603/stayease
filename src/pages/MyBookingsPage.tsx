import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { blink } from '@/lib/blink'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Hotel as HotelIcon, Clock, CheckCircle2, ChevronRight, Search } from 'lucide-react'
import { format } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'

interface Booking {
  id: string
  hotelId: string
  roomId: string
  checkIn: string
  checkOut: string
  totalPrice: number
  status: string
  guestName: string
  hotelName?: string
  hotelImage?: string
  roomType?: string
}

export function MyBookingsPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (isAuthenticated && user) {
      fetchBookings(user.id)
    } else {
      setLoading(false)
    }
  }, [isAuthenticated, user, authLoading])

  async function fetchBookings(userId: string) {
    setLoading(true)
    try {
      const results = await blink.db.bookings.list({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      })

      const enrichedBookings = await Promise.all(results.map(async (booking: any) => {
        const hotel = await blink.db.hotels.get(booking.hotelId)
        const room = await blink.db.rooms.get(booking.roomId)
        return {
          ...booking,
          hotelName: hotel?.name,
          hotelImage: hotel?.images?.split(',')[0],
          roomType: room?.type
        }
      }))

      setBookings(enrichedBookings as Booking[])
    } catch (error) {
      console.error('Error fetching bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="container px-4 py-8 sm:px-8 mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        {Array(3).fill(0).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container px-4 py-20 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto">
            <HotelIcon className="h-10 w-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Please sign in to view your bookings</h1>
          <p className="text-muted-foreground">Access your upcoming stays, reservation details, and more.</p>
          <Button onClick={() => blink.auth.login()} size="lg" className="rounded-full px-10">
            Sign In Now
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-8 sm:px-8 mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground">Manage your upcoming and past reservations</p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/search">Book a New Stay</Link>
        </Button>
      </div>

      {bookings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {bookings.map((booking) => (
            <Card key={booking.id} className="overflow-hidden group hover:shadow-elegant transition-all duration-300">
              <div className="flex flex-col md:flex-row">
                <div className="w-full md:w-64 h-48 md:h-auto overflow-hidden">
                  <img
                    src={booking.hotelImage || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80'}
                    alt={booking.hotelName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <CardContent className="p-6 flex-1 flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">{booking.hotelName}</h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {booking.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <HotelIcon className="h-3 w-3" />
                        {booking.roomType}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Check-in</p>
                        <p className="text-sm font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          {format(new Date(booking.checkIn), 'EEE, MMM dd')}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Check-out</p>
                        <p className="text-sm font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          {format(new Date(booking.checkOut), 'EEE, MMM dd')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end border-t md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-10">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Paid</p>
                      <p className="text-2xl font-bold text-primary">${booking.totalPrice.toFixed(2)}</p>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="outline" size="sm" asChild className="rounded-full">
                        <Link to={`/hotel/${booking.hotelId}`}>View Hotel</Link>
                      </Button>
                      <Button size="sm" variant="ghost" className="rounded-full text-muted-foreground">
                        Manage
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold">No bookings found</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
            You haven't made any reservations yet. Start searching for your next stay!
          </p>
          <Button asChild className="mt-8 rounded-full px-10 h-12">
            <Link to="/search">Find Hotels</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
