import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { blink } from '@/lib/blink'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Hotel, Calendar, User, Phone, Mail, ChevronRight, CreditCard, ShieldCheck } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

interface Room {
  id: string
  hotelId: string
  type: string
  price: number
  capacity: number
}

interface Hotel {
  id: string
  name: string
  images: string
}

export function BookingPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const navigate = useNavigate()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: ''
  })

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      toast.error('Please login to book a room')
      blink.auth.login(window.location.href)
      return
    }

    if (roomId) {
      fetchData(roomId)
    }
  }, [roomId, isAuthenticated, authLoading])

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email || '',
        firstName: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ')[1] || ''
      }))
    }
  }, [user])

  async function fetchData(rid: string) {
    setLoading(true)
    try {
      const roomData = await blink.db.rooms.get(rid)
      if (roomData) {
        setRoom(roomData as Room)
        const hotelData = await blink.db.hotels.get(roomData.hotelId)
        setHotel(hotelData as Hotel)
      }
    } catch (error) {
      console.error('Error fetching booking data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!room || !hotel || !user) return

    setIsSubmitting(true)
    try {
      // Create the booking record
      await blink.db.bookings.create({
        userId: user.id,
        hotelId: hotel.id,
        roomId: room.id,
        checkIn: new Date().toISOString(), // Mock dates for now
        checkOut: new Date(Date.now() + 86400000).toISOString(),
        guestName: `${formData.firstName} ${formData.lastName}`,
        guestEmail: formData.email,
        guestPhone: formData.phone,
        totalPrice: room.price,
        status: 'confirmed'
      })

      toast.success('Booking confirmed successfully!')
      navigate('/bookings')
    } catch (error) {
      console.error('Error creating booking:', error)
      toast.error('Failed to confirm booking. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading || authLoading) {
    return (
      <div className="container px-4 py-8 sm:px-8 mx-auto">
        <Skeleton className="h-10 w-1/4 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[600px]" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    )
  }

  if (!room || !hotel) return <div className="text-center py-20">Room not found.</div>

  const taxes = room.price * 0.12
  const total = room.price + taxes

  return (
    <div className="container px-4 py-8 sm:px-8 mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Complete Your Booking</h1>
        <p className="text-muted-foreground flex items-center gap-2">
          Step 1 of 2: Guest Details <ChevronRight className="h-4 w-4" /> Finalize
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Guest Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input 
                    id="firstName" 
                    required 
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input 
                    id="lastName" 
                    required 
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    required 
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Payment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-primary/5 rounded-xl flex items-center gap-4 text-sm">
                  <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
                  <p>
                    Your payment information is encrypted and secure. We accept all major credit cards.
                    (This is a demonstration app, no real payment will be processed)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialRequests">Special Requests (Optional)</Label>
                  <Input 
                    id="specialRequests" 
                    placeholder="e.g. Early check-in, high floor, etc."
                    value={formData.specialRequests}
                    onChange={e => setFormData({...formData, specialRequests: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            <Button 
              type="submit" 
              className="w-full h-14 text-lg rounded-full" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Processing...' : `Confirm & Pay $${total.toFixed(2)}`}
            </Button>
          </form>
        </div>

        {/* Right Column: Summary */}
        <aside className="lg:col-span-1">
          <Card className="sticky top-24 shadow-elegant overflow-hidden">
            <div className="h-40 overflow-hidden">
              <img 
                src={hotel.images.split(',')[0]} 
                alt={hotel.name} 
                className="w-full h-full object-cover"
              />
            </div>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-1">{hotel.name}</h3>
                <p className="text-sm text-muted-foreground">{room.type}</p>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Check-in</span>
                  </div>
                  <span className="font-medium">{format(new Date(), 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Check-out</span>
                  </div>
                  <span className="font-medium">{format(new Date(Date.now() + 86400000), 'MMM dd, yyyy')}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price per night</span>
                  <span>${room.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service Tax (12%)</span>
                  <span>${taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2">
                  <span>Total Price</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-green-50 text-green-700 p-4 rounded-xl text-xs flex gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Price Match Guarantee: You've found the best price for this room!</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

import { format } from 'date-fns'
import { cn } from '@/lib/utils'
