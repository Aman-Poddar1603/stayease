import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { Tag, Sparkles, Percent } from 'lucide-react'

export function OffersPage() {
  return (
    <div className="container px-4 py-20 sm:px-8 mx-auto text-center">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Tag className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Exclusive Offers</h1>
        <p className="text-xl text-muted-foreground">
          Special deals and discounts just for StayEase members. Save up to 40% on your next stay.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mt-12">
          <OfferCard 
            title="Early Bird Special"
            description="Book 30 days in advance and save 25% on selected luxury hotels."
            discount="25% OFF"
            icon={<Sparkles className="h-5 w-5" />}
          />
          <OfferCard 
            title="Last Minute Deals"
            description="Spontaneous trip? Get up to 40% off on rooms booked for tonight."
            discount="40% OFF"
            icon={<Percent className="h-5 w-5" />}
          />
        </div>

        <Button asChild size="lg" className="rounded-full px-12 h-14 text-lg">
          <Link to="/search">Explore Hotels</Link>
        </Button>
      </div>
    </div>
  )
}

function OfferCard({ title, description, discount, icon }: { title: string, description: string, discount: string, icon: React.ReactNode }) {
  return (
    <div className="p-8 rounded-3xl border-2 border-primary/10 bg-muted/20 space-y-4 hover:border-primary/30 transition-all">
      <div className="flex items-center justify-between">
        <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center">
          {icon}
        </div>
        <Badge className="bg-primary text-white">{discount}</Badge>
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
