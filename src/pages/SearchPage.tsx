import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { blink } from '@/lib/blink'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Star, MapPin, Wifi, Wind, Waves, Coffee, Search as SearchIcon, SlidersHorizontal } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

interface Hotel {
  id: string
  name: string
  description: string
  location: string
  rating: number
  distanceFromCenter: number
  images: string
  amenities: string
  propertyType: string
  city: string
  minPrice?: number
}

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [selectedRating, setSelectedRating] = useState<number | null>(null)

  const location = searchParams.get('location') || ''

  useEffect(() => {
    fetchHotels()
  }, [location])

  async function fetchHotels() {
    setLoading(true)
    try {
      const query: any = { where: {} }
      if (location) {
        query.where.OR = [
          { city: { contains: location } },
          { name: { contains: location } }
        ]
      }
      
      const results = await blink.db.hotels.list(query)
      
      // For each hotel, get the minimum room price
      const hotelsWithPrices = await Promise.all(results.map(async (hotel: any) => {
        const rooms = await blink.db.rooms.list({ where: { hotelId: hotel.id } })
        const minPrice = rooms.reduce((min: number, room: any) => Math.min(min, room.price), Infinity)
        return { ...hotel, minPrice: minPrice === Infinity ? 0 : minPrice }
      }))

      setHotels(hotelsWithPrices as Hotel[])
    } catch (error) {
      console.error('Error fetching hotels:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredHotels = hotels.filter(hotel => {
    const matchesPrice = (hotel.minPrice || 0) >= priceRange[0] && (hotel.minPrice || 0) <= priceRange[1]
    const matchesRating = !selectedRating || hotel.rating >= selectedRating
    const matchesAmenities = selectedAmenities.length === 0 || 
      selectedAmenities.every(a => hotel.amenities.toLowerCase().includes(a.toLowerCase()))
    
    return matchesPrice && matchesRating && matchesAmenities
  })

  return (
    <div className="container px-4 py-8 sm:px-8 mx-auto">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-72 shrink-0 space-y-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Filters</h3>
            <div className="space-y-6">
              {/* Price Range */}
              <div className="space-y-4">
                <Label>Price Range (per night)</Label>
                <Slider
                  defaultValue={[0, 1000]}
                  max={1000}
                  step={50}
                  onValueChange={setPriceRange}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}+</span>
                </div>
              </div>

              {/* Star Rating */}
              <div className="space-y-4">
                <Label>Minimum Rating</Label>
                <div className="flex flex-col gap-2">
                  {[4, 3, 2].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <Checkbox 
                        id={`star-${star}`} 
                        checked={selectedRating === star}
                        onCheckedChange={() => setSelectedRating(selectedRating === star ? null : star)}
                      />
                      <label htmlFor={`star-${star}`} className="text-sm flex items-center gap-1 cursor-pointer">
                        {star}+ Stars <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-4">
                <Label>Amenities</Label>
                <div className="flex flex-col gap-2">
                  {['WiFi', 'AC', 'Pool', 'Breakfast', 'Gym', 'Spa'].map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2">
                      <Checkbox 
                        id={`amenity-${amenity}`}
                        checked={selectedAmenities.includes(amenity)}
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedAmenities([...selectedAmenities, amenity])
                          else setSelectedAmenities(selectedAmenities.filter(a => a !== amenity))
                        }}
                      />
                      <label htmlFor={`amenity-${amenity}`} className="text-sm cursor-pointer">{amenity}</label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">
              {loading ? 'Searching...' : `${filteredHotels.length} Hotels found in ${location || 'anywhere'}`}
            </h1>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="md:hidden">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <div className="mt-8 space-y-8">
                  {/* Reuse filters here */}
                  <div className="space-y-4">
                    <Label>Price Range</Label>
                    <Slider defaultValue={[0, 1000]} max={1000} step={50} onValueChange={setPriceRange} />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row h-full md:h-64">
                    <Skeleton className="w-full md:w-80 h-48 md:h-full" />
                    <div className="p-6 flex-1 space-y-4">
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </Card>
              ))
            ) : filteredHotels.length > 0 ? (
              filteredHotels.map((hotel) => (
                <Card key={hotel.id} className="overflow-hidden group hover:shadow-elegant transition-all duration-300">
                  <div className="flex flex-col md:flex-row h-full md:h-64">
                    <div className="relative w-full md:w-80 h-48 md:h-full overflow-hidden">
                      <img
                        src={hotel.images.split(',')[0]}
                        alt={hotel.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge className="absolute top-4 left-4 bg-white/90 text-black border-none hover:bg-white">
                        {hotel.propertyType}
                      </Badge>
                    </div>
                    
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h2 className="text-xl font-bold">{hotel.name}</h2>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3" />
                              {hotel.city} ({hotel.distanceFromCenter}km from center)
                            </div>
                          </div>
                          <div className="flex items-center bg-primary/10 px-2 py-1 rounded text-primary font-bold">
                            <Star className="h-4 w-4 fill-primary mr-1" />
                            {hotel.rating}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3 mt-4">
                          {hotel.amenities.split(',').slice(0, 4).map((amenity) => (
                            <div key={amenity} className="flex items-center text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                              {getAmenityIcon(amenity)}
                              <span className="ml-1">{amenity}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-6 pt-4 border-t">
                        <div>
                          <p className="text-sm text-muted-foreground">Price starting from</p>
                          <p className="text-2xl font-bold text-primary">${hotel.minPrice} <span className="text-sm font-normal text-muted-foreground">/ night</span></p>
                        </div>
                        <Button asChild className="rounded-full px-8">
                          <Link to={`/hotel/${hotel.id}`}>View Details</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-2xl">
                <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No hotels found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your filters or searching for a different location.</p>
                <Button variant="outline" className="mt-6" onClick={() => {
                  setPriceRange([0, 1000])
                  setSelectedAmenities([])
                  setSelectedRating(null)
                }}>
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function getAmenityIcon(amenity: string) {
  switch (amenity.toLowerCase()) {
    case 'wifi': return <Wifi className="h-3 w-3" />
    case 'ac': return <Wind className="h-3 w-3" />
    case 'pool': return <Waves className="h-3 w-3" />
    case 'breakfast': return <Coffee className="h-3 w-3" />
    default: return null
  }
}
