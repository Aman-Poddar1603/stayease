import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { blink } from '@/lib/blink'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, Wifi, Wind, Waves, Coffee, Info, Check, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface Hotel {
  id: string
  name: string
  description: string
  location: string
  address: string
  city: string
  rating: number
  distanceFromCenter: number
  images: string
  amenities: string
  propertyType: string
}

interface Room {
  id: string
  hotelId: string
  type: string
  price: number
  capacity: number
  amenities: string
  availability: number
}

interface Review {
  id: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export function HotelDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState('')

  useEffect(() => {
    if (id) {
      fetchHotelDetails(id)
    }
  }, [id])

  async function fetchHotelDetails(hotelId: string) {
    setLoading(true)
    try {
      const hotelData = await blink.db.hotels.get(hotelId)
      if (hotelData) {
        setHotel(hotelData as Hotel)
        setActiveImage(hotelData.images.split(',')[0])
      }

      const roomsData = await blink.db.rooms.list({ where: { hotelId } })
      setRooms(roomsData as Room[])

      // Fetch reviews (placeholder for now if empty)
      const reviewsData = await blink.db.reviews.list({ where: { hotelId } })
      if (reviewsData.length > 0) {
        setReviews(reviewsData as Review[])
      } else {
        // Seed some fake reviews for visual
        setReviews([
          { id: 'rev1', userName: 'John Smith', rating: 5, comment: 'Amazing stay! The views were spectacular and the service was top-notch.', createdAt: new Date().toISOString() },
          { id: 'rev2', userName: 'Sarah Wilson', rating: 4, comment: 'Very clean and modern rooms. Great location near the center.', createdAt: new Date().toISOString() }
        ])
      }
    } catch (error) {
      console.error('Error fetching hotel details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container px-4 py-8 sm:px-8 mx-auto space-y-8">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-[400px] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!hotel) return <div className="text-center py-20">Hotel not found.</div>

  const imageList = hotel.images.split(',')

  return (
    <div className="container px-4 py-8 sm:px-8 mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{hotel.propertyType}</Badge>
              <div className="flex items-center text-yellow-500">
                <Star className="h-4 w-4 fill-current" />
                <span className="ml-1 font-bold text-foreground">{hotel.rating}</span>
                <span className="ml-1 text-sm text-muted-foreground">({reviews.length} reviews)</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">{hotel.name}</h1>
            <p className="flex items-center text-muted-foreground mt-2">
              <MapPin className="h-4 w-4 mr-1 text-primary" />
              {hotel.address}, {hotel.city} — <span className="ml-1 text-primary font-medium">{hotel.distanceFromCenter}km from center</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" className="rounded-full">
              <span className="sr-only">Share</span>
              <ChevronRight className="h-4 w-4 rotate-[-90deg]" />
            </Button>
            <Button size="lg" className="rounded-full px-8" onClick={() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })}>
              Select Room
            </Button>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        <div className="lg:col-span-8 h-[400px] md:h-[500px]">
          <img
            src={activeImage}
            alt={hotel.name}
            className="w-full h-full object-cover rounded-2xl shadow-lg"
          />
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4 h-[400px] md:h-[500px]">
          {imageList.slice(0, 3).map((img, idx) => (
            <div
              key={idx}
              className={cn(
                "cursor-pointer overflow-hidden rounded-xl h-full border-2 transition-all",
                activeImage === img ? "border-primary scale-[0.98]" : "border-transparent opacity-70 hover:opacity-100"
              )}
              onClick={() => setActiveImage(img)}
            >
              <img src={img} alt={`${hotel.name} ${idx}`} className="w-full h-full object-cover" />
            </div>
          ))}
          {imageList.length > 3 && (
            <div className="relative cursor-pointer overflow-hidden rounded-xl h-full opacity-70 hover:opacity-100 transition-all">
              <img src={imageList[3]} alt="More" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold">
                +{imageList.length - 3} Photos
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* About */}
          <section>
            <h2 className="text-2xl font-bold mb-4">About the Property</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {hotel.description}
            </p>
          </section>

          {/* Amenities */}
          <section>
            <h2 className="text-2xl font-bold mb-6">Key Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {hotel.amenities.split(',').map((amenity) => (
                <div key={amenity} className="flex items-center gap-3 p-4 rounded-xl border bg-muted/20">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    {getLargeAmenityIcon(amenity)}
                  </div>
                  <span className="font-medium">{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Rooms List */}
          <section id="rooms">
            <h2 className="text-2xl font-bold mb-6">Available Room Types</h2>
            <div className="space-y-6">
              {rooms.map((room) => (
                <Card key={room.id} className="overflow-hidden border-2 hover:border-primary/50 transition-all">
                  <div className="flex flex-col md:flex-row">
                    <div className="w-full md:w-64 h-48 md:h-auto bg-muted flex items-center justify-center">
                      <img 
                        src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=400&q=80" 
                        alt={room.type} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <CardContent className="p-6 flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold">{room.type}</h3>
                          <div className="flex gap-4 mt-2">
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Check className="h-4 w-4 mr-1 text-green-500" />
                              Sleeps {room.capacity}
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Check className="h-4 w-4 mr-1 text-green-500" />
                              Free Cancellation
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">${room.price}</p>
                          <p className="text-sm text-muted-foreground">/ night</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex gap-2">
                          {room.amenities.split(',').slice(0, 3).map(a => (
                            <Badge key={a} variant="outline" className="text-[10px]">{a}</Badge>
                          ))}
                        </div>
                        <Button asChild className="rounded-full px-8">
                          <Link to={`/book/${room.id}`}>Book Now</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section>
            <h2 className="text-2xl font-bold mb-6">Guest Reviews</h2>
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="p-6 rounded-2xl bg-muted/30 border">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                        {review.userName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold">{review.userName}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(review.createdAt), 'MMMM dd, yyyy')}</p>
                      </div>
                    </div>
                    <div className="flex text-yellow-500">
                      {Array(review.rating).fill(0).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground">"{review.comment}"</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Summary Card */}
        <aside className="lg:col-span-1">
          <Card className="sticky top-24 shadow-elegant border-2 border-primary/20">
            <CardContent className="p-6 space-y-6">
              <div className="pb-4 border-b">
                <p className="text-sm text-muted-foreground">Prices starting from</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-primary">${rooms[0]?.price || 0}</span>
                  <span className="text-muted-foreground text-sm">/ night</span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />
                    Rating
                  </span>
                  <span className="font-bold">{hotel.rating} / 5</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Location</span>
                  <span className="font-bold">{hotel.city}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-primary/5 text-primary text-sm flex gap-3">
                <Waves className="h-5 w-5 shrink-0" />
                <p>Limited availability for your selected dates. Book soon!</p>
              </div>

              <Button className="w-full h-12 text-lg rounded-full" onClick={() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })}>
                Check Availability
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function getLargeAmenityIcon(amenity: string) {
  switch (amenity.toLowerCase()) {
    case 'wifi': return <Wifi className="h-6 w-6" />
    case 'ac': return <Wind className="h-6 w-6" />
    case 'pool': return <Waves className="h-6 w-6" />
    case 'breakfast': return <Coffee className="h-6 w-6" />
    default: return <Check className="h-6 w-6" />
  }
}

import { format } from 'date-fns'
import { cn } from '@/lib/utils'
